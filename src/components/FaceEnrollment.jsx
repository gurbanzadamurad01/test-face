import { useState, useRef, useEffect } from 'react'
import { getFaceEmbedding, loadModels } from '../utils/faceApi'
import { saveEmbedding } from '../utils/storage'
import './FaceEnrollment.css'

function FaceEnrollment() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [status, setStatus] = useState('Click "Register Face" to start')
  const [isRegistered, setIsRegistered] = useState(false)
  const streamRef = useRef(null)

  // Load models on component mount
  useEffect(() => {
    loadModels().catch((error) => {
      setStatus('Error loading face recognition models. Please refresh the page.')
      console.error(error)
    })
  }, [])

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  /**
   * Start camera stream
   */
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      })
      
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraActive(true)
        setStatus('Camera active. Position your face and click "Capture Face"')
      }
    } catch (error) {
      console.error('Error accessing camera:', error)
      setStatus('Error accessing camera. Please allow camera permissions.')
    }
  }

  /**
   * Stop camera stream
   */
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }

  /**
   * Capture face and save embedding
   */
  const captureFace = async () => {
    if (!videoRef.current || !isCameraActive) {
      setStatus('Please start the camera first')
      return
    }

    setStatus('Detecting face...')

    try {
      // Get face embedding from video frame
      const embedding = await getFaceEmbedding(videoRef.current)

      if (!embedding) {
        setStatus('No face detected. Please ensure your face is visible.')
        return
      }

      // Save embedding to state and localStorage
      saveEmbedding(embedding)
      setIsRegistered(true)
      setStatus('Face registered successfully! ✅')
      
      // Stop camera after successful registration
      stopCamera()
    } catch (error) {
      console.error('Error capturing face:', error)
      setStatus('Error capturing face. Please try again.')
    }
  }

  return (
    <div className="face-enrollment">
      <div className="camera-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="video-preview"
        />
        <canvas ref={canvasRef} className="canvas-overlay" />
      </div>

      <div className="controls">
        <button
          onClick={isCameraActive ? stopCamera : startCamera}
          className="btn btn-primary"
          disabled={isRegistered}
        >
          {isCameraActive ? 'Stop Camera' : 'Register Face'}
        </button>

        {isCameraActive && (
          <button
            onClick={captureFace}
            className="btn btn-success"
          >
            Capture Face
          </button>
        )}

        {isRegistered && (
          <button
            onClick={() => {
              setIsRegistered(false)
              setStatus('Click "Register Face" to start')
            }}
            className="btn btn-secondary"
          >
            Register New Face
          </button>
        )}
      </div>

      <div className={`status ${isRegistered ? 'status-success' : ''}`}>
        {status}
      </div>

      {isRegistered && (
        <div className="info-box">
          <p>✓ Face embedding saved to localStorage</p>
          <p>Switch to "Face Test" tab to test recognition</p>
        </div>
      )}
    </div>
  )
}

export default FaceEnrollment
