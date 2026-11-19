import fs from 'node:fs'
import path from 'node:path'
import { deflateSync, inflateSync } from 'node:zlib'

const publicDir = path.resolve('public')
const sourcePath = path.join(publicDir, 'futxo-logo.png')
const background = [6, 9, 17]
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const crcTable = new Uint32Array(256)

for (let n = 0; n < 256; n += 1) {
  let value = n
  for (let k = 0; k < 8; k += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  crcTable[n] = value >>> 0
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

function decodePng(filePath) {
  const png = fs.readFileSync(filePath)
  if (!png.subarray(0, 8).equals(signature)) throw new Error(`${filePath} is not a PNG`)

  let width
  let height
  let bitDepth
  let colorType
  let interlace
  const compressed = []
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset)
    const type = png.toString('ascii', offset + 4, offset + 8)
    const data = png.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      interlace = data[12]
    } else if (type === 'IDAT') compressed.push(data)
    offset += length + 12
    if (type === 'IEND') break
  }

  if (bitDepth !== 8 || ![2, 6].includes(colorType) || interlace !== 0) {
    throw new Error(`Unsupported logo PNG format: depth ${bitDepth}, color type ${colorType}, interlace ${interlace}`)
  }

  const channels = colorType === 6 ? 4 : 3
  const rowBytes = width * channels
  const filtered = inflateSync(Buffer.concat(compressed))
  const pixels = Buffer.alloc(rowBytes * height)
  for (let y = 0; y < height; y += 1) {
    const sourceRow = y * (rowBytes + 1) + 1
    const targetRow = y * rowBytes
    const filter = filtered[sourceRow - 1]
    for (let x = 0; x < rowBytes; x += 1) {
      const left = x >= channels ? pixels[targetRow + x - channels] : 0
      const up = y > 0 ? pixels[targetRow + x - rowBytes] : 0
      const upperLeft = y > 0 && x >= channels ? pixels[targetRow + x - rowBytes - channels] : 0
      let predictor = 0
      if (filter === 1) predictor = left
      else if (filter === 2) predictor = up
      else if (filter === 3) predictor = Math.floor((left + up) / 2)
      else if (filter === 4) {
        const base = left + up - upperLeft
        const leftDistance = Math.abs(base - left)
        const upDistance = Math.abs(base - up)
        const diagonalDistance = Math.abs(base - upperLeft)
        predictor = leftDistance <= upDistance && leftDistance <= diagonalDistance ? left : upDistance <= diagonalDistance ? up : upperLeft
      } else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter}`)
      pixels[targetRow + x] = (filtered[sourceRow + x] + predictor) & 0xff
    }
  }
  return { width, height, channels, pixels }
}

function extractMark(logo) {
  const referenceBackground = [14, 27, 47]
  const rgba = Buffer.alloc(logo.width * logo.height * 4)
  let minX = logo.width
  let minY = logo.height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < logo.height; y += 1) {
    for (let x = 0; x < logo.width; x += 1) {
      const source = (y * logo.width + x) * logo.channels
      const target = (y * logo.width + x) * 4
      const sourceColor = [logo.pixels[source], logo.pixels[source + 1], logo.pixels[source + 2]]
      const difference = sourceColor.map((channel, index) => channel - referenceBackground[index])
      const strongest = Math.max(...difference)
      if (strongest <= 24) continue

      const spread = Math.max(...difference) - Math.min(...difference)
      const isWhite = spread < 48
      const isGold = !isWhite && difference[0] > difference[2] * 1.35
      const foreground = isWhite ? [255, 255, 255] : isGold ? [210, 194, 139] : [130, 204, 233]
      const fullDelta = isWhite ? 241 : isGold ? 196 : 186
      const alpha = Math.max(0, Math.min(1, (strongest - 24) / (fullDelta - 24)))
      if (alpha < 0.025) continue

      for (let channel = 0; channel < 3; channel += 1) {
        rgba[target + channel] = Math.max(0, Math.min(255, Math.round((sourceColor[channel] - referenceBackground[channel] * (1 - alpha)) / alpha)))
      }
      rgba[target + 3] = Math.round(alpha * 255)
      if (rgba[target + 3] > 20) {
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      }
    }
  }

  if (maxX < minX || maxY < minY) throw new Error('Could not isolate FUTXO logo artwork from its dark background.')
  const padding = 4
  const left = Math.max(0, minX - padding)
  const top = Math.max(0, minY - padding)
  const right = Math.min(logo.width - 1, maxX + padding)
  const bottom = Math.min(logo.height - 1, maxY + padding)
  const width = right - left + 1
  const height = bottom - top + 1
  const pixels = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    const start = ((top + y) * logo.width + left) * 4
    rgba.copy(pixels, y * width * 4, start, start + width * 4)
  }
  return { width, height, channels: 4, pixels }
}

function encodeRgbaPng(width, height, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 6
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1)
    raw[row] = 0
    pixels.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4)
  }
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

function createIcon(size, mark) {
  const artworkWidth = Math.round(size * 0.92)
  const artworkHeight = Math.round(artworkWidth * mark.height / mark.width)
  const left = Math.floor((size - artworkWidth) / 2)
  const top = Math.floor((size - artworkHeight) / 2)
  const raw = Buffer.alloc((size * 3 + 1) * size)

  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 3 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      const target = row + 1 + x * 3
      raw[target] = background[0]
      raw[target + 1] = background[1]
      raw[target + 2] = background[2]
      if (x < left || x >= left + artworkWidth || y < top || y >= top + artworkHeight) continue

      const sourceX0 = (x - left) * mark.width / artworkWidth
      const sourceX1 = (x - left + 1) * mark.width / artworkWidth
      const sourceY0 = (y - top) * mark.height / artworkHeight
      const sourceY1 = (y - top + 1) * mark.height / artworkHeight
      const totalWeight = (sourceX1 - sourceX0) * (sourceY1 - sourceY0)
      const sum = [0, 0, 0, 0]

      for (let sy = Math.floor(sourceY0); sy < Math.ceil(sourceY1); sy += 1) {
        const yWeight = Math.max(0, Math.min(sourceY1, sy + 1) - Math.max(sourceY0, sy))
        for (let sx = Math.floor(sourceX0); sx < Math.ceil(sourceX1); sx += 1) {
          const xWeight = Math.max(0, Math.min(sourceX1, sx + 1) - Math.max(sourceX0, sx))
          const weight = xWeight * yWeight
          const offset = (sy * mark.width + sx) * mark.channels
          const alpha = mark.pixels[offset + 3] / 255
          for (let channel = 0; channel < 3; channel += 1) {
            sum[channel] += mark.pixels[offset + channel] * alpha * weight
          }
          sum[3] += alpha * weight
        }
      }

      const alpha = sum[3] / totalWeight
      for (let channel = 0; channel < 3; channel += 1) {
        raw[target + channel] = Math.round(sum[channel] / totalWeight + background[channel] * (1 - alpha))
      }
    }
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 2
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const logo = extractMark(decodePng(sourcePath))
fs.writeFileSync(path.join(publicDir, 'futxo-mark.png'), encodeRgbaPng(logo.width, logo.height, logo.pixels))
console.log(`Created public/futxo-mark.png (${logo.width}×${logo.height}, transparent mark only)`)
for (const [size, filename] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) {
  fs.writeFileSync(path.join(publicDir, filename), createIcon(size, logo))
  console.log(`Created public/${filename} (${size}×${size}, full-bleed #060911)`)
}
