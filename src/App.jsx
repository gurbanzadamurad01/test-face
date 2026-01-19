import { useState } from 'react'
import FaceEnrollment from './components/FaceEnrollment'
import FaceTest from './components/FaceTest'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('enrollment')

  return (
    <div className="app">
      <header className="app-header">
        <h1>Face Recognition Attendance Demo</h1>
        <p className="subtitle">Test face recognition for attendance tracking</p>
      </header>

      <div className="tab-container">
        <button
          className={`tab-button ${activeTab === 'enrollment' ? 'active' : ''}`}
          onClick={() => setActiveTab('enrollment')}
        >
          Face Enrollment
        </button>
        <button
          className={`tab-button ${activeTab === 'test' ? 'active' : ''}`}
          onClick={() => setActiveTab('test')}
        >
          Face Test
        </button>
      </div>

      <main className="main-content">
        {activeTab === 'enrollment' ? <FaceEnrollment /> : <FaceTest />}
      </main>
    </div>
  )
}

export default App
