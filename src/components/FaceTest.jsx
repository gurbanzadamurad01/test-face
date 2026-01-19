import { useState, useRef, useEffect } from 'react'
import { getFaceEmbedding, isMatch, loadModels } from '../utils/faceApi'
import { loadEmbedding } from '../utils/storage'
import './FaceTest.css'

function FaceTest() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [status, setStatus] = useState('Click "Test Face" to start')
  const [matchResult, setMatchResult] = useState(null) // null, 'match', 'no_match'
  const streamRef = useRef(null)
  const intervalRef = useRef(null)
  const savedEmbeddingRef = useRef(null)
  const threshold = 0.6

  // Load models and saved embedding on component mount
  useEffect(() => {
    loadModels().catch((error) => {
      setStatus('Error loading face recognition models. Please refresh the page.')
      console.error(error)
    })

    // Load saved embedding
    const saved = loadEmbedding()
    if (saved) {
      savedEmbeddingRef.current = saved
      setStatus('Click "Test Face" to start recognition')
    } else {
      setStatus('No registered face found. Please register a face first in the Enrollment tab.')
    }
  }, [])

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  /**
   * Start camera stream
   */
  const startCamera = async () => {
    if (!savedEmbeddingRef.current) {
      setStatus('No registered face found. Please register a face first.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      })
      
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraActive(true)
        setStatus('Testing face recognition...')
        
        // Start continuous face comparison
        startFaceComparison()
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
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    
    setIsCameraActive(false)
    setMatchResult(null)
    setStatus('Camera stopped')
  }

  /**
   * Start continuous face comparison every 500ms
   */
  const startFaceComparison = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || !savedEmbeddingRef.current) {
        return
      }

      try {
        // Get current face embedding
        const currentEmbedding = await getFaceEmbedding(videoRef.current)

        if (!currentEmbedding) {
          setMatchResult(null)
          setStatus('No face detected. Please position your face in front of the camera.')
          return
        }

        // Compare with saved embedding
        const match = isMatch(currentEmbedding, savedEmbeddingRef.current, threshold)

        if (match) {
          setMatchResult('match')
          setStatus('MATCH – Employee recognized ✓')
        } else {
          setMatchResult('no_match')
          setStatus('NO MATCH – Face not recognized')
        }
      } catch (error) {
        console.error('Error during face comparison:', error)
        setStatus('Error during recognition. Please try again.')
      }
    }, 500) // Check every 500ms
  }

  return (
    <div className="face-test">
      <div className="camera-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="video-preview"
        />
        <canvas ref={canvasRef} className="canvas-overlay" />
        
        {matchResult === 'match' && (
          <div className="match-overlay match-success">
            <div className="match-icon">✓</div>
            <div className="match-text">MATCH</div>
            <div className="match-subtext">Employee recognized</div>
          </div>
        )}
        
        {matchResult === 'no_match' && (
          <div className="match-overlay match-fail">
            <div className="match-icon">✗</div>
            <div className="match-text">NO MATCH</div>
            <div className="match-subtext">Face not recognized</div>
          </div>
        )}
      </div>

      <div className="controls">
        <button
          onClick={isCameraActive ? stopCamera : startCamera}
          className={`btn ${isCameraActive ? 'btn-danger' : 'btn-primary'}`}
        >
          {isCameraActive ? 'Stop Test' : 'Test Face'}
        </button>
      </div>

      <div className={`status ${matchResult === 'match' ? 'status-success' : matchResult === 'no_match' ? 'status-error' : ''}`}>
        {status}
      </div>

      <div className="info-box">
        <p>Recognition threshold: {threshold}</p>
        <p>Face comparison runs continuously while camera is active</p>
        {!savedEmbeddingRef.current && (
          <p className="warning">⚠ No registered face found. Please register a face in the Enrollment tab first.</p>
        )}
      </div>
    </div>
  )
}

export default FaceTest
