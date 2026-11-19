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

function createIcon(size, logo) {
  const margin = Math.round(size * 0.04)
  const artworkSize = size - margin * 2
  const sourceSize = Math.min(logo.width, logo.height)
  const sourceLeft = (logo.width - sourceSize) / 2
  const sourceTop = (logo.height - sourceSize) / 2
  const raw = Buffer.alloc((size * 3 + 1) * size)

  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 3 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      const target = row + 1 + x * 3
      raw[target] = background[0]
      raw[target + 1] = background[1]
      raw[target + 2] = background[2]
      if (x < margin || x >= size - margin || y < margin || y >= size - margin) continue

      const sourceX0 = sourceLeft + ((x - margin) * sourceSize / artworkSize)
      const sourceX1 = sourceLeft + ((x - margin + 1) * sourceSize / artworkSize)
      const sourceY0 = sourceTop + ((y - margin) * sourceSize / artworkSize)
      const sourceY1 = sourceTop + ((y - margin + 1) * sourceSize / artworkSize)
      const totalWeight = (sourceX1 - sourceX0) * (sourceY1 - sourceY0)
      const sum = [0, 0, 0]

      for (let sy = Math.floor(sourceY0); sy < Math.ceil(sourceY1); sy += 1) {
        const yWeight = Math.max(0, Math.min(sourceY1, sy + 1) - Math.max(sourceY0, sy))
        for (let sx = Math.floor(sourceX0); sx < Math.ceil(sourceX1); sx += 1) {
          const xWeight = Math.max(0, Math.min(sourceX1, sx + 1) - Math.max(sourceX0, sx))
          const weight = xWeight * yWeight
          const offset = (sy * logo.width + sx) * logo.channels
          const alpha = logo.channels === 4 ? logo.pixels[offset + 3] / 255 : 1
          for (let channel = 0; channel < 3; channel += 1) {
            sum[channel] += (logo.pixels[offset + channel] * alpha + background[channel] * (1 - alpha)) * weight
          }
        }
      }

      raw[target] = Math.round(sum[0] / totalWeight)
      raw[target + 1] = Math.round(sum[1] / totalWeight)
      raw[target + 2] = Math.round(sum[2] / totalWeight)
    }
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 2
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const logo = decodePng(sourcePath)
for (const [size, filename] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) {
  fs.writeFileSync(path.join(publicDir, filename), createIcon(size, logo))
  console.log(`Created public/${filename} (${size}×${size}, opaque #060911 corners)`)
}
