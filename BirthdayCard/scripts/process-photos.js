import { readdir, mkdir, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const photoDirectory = path.join(projectRoot, 'public', 'photos')
const processedDirectory = path.join(photoDirectory, 'processed')
const photoListPath = path.join(projectRoot, 'public', 'photos.json')
const supportedExtensions = new Set([
  '.avif',
  '.heic',
  '.jpeg',
  '.jpg',
  '.png',
  '.tif',
  '.tiff',
  '.webp',
])

await mkdir(processedDirectory, { recursive: true })

const entries = await readdir(photoDirectory, { withFileTypes: true })
const sourceFiles = entries
  .filter(
    (entry) =>
      entry.isFile() &&
      supportedExtensions.has(path.extname(entry.name).toLowerCase()),
  )
  .sort((first, second) =>
    first.name.localeCompare(second.name, undefined, { numeric: true }),
  )

const photoList = []
const expectedOutputs = new Set()

for (const [index, file] of sourceFiles.entries()) {
  const filename = `${String(index + 1).padStart(2, '0')}-${path.parse(file.name).name}.webp`
  const outputPath = path.join(processedDirectory, filename)
  const image = sharp(path.join(photoDirectory, file.name), {
    failOn: 'error',
  })

  await image
    .rotate()
    .resize({
      width: 1200,
      height: 1200,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toFile(outputPath)

  expectedOutputs.add(filename)
  photoList.push({
    src: `/photos/processed/${encodeURIComponent(filename)}`,
    alt: 'Birthday photo',
  })
  console.log(`Processed ${file.name} → ${filename}`)
}

for (const entry of await readdir(processedDirectory, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.webp') && !expectedOutputs.has(entry.name)) {
    await rm(path.join(processedDirectory, entry.name))
  }
}

await writeFile(photoListPath, `${JSON.stringify(photoList, null, 2)}\n`)
console.log(`Created ${photoList.length} photo entr${photoList.length === 1 ? 'y' : 'ies'} in public/photos.json`)
