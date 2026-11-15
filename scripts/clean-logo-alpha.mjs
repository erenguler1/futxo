import fs from 'node:fs'
import path from 'node:path'
import { deflateSync, inflateSync } from 'node:zlib'

const assetsDir = path.resolve('public/assets')
const excluded = new Set(['icon-192.png', 'icon-512.png', 'apple-touch-icon.png'])
const canvasSize = 512
const maxArtworkSize = Math.round(canvasSize * 0.84)
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const crcTable = new Uint32Array(256)

for (let n = 0; n < 256; n += 1) {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  crcTable[n] = c >>> 0
}

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const name = Buffer.from(type)
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, checksum])
}

function paeth(a, b, c) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c
}

function decodePng(buffer, file) {
  if (!buffer.subarray(0, 8).equals(signature)) throw new Error(`${file}: not a PNG`)
  const chunks = []
  let offset = 8
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    chunks.push({ type, data: Buffer.from(buffer.subarray(offset + 8, offset + 8 + length)) })
    offset += length + 12
    if (type === 'IEND') break
  }

  const ihdr = chunks.find(({ type }) => type === 'IHDR')?.data
  if (!ihdr) throw new Error(`${file}: missing IHDR`)
  const width = ihdr.readUInt32BE(0)
  const height = ihdr.readUInt32BE(4)
  const depth = ihdr[8]
  const colorType = ihdr[9]
  if (![1, 2, 4, 8].includes(depth) || ![0, 2, 3, 4, 6].includes(colorType) || ihdr[12] !== 0) {
    throw new Error(`${file}: unsupported PNG format (depth ${depth}, color type ${colorType}, interlace ${ihdr[12]})`)
  }
  if (colorType !== 3 && depth !== 8) throw new Error(`${file}: only indexed images can use sub-byte depths`)

  const channelCount = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 })[colorType]
  const filterBpp = depth < 8 ? 1 : channelCount
  const rowBytes = Math.ceil(width * channelCount * depth / 8)
  const compressed = Buffer.concat(chunks.filter(({ type }) => type === 'IDAT').map(({ data }) => data))
  const filtered = inflateSync(compressed)
  const scanlines = Buffer.alloc(rowBytes * height)

  for (let y = 0; y < height; y += 1) {
    const filter = filtered[y * (rowBytes + 1)]
    const sourceStart = y * (rowBytes + 1) + 1
    const targetStart = y * rowBytes
    for (let x = 0; x < rowBytes; x += 1) {
      const raw = filtered[sourceStart + x]
      const left = x >= filterBpp ? scanlines[targetStart + x - filterBpp] : 0
      const up = y > 0 ? scanlines[targetStart + x - rowBytes] : 0
      const upperLeft = y > 0 && x >= filterBpp ? scanlines[targetStart + x - rowBytes - filterBpp] : 0
      const predictor = filter === 1 ? left
        : filter === 2 ? up
          : filter === 3 ? Math.floor((left + up) / 2)
            : filter === 4 ? paeth(left, up, upperLeft)
              : filter === 0 ? 0 : null
      if (predictor === null) throw new Error(`${file}: unsupported PNG filter ${filter}`)
      scanlines[targetStart + x] = (raw + predictor) & 0xff
    }
  }

  const palette = chunks.find(({ type }) => type === 'PLTE')?.data
  const transparency = chunks.find(({ type }) => type === 'tRNS')?.data
  if (colorType === 3 && !palette) throw new Error(`${file}: indexed PNG is missing PLTE`)
  const rgba = Buffer.alloc(width * height * 4)
  const mask = (1 << depth) - 1
  const valuesPerByte = 8 / depth

  for (let y = 0; y < height; y += 1) {
    const row = y * rowBytes
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x
      const target = pixel * 4
      if (colorType === 3) {
        const packed = scanlines[row + Math.floor(x / valuesPerByte)]
        const shift = 8 - depth - (x % valuesPerByte) * depth
        const index = (packed >> shift) & mask
        const paletteOffset = index * 3
        rgba[target] = palette[paletteOffset]
        rgba[target + 1] = palette[paletteOffset + 1]
        rgba[target + 2] = palette[paletteOffset + 2]
        rgba[target + 3] = transparency?.[index] ?? 255
      } else if (colorType === 0 || colorType === 4) {
        const source = row + x * channelCount
        const gray = scanlines[source]
        rgba[target] = gray
        rgba[target + 1] = gray
        rgba[target + 2] = gray
        rgba[target + 3] = colorType === 4 ? scanlines[source + 1] : 255
      } else {
        const source = row + x * channelCount
        rgba[target] = scanlines[source]
        rgba[target + 1] = scanlines[source + 1]
        rgba[target + 2] = scanlines[source + 2]
        rgba[target + 3] = colorType === 6 ? scanlines[source + 3] : 255
      }
    }
  }
  return { width, height, rgba, chunks }
}

const isLightBackground = (r, g, b) => {
  const min = Math.min(r, g, b)
  const max = Math.max(r, g, b)
  const spread = max - min
  return min >= 205 && spread <= 42 // white and light gray
    || min >= 150 && spread <= 12 // common checkerboard gray
}

function removeEdgeBackground(image) {
  const { width, height, rgba } = image
  const total = width * height
  const visited = new Uint8Array(total)
  const queue = new Int32Array(total)
  let head = 0
  let tail = 0
  let cleared = 0

  const enqueue = (pixel) => {
    if (visited[pixel]) return
    visited[pixel] = 1
    const p = pixel * 4
    // Alpha-zero border pixels are already transparent: never seed or cross
    // them, so enclosed/adjacent white foreground artwork stays untouched.
    if (rgba[p + 3] === 0) return
    if (isLightBackground(rgba[p], rgba[p + 1], rgba[p + 2])) queue[tail++] = pixel
  }
  for (let x = 0; x < width; x += 1) {
    enqueue(x)
    enqueue((height - 1) * width + x)
  }
  for (let y = 0; y < height; y += 1) {
    enqueue(y * width)
    enqueue(y * width + width - 1)
  }

  while (head < tail) {
    const pixel = queue[head++]
    const p = pixel * 4
    if (rgba[p + 3] !== 0) {
      rgba[p + 3] = 0
      cleared += 1
    }
    const x = pixel % width
    const y = Math.floor(pixel / width)
    if (x > 0) enqueue(pixel - 1)
    if (x + 1 < width) enqueue(pixel + 1)
    if (y > 0) enqueue(pixel - width)
    if (y + 1 < height) enqueue(pixel + width)
  }
  return cleared
}

function brightenDarkLeagueText(image, filename) {
  const { width, height, rgba } = image
  if (filename === 'juventus.png') {
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i + 3] > 0) rgba[i] = rgba[i + 1] = rgba[i + 2] = 255
    }
  }
  if (filename === 'bundesliga.png') {
    // The bottom wordmark is black; the red square and its white figure stay intact.
    for (let y = Math.floor(height * 0.72); y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4
        if (rgba[i + 3] > 0 && Math.max(rgba[i], rgba[i + 1], rgba[i + 2]) < 115) {
          rgba[i] = rgba[i + 1] = rgba[i + 2] = 255
        }
      }
    }
  }
  if (filename === 'serie_a.png') {
    // Keep the geometric blue A, but lift the dark Serie A wordmark for carbon surfaces.
    for (let y = Math.floor(height * 0.68); y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4
        if (rgba[i + 3] > 0 && rgba[i] < 90 && rgba[i + 1] < 90 && rgba[i + 2] < 155) {
          rgba[i] = rgba[i + 1] = rgba[i + 2] = 255
        }
      }
    }
  }
}

function trimAndFit(image) {
  const { width, height, rgba } = image
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (rgba[(y * width + x) * 4 + 3] > 15) {
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      }
    }
  }
  if (maxX < minX || maxY < minY) throw new Error('No visible artwork remained after background cleanup.')

  const cropWidth = maxX - minX + 1
  const cropHeight = maxY - minY + 1
  const scale = maxArtworkSize / Math.max(cropWidth, cropHeight)
  const outWidth = Math.max(1, Math.round(cropWidth * scale))
  const outHeight = Math.max(1, Math.round(cropHeight * scale))
  const output = Buffer.alloc(canvasSize * canvasSize * 4)
  const offsetX = Math.floor((canvasSize - outWidth) / 2)
  const offsetY = Math.floor((canvasSize - outHeight) / 2)

  for (let y = 0; y < outHeight; y += 1) {
    const sourceY = minY + ((y + 0.5) * cropHeight / outHeight) - 0.5
    const y0 = Math.max(minY, Math.floor(sourceY))
    const y1 = Math.min(maxY, y0 + 1)
    const fy = Math.max(0, Math.min(1, sourceY - y0))
    for (let x = 0; x < outWidth; x += 1) {
      const sourceX = minX + ((x + 0.5) * cropWidth / outWidth) - 0.5
      const x0 = Math.max(minX, Math.floor(sourceX))
      const x1 = Math.min(maxX, x0 + 1)
      const fx = Math.max(0, Math.min(1, sourceX - x0))
      const samples = [
        [(y0 * width + x0) * 4, (1 - fx) * (1 - fy)],
        [(y0 * width + x1) * 4, fx * (1 - fy)],
        [(y1 * width + x0) * 4, (1 - fx) * fy],
        [(y1 * width + x1) * 4, fx * fy],
      ]
      let alpha = 0
      const premultiplied = [0, 0, 0]
      for (const [i, weight] of samples) {
        const a = rgba[i + 3] / 255
        alpha += a * weight
        for (let channel = 0; channel < 3; channel += 1) premultiplied[channel] += rgba[i + channel] * a * weight
      }
      const target = ((offsetY + y) * canvasSize + offsetX + x) * 4
      if (alpha > 0) {
        output[target] = Math.round(premultiplied[0] / alpha)
        output[target + 1] = Math.round(premultiplied[1] / alpha)
        output[target + 2] = Math.round(premultiplied[2] / alpha)
        output[target + 3] = Math.round(alpha * 255)
      }
    }
  }
  return { rgba: output, cropWidth, cropHeight, outWidth, outHeight }
}

function encodeRgbaPng(width, height, rgba, originalChunks) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  }
  const metadata = originalChunks
    .filter(({ type }) => !['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'].includes(type))
    .map(({ type, data }) => chunk(type, data))
  return Buffer.concat([signature, chunk('IHDR', ihdr), ...metadata, chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const pngFiles = fs.readdirSync(assetsDir)
  .filter((file) => file.toLowerCase().endsWith('.png') && !excluded.has(file.toLowerCase()))

for (const file of pngFiles) {
  const filePath = path.join(assetsDir, file)
  try {
    const image = decodePng(fs.readFileSync(filePath), file)
    const removed = removeEdgeBackground(image)
    brightenDarkLeagueText(image, file.toLowerCase())
    const fitted = trimAndFit(image)
    fs.writeFileSync(filePath, encodeRgbaPng(canvasSize, canvasSize, fitted.rgba, image.chunks))
    console.log(`${file}: removed ${removed.toLocaleString()} edge background pixels; fitted ${fitted.cropWidth}×${fitted.cropHeight} to ${fitted.outWidth}×${fitted.outHeight}`)
  } catch (error) {
    console.error(`${file}: ${error.message}`)
    process.exitCode = 1
  }
}
