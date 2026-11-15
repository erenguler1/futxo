import fs from 'node:fs'
import path from 'node:path'
import { deflateSync } from 'node:zlib'

const outputDir = path.resolve('public/assets')
const background = [11, 14, 20]
const accent = [56, 189, 248]
const crcTable = new Uint32Array(256)
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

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

function pngChunk(type, data) {
  const name = Buffer.from(type)
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, checksum])
}

const distanceToSegment = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1
  const dy = y2 - y1
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

function iconPixel(x, y, scaledSize) {
  const px = (x + 0.5) / scaledSize
  const py = (y + 0.5) / scaledSize
  const stroke = 0.021
  const lines = [
    [0.2, 0.2, 0.8, 0.2], [0.2, 0.8, 0.8, 0.8],
    [0.2, 0.2, 0.2, 0.8], [0.8, 0.2, 0.8, 0.8],
    [0.4, 0.2, 0.4, 0.8], [0.6, 0.2, 0.6, 0.8],
    [0.2, 0.4, 0.8, 0.4], [0.2, 0.6, 0.8, 0.6],
    [0.235, 0.235, 0.365, 0.365], [0.365, 0.235, 0.235, 0.365],
    [0.635, 0.635, 0.765, 0.765], [0.765, 0.635, 0.635, 0.765],
  ]
  let isMark = lines.some(([x1, y1, x2, y2]) => distanceToSegment(px, py, x1, y1, x2, y2) <= stroke / 2)
  const radius = Math.hypot(px - 0.5, py - 0.5)
  if (Math.abs(radius - 0.065) <= stroke / 2) isMark = true
  return isMark ? accent : background
}

function writeIcon(size, filename) {
  const scale = 3
  const scaledSize = size * scale
  const highRes = new Uint8Array(scaledSize * scaledSize * 3)
  for (let y = 0; y < scaledSize; y += 1) {
    for (let x = 0; x < scaledSize; x += 1) {
      const offset = (y * scaledSize + x) * 3
      highRes.set(iconPixel(x, y, scaledSize), offset)
    }
  }

  const raw = Buffer.alloc((size * 3 + 1) * size)
  const sampleCount = scale * scale
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 3 + 1)
    raw[rowStart] = 0
    for (let x = 0; x < size; x += 1) {
      const sum = [0, 0, 0]
      for (let sy = 0; sy < scale; sy += 1) {
        for (let sx = 0; sx < scale; sx += 1) {
          const source = (((y * scale + sy) * scaledSize) + (x * scale + sx)) * 3
          sum[0] += highRes[source]
          sum[1] += highRes[source + 1]
          sum[2] += highRes[source + 2]
        }
      }
      const target = rowStart + 1 + x * 3
      raw[target] = Math.round(sum[0] / sampleCount)
      raw[target + 1] = Math.round(sum[1] / sampleCount)
      raw[target + 2] = Math.round(sum[2] / sampleCount)
    }
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 2
  fs.writeFileSync(path.join(outputDir, filename), Buffer.concat([
    pngSignature,
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]))
  console.log(`Created ${filename} (${size}×${size})`)
}

writeIcon(192, 'icon-192.png')
writeIcon(512, 'icon-512.png')
writeIcon(180, 'apple-touch-icon.png')
