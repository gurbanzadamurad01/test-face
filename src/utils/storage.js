const STORAGE_KEY = 'face_recognition_embedding'

/**
 * Save face embedding to localStorage
 * @param {Float32Array} embedding - Face embedding to save
 */
export function saveEmbedding(embedding) {
  try {
    // Convert Float32Array to regular array for JSON serialization
    const embeddingArray = Array.from(embedding)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(embeddingArray))
  } catch (error) {
    console.error('Error saving embedding to localStorage:', error)
  }
}

/**
 * Load face embedding from localStorage
 * @returns {Float32Array|null} - Saved face embedding or null
 */
export function loadEmbedding() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return null
    }
    
    const embeddingArray = JSON.parse(stored)
    return new Float32Array(embeddingArray)
  } catch (error) {
    console.error('Error loading embedding from localStorage:', error)
    return null
  }
}

/**
 * Clear saved face embedding from localStorage
 */
export function clearEmbedding() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing embedding from localStorage:', error)
  }
}
