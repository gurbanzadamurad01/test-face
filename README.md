# Face Recognition Attendance Demo

A React-based face recognition demo application for testing attendance-style face matching using face-api.js and MediaPipe.

## Features

- **Face Enrollment**: Register a face by capturing a face embedding (128-dimensional vector)
- **Face Test**: Test face recognition by comparing live camera feed with registered face
- Real-time face detection and comparison
- Local storage for face embeddings (no backend required)
- Clean, modern UI with tab navigation

## Tech Stack

- React 18
- Vite
- face-api.js (for face embeddings)
- MediaPipe (for face landmarks - future enhancement)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Download Face-api.js Models

The face-api.js library requires model files to be downloaded. You have two options:

#### Option A: Using the Download Script (Recommended)

```bash
node download-models.js
```

#### Option B: Manual Download

Create the `public/models` directory and download the following files from the [face-api.js weights repository](https://github.com/justadudewhohacks/face-api.js/tree/master/weights):

- `tiny_face_detector_model-weights_manifest.json`
- `tiny_face_detector_model-shard1`
- `face_landmark_68_model-weights_manifest.json`
- `face_landmark_68_model-shard1`
- `face_recognition_model-weights_manifest.json`
- `face_recognition_model-shard1`
- `face_recognition_model-shard2`

Place all files in the `public/models` directory.

### 3. Run the Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Usage

1. **Face Enrollment Tab**:
   - Click "Register Face" to start the camera
   - Position your face in front of the camera
   - Click "Capture Face" to register your face embedding
   - The embedding is saved to localStorage

2. **Face Test Tab**:
   - Click "Test Face" to start the camera
   - The app will continuously compare your face with the registered face
   - If a match is found (distance < 0.6), you'll see "MATCH – Employee recognized"
   - Otherwise, you'll see "NO MATCH"

## How It Works

### Face Embedding
- Uses face-api.js to detect faces and extract 128-dimensional feature vectors
- These vectors represent the unique characteristics of a face
- Stored in browser localStorage (no backend required)

### Face Comparison
- Uses Euclidean distance to compare two face embeddings
- Distance threshold: 0.6 (lower = more strict matching)
- Formula: `√(Σ(a_i - b_i)²)`

### Recognition Threshold
- Threshold: 0.6 (configurable in `FaceTest.jsx`)
- Lower threshold = stricter matching (fewer false positives, more false negatives)
- Higher threshold = looser matching (more false positives, fewer false negatives)

## Project Structure

```
portfolio/
├── src/
│   ├── components/
│   │   ├── FaceEnrollment.jsx    # Enrollment component
│   │   ├── FaceTest.jsx          # Test component
│   │   ├── FaceEnrollment.css
│   │   └── FaceTest.css
│   ├── utils/
│   │   ├── faceApi.js            # Face detection & comparison utilities
│   │   └── storage.js            # localStorage utilities
│   ├── App.jsx                   # Main app component
│   ├── App.css
│   ├── main.jsx                  # React entry point
│   └── index.css
├── public/
│   └── models/                   # face-api.js model files (download required)
├── package.json
├── vite.config.js
└── README.md
```

## Browser Requirements

- Modern browser with WebRTC support (for camera access)
- HTTPS required for camera access (or localhost for development)

## Notes

- This is a **demo application** for testing face recognition functionality
- **Not** a production-ready authentication system
- **Not** a login/profile system
- Designed for attendance-style face matching demonstrations
- No backend required - all data stored locally in browser

## Troubleshooting

**Camera not working?**
- Ensure you've granted camera permissions
- Use HTTPS or localhost (required for getUserMedia)

**Models not loading?**
- Verify all model files are in `public/models/` directory
- Check browser console for loading errors
- Ensure models are downloaded completely

**Face not detected?**
- Ensure good lighting
- Face should be clearly visible in camera
- Remove obstructions (masks, sunglasses, etc.)

## License

This is a demo project for educational purposes.
