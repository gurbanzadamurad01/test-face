import * as faceapi from 'face-api.js'

let modelsLoaded = false

/**
 * Load face-api.js models (required before detection)
 * Tries to load from local /models first, falls back to GitHub CDN
 */
export async function loadModels() {
  if (modelsLoaded) return

  // Try loading from local /models directory first
  const LOCAL_MODEL_URL = '/models'
  const CDN_MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights'

  try {
    // Attempt to load from local models first
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(LOCAL_MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(LOCAL_MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(LOCAL_MODEL_URL),
    ])
    
    modelsLoaded = true
    console.log('Face-api.js models loaded successfully from local:', LOCAL_MODEL_URL)
  } catch (localError) {
    // If local loading fails, try loading from GitHub CDN
    console.log('Local models not available, falling back to GitHub CDN...')
    
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(CDN_MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(CDN_MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(CDN_MODEL_URL),
      ])
      
      modelsLoaded = true
      console.log('Face-api.js models loaded successfully from CDN:', CDN_MODEL_URL)
    } catch (cdnError) {
      console.error('Error loading face-api.js models from both local and CDN:', cdnError)
      throw new Error('Failed to load face-api.js models. Please ensure models are available locally or check your internet connection.')
    }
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
