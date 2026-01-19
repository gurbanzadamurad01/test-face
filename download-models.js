/**
 * Script to download face-api.js models
 * Run with: node download-models.js
 */

import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const modelsDir = path.join(__dirname, 'public', 'models')

// Ensure models directory exists
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true })
}

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/'

const models = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
]

function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath)
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file)
        file.on('finish', () => {
          file.close()
          console.log(`✓ Downloaded: ${path.basename(filepath)}`)
          resolve()
        })
      } else if (response.statusCode === 301 || response.statusCode === 302) {
        // Handle redirect
        file.close()
        fs.unlinkSync(filepath)
        downloadFile(response.headers.location, filepath).then(resolve).catch(reject)
      } else {
        file.close()
        fs.unlinkSync(filepath)
        reject(new Error(`Failed to download ${url}: ${response.statusCode}`))
      }
    }).on('error', (err) => {
      file.close()
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath)
      }
      reject(err)
    })
  })
}

async function downloadModels() {
  console.log('Downloading face-api.js models...\n')
  
  for (const model of models) {
    const url = baseUrl + model
    const filepath = path.join(modelsDir, model)
    
    try {
      await downloadFile(url, filepath)
    } catch (error) {
      console.error(`✗ Error downloading ${model}:`, error.message)
    }
  }
  
  console.log('\n✓ All models downloaded!')
}

downloadModels().catch(console.error)
