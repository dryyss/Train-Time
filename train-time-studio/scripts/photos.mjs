import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const input = process.argv[2]
await mkdir('public', { recursive: true })
const photo = (name) => sharp(join(input, `train-time-${name}.jpg`))
const save = (image, name) => image.webp({ quality: 92 }).toFile(`public/${name}.webp`)
for (const name of ['course', 'court', 'ring', 'duo']) await save(photo(name), name)
for (const [name, split, parts] of [
  ['coachs', 505, ['ines', 'malik', 'theo', 'maya']],
  ['sports', 495, ['boxe', 'tennis', 'musculation', 'yoga']],
]) {
  for (const [idx, part] of parts.entries()) {
    const top = idx < 2 ? 0 : split + 2
    await save(
      photo(name).extract({
        left: idx % 2 ? 514 : 0,
        top,
        width: 510,
        height: idx < 2 ? split - 2 : 1024 - top,
      }),
      part,
    )
  }
}
