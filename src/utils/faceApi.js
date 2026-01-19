import * as faceapi from 'face-api.js'

let modelsLoaded = false

/**
 * Load face-api.js models (required before detection)
 * Models are loaded from the public/models directory
 */
export async function loadModels() {
  if (modelsLoaded) return

  try {
    const MODEL_URL = '/models'
    
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ])
    
    modelsLoaded = true
    console.log('Face-api.js models loaded successfully')
  } catch (error) {
    console.error('Error loading face-api.js models:', error)
    throw error
  }
}

/**
 * Get face embedding (128-dimensional vector) from an image/video element
 * @param {HTMLVideoElement|HTMLImageElement} element - Video or image element
 * @returns {Promise<Float32Array|null>} - Face embedding vector or null if no face detected
 */
export async function getFaceEmbedding(element) {
  if (!modelsLoaded) {
    await loadModels()
  }

  try {
    // Detect face with landmarks
    const detection = await faceapi
      .detectSingleFace(element, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor()

    if (!detection) {
      return null
    }

    // Return the 128-dimensional face descriptor
    return detection.descriptor
  } catch (error) {
    console.error('Error getting face embedding:', error)
    return null
  }
}

/**
 * Calculate Euclidean distance between two face embeddings
 * Lower distance = more similar faces
 * @param {Float32Array} embedding1 - First face embedding
 * @param {Float32Array} embedding2 - Second face embedding
 * @returns {number} - Euclidean distance
 */
export function compareFaces(embedding1, embedding2) {
  if (!embedding1 || !embedding2) {
    return Infinity
  }

  if (embedding1.length !== embedding2.length) {
    console.error('Embedding dimensions do not match')
    return Infinity
  }

  // Calculate Euclidean distance: sqrt(sum((a_i - b_i)^2))
  let sumSquaredDiff = 0
  for (let i = 0; i < embedding1.length; i++) {
    const diff = embedding1[i] - embedding2[i]
    sumSquaredDiff += diff * diff
  }

  return Math.sqrt(sumSquaredDiff)
}

/**
 * Check if two faces match based on distance threshold
 * @param {Float32Array} embedding1 - First face embedding
 * @param {Float32Array} embedding2 - Second face embedding
 * @param {number} threshold - Distance threshold (default 0.6)
 * @returns {boolean} - True if faces match
 */
export function isMatch(embedding1, embedding2, threshold = 0.6) {
  const distance = compareFaces(embedding1, embedding2)
  return distance < threshold
}
