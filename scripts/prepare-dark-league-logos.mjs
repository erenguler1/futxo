import fs from 'node:fs'
import path from 'node:path'
import { deflateSync, inflateSync } from 'node:zlib'

const assetsDir = path.resolve('public/assets')
const definitions = {
  'super_lig.png': { mode: 'super-lig' },
  'premier_league.png': { mode: 'dark', source: [61, 25, 91], target: [239, 230, 255] },
  'la_liga.png': { mode: 'color', source: [255, 75, 68], target: [255, 75, 68] },
  'champions_league.png': { mode: 'dark', source: [0, 0, 75], target: [255, 255, 255] },
}
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const crcTable = new Uint32Array(256)

for (let index = 0; index < 256; index += 1) {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  crcTable[index] = value >>> 0
}

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function makeChunk(type, data) {
  const typeBytes = Buffer.from(type)
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])))
  return Buffer.concat([length, typeBytes, data, checksum])
}

function paeth(a, b, c) {
  const p = a + b - c
  const da = Math.abs(p - a)
  const db = Math.abs(p - b)
  const dc = Math.abs(p - c)
  return da <= db && da <= dc ? a : db <= dc ? b : c
}

function decodeRgba(buffer, filename) {
  if (!buffer.subarray(0, 8).equals(pngSignature)) throw new Error(`${filename}: invalid PNG signature`)
  const chunks = []
  let position = 8
  while (position < buffer.length) {
    const length = buffer.readUInt32BE(position)
    const type = buffer.toString('ascii', position + 4, position + 8)
    const data = Buffer.from(buffer.subarray(position + 8, position + 8 + length))
    chunks.push({ type, data })
    position += length + 12
    if (type === 'IEND') break
  }
  const header = chunks.find(({ type }) => type === 'IHDR')?.data
  if (!header) throw new Error(`${filename}: missing IHDR`)
  const width = header.readUInt32BE(0)
  const height = header.readUInt32BE(4)
  if (header[8] !== 8 || header[9] !== 6 || header[12] !== 0) {
    throw new Error(`${filename}: expected non-interlaced 8-bit RGBA PNG`)
  }

  const rowLength = width * 4
  const compressed = Buffer.concat(chunks.filter(({ type }) => type === 'IDAT').map(({ data }) => data))
  const filtered = inflateSync(compressed)
  const pixels = Buffer.alloc(rowLength * height)
  for (let y = 0; y < height; y += 1) {
    const filter = filtered[y * (rowLength + 1)]
    const inputStart = y * (rowLength + 1) + 1
    const outputStart = y * rowLength
    for (let x = 0; x < rowLength; x += 1) {
      const left = x >= 4 ? pixels[outputStart + x - 4] : 0
      const above = y ? pixels[outputStart + x - rowLength] : 0
      const upperLeft = y && x >= 4 ? pixels[outputStart + x - rowLength - 4] : 0
      let predictor = 0
      if (filter === 1) predictor = left
      else if (filter === 2) predictor = above
      else if (filter === 3) predictor = Math.floor((left + above) / 2)
      else if (filter === 4) predictor = paeth(left, above, upperLeft)
      else if (filter !== 0) throw new Error(`${filename}: unsupported row filter ${filter}`)
      pixels[outputStart + x] = (filtered[inputStart + x] + predictor) & 0xff
    }
  }
  return { width, height, pixels }
}

function modeledOpacity(pixel, source) {
  const estimates = []
  for (let channel = 0; channel < 3; channel += 1) {
    const denominator = 255 - source[channel]
    if (denominator > 12) estimates.push((255 - pixel[channel]) / denominator)
  }
  const average = estimates.reduce((sum, value) => sum + value, 0) / estimates.length
  return Math.max(0, Math.min(1, average))
}

function transformedPixel(rgb, originalAlpha, definition) {
  if (originalAlpha === 0) return [0, 0, 0, 0]
  const [r, g, b] = rgb
  if (r > 210 && g > 210 && b > 210) return [0, 0, 0, 0]

  if (definition.mode === 'super-lig') {
    const isRed = r > 100 && r > g * 1.3 && r > b * 1.3
    if (isRed) {
      const opacity = modeledOpacity(rgb, [241, 30, 44])
      return [255, 28, 40, Math.round(opacity * originalAlpha)]
    }
    const luminance = (r * 0.299 + g * 0.587 + b * 0.114)
    // Ramp antialiased dark lettering smoothly to transparent at near-white.
    const opacity = Math.max(0, Math.min(1, (210 - luminance) / 115))
    return [255, 255, 255, Math.round(opacity * originalAlpha)]
  }

  const opacity = modeledOpacity(rgb, definition.source)
  return [...definition.target, Math.round(opacity * originalAlpha)]
}

function cropTransparent(pixels, width, height, padding = 8) {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] <= 1) continue
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }
  if (maxX < minX) throw new Error('Logo became fully transparent during cleanup.')
  minX = Math.max(0, minX - padding)
  minY = Math.max(0, minY - padding)
  maxX = Math.min(width - 1, maxX + padding)
  maxY = Math.min(height - 1, maxY + padding)
  const croppedWidth = maxX - minX + 1
  const croppedHeight = maxY - minY + 1
  const cropped = Buffer.alloc(croppedWidth * croppedHeight * 4)
  for (let y = 0; y < croppedHeight; y += 1) {
    const sourceStart = ((minY + y) * width + minX) * 4
    pixels.copy(cropped, y * croppedWidth * 4, sourceStart, sourceStart + croppedWidth * 4)
  }
  return { width: croppedWidth, height: croppedHeight, pixels: cropped }
}

function encodePng(width, height, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 6
  const rowLength = width * 4
  const raw = Buffer.alloc((rowLength + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (rowLength + 1)] = 0
    pixels.copy(raw, y * (rowLength + 1) + 1, y * rowLength, (y + 1) * rowLength)
  }
  return Buffer.concat([pngSignature, makeChunk('IHDR', header), makeChunk('IDAT', deflateSync(raw)), makeChunk('IEND', Buffer.alloc(0))])
}

for (const [filename, definition] of Object.entries(definitions)) {
  const assetPath = path.join(assetsDir, filename)
  const decoded = decodeRgba(fs.readFileSync(assetPath), filename)
  for (let offset = 0; offset < decoded.pixels.length; offset += 4) {
    const transformed = transformedPixel(
      [decoded.pixels[offset], decoded.pixels[offset + 1], decoded.pixels[offset + 2]],
      decoded.pixels[offset + 3],
      definition,
    )
    decoded.pixels.set(transformed, offset)
  }
  const cropped = cropTransparent(decoded.pixels, decoded.width, decoded.height)
  fs.writeFileSync(assetPath, encodePng(cropped.width, cropped.height, cropped.pixels))
  console.log(`${filename}: ${decoded.width}×${decoded.height} → ${cropped.width}×${cropped.height}`)
}
