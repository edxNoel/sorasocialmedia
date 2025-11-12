import { useState, useRef } from 'react'
import { Video, Play, FileText, Loader2 } from 'lucide-react'
import axios from 'axios'
import SoraVideoPlayer from './components/SoraVideoPlayer'
import LandingPage from './components/LandingPage'
import './App.css'

// API URL - uses environment variable for production
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [showLanding, setShowLanding] = useState(true)
  const [mode, setMode] = useState('single') // 'single' or 'multi'
  const [username, setUsername] = useState('')
  const [videoLimit, setVideoLimit] = useState(3)
  const [videoSeconds, setVideoSeconds] = useState(8) // Duration of generated videos (5-16 seconds)
  const [multiUsernames, setMultiUsernames] = useState(['', ''])
  const [videosPerUser, setVideosPerUser] = useState(2)
  const [combineStyle, setCombineStyle] = useState('fusion')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  const generatorRef = useRef(null)

  const handleGetStarted = () => {
    setShowLanding(false)
    setTimeout(() => {
      generatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleAnalyze = async () => {
    if (mode === 'single') {
      if (!username.trim()) {
        setError('Please enter an Instagram username')
        return
      }
    } else {
      const validUsernames = multiUsernames.filter(u => u.trim())
      if (validUsernames.length < 2) {
        setError('Please enter at least 2 Instagram usernames')
        return
      }
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      if (mode === 'single') {
        const response = await axios.post(`${API_URL}/api/analyze`, {
          username: username.trim().replace('@', ''),
          video_limit: videoLimit,
          video_seconds: videoSeconds
        })
        setResults({ type: 'single', data: response.data })
      } else {
        const validUsernames = multiUsernames.filter(u => u.trim()).map(u => u.replace('@', ''))
        const response = await axios.post(`${API_URL}/api/analyze/multi`, {
          usernames: validUsernames,
          videos_per_user: videosPerUser,
          combine_style: combineStyle,
          video_seconds: videoSeconds
        })
        setResults({ type: 'multi', data: response.data })
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze videos. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const addUsername = () => {
    if (multiUsernames.length < 5) {
      setMultiUsernames([...multiUsernames, ''])
    }
  }

  const removeUsername = (index) => {
    if (multiUsernames.length > 2) {
      setMultiUsernames(multiUsernames.filter((_, i) => i !== index))
    }
  }

  const updateUsername = (index, value) => {
    const updated = [...multiUsernames]
    updated[index] = value
    setMultiUsernames(updated)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Show Landing Page */}
      {showLanding && <LandingPage onGetStarted={handleGetStarted} />}

      {/* Generator Section */}
      <div ref={generatorRef} id="generator" className="bg-gradient-to-b from-gray-50 to-white min-h-screen">
        {/* Header */}
        <header className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold">Instagram → Sora Generator</h1>
                <p className="text-purple-100 text-base mt-2">Scrape Instagram videos, transcribe, and generate Sora AI videos</p>
              </div>
              {!showLanding && (
                <button
                  onClick={() => setShowLanding(true)}
                  className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all duration-200 border border-white/30"
                >
                  ← Back to Home
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Sora Feature Notice */}
        <div className="bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 border-2 border-purple-300 rounded-2xl p-8 mb-8 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="text-3xl">✨</div>
            <div>
              <h3 className="text-xl font-bold text-purple-900 mb-3">Sora AI Video Generation Enabled</h3>
              <p className="text-gray-800 text-sm mb-3 leading-relaxed">
                This app analyzes Instagram videos and generates <strong>AI-powered video content</strong> using OpenAI's Sora. 
                Videos are automatically created from your Sora scripts and can be downloaded as MP4 files.
              </p>
              <p className="text-gray-700 text-xs">
                💡 <strong>Tip:</strong> For best results with ≤3 videos, each gets its own generated video. Multi-user mode creates a fusion video combining all styles.
              </p>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Analyze Instagram Videos</h2>

          {/* Mode Toggle */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setMode('single')}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
                mode === 'single' 
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:shadow-md'
              }`}
              disabled={loading}
            >
              Single User
            </button>
            <button
              onClick={() => setMode('multi')}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
                mode === 'multi' 
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:shadow-md'
              }`}
              disabled={loading}
            >
              Multi-User Fusion
            </button>
          </div>

          {mode === 'single' ? (
            <div className="space-y-4 mb-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instagram Username
                  </label>
                  <input
                    type="text"
                    placeholder="@username or username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                  <p className="text-xs text-gray-500 mt-1">Public accounts only</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Videos
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={videoLimit}
                    onChange={(e) => setVideoLimit(parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                  <p className="text-xs text-gray-500 mt-1">Analyzes top 3 videos by default</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Generated Video Duration (seconds)
                </label>
                <input
                  type="number"
                  min="5"
                  max="16"
                  value={videoSeconds}
                  onChange={(e) => {
                    const val = parseInt(e.target.value)
                    if (val >= 5 && val <= 16) {
                      setVideoSeconds(val)
                    }
                  }}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  How long each AI-generated video should be (5-16 seconds)
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram Usernames (2-5 users)
                </label>
                {multiUsernames.map((user, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder={`@username ${index + 1}`}
                      value={user}
                      onChange={(e) => updateUsername(index, e.target.value)}
                      className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                    />
                    {multiUsernames.length > 2 && (
                      <button
                        onClick={() => removeUsername(index)}
                        className="px-4 py-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        disabled={loading}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                {multiUsernames.length < 5 && (
                  <button
                    onClick={addUsername}
                    className="mt-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                    disabled={loading}
                  >
                    + Add Another User
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Videos Per User
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={videosPerUser}
                    onChange={(e) => setVideosPerUser(parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Combine Style
                  </label>
                  <select
                    value={combineStyle}
                    onChange={(e) => setCombineStyle(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="fusion">Fusion (Blend Styles)</option>
                    <option value="sequence">Sequential (Story Flow)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Generated Video Duration (seconds)
                </label>
                <input
                  type="number"
                  min="5"
                  max="16"
                  value={videoSeconds}
                  onChange={(e) => {
                    const val = parseInt(e.target.value)
                    if (val >= 5 && val <= 16) {
                      setVideoSeconds(val)
                    }
                  }}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  How long the combined fusion video should be (5-16 seconds)
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700">
                  <strong>Multi-User Mode:</strong> Analyzes top videos from multiple creators and creates a combined Sora script that fuses their best elements together.
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white font-bold py-5 px-8 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Analyzing Videos...
              </>
            ) : (
              <>
                <Play className="w-6 h-6" />
                Generate Sora Scripts
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        {results && results.type === 'single' && (
          <div className="space-y-8">
            {/* Scraped Videos */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                📹 Found Videos from @{results.data.username}
              </h3>
              <div className="grid gap-4">
                {results.data.scraped_videos.map((video, index) => (
                  <div key={video.id} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-medium text-blue-600">Video {index + 1}</span>
                      <a 
                        href={video.post_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        View on Instagram →
                      </a>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{video.text}</p>
                    <div className="flex gap-4 text-xs text-gray-600">
                      <span>👁️ {video.views.toLocaleString()} views</span>
                      <span>❤️ {video.likes.toLocaleString()} likes</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analyzed Results */}
            {results.data.analyzed_videos.map((result, index) => (
              <div key={result.video_id} className="bg-white rounded-2xl shadow-xl p-10 border border-gray-200">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Video {index + 1} Analysis</h3>
                </div>

                {/* Vision API Analysis (if available) */}
                {result.thumbnail_analysis && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <span>👁️</span> Visual Analysis
                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                        Vision API
                      </span>
                    </h4>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-blue-700 font-semibold">Colors: </span>
                          <span className="text-gray-700">{result.thumbnail_analysis.dominant_colors.join(', ')}</span>
                        </div>
                        <div>
                          <span className="text-blue-700 font-semibold">Composition: </span>
                          <span className="text-gray-700">{result.thumbnail_analysis.composition}</span>
                        </div>
                        <div className="md:col-span-2">
                          <span className="text-blue-700 font-semibold">Elements: </span>
                          <span className="text-gray-700">{result.thumbnail_analysis.visual_elements.join(', ')}</span>
                        </div>
                        <div className="md:col-span-2">
                          <span className="text-blue-700 font-semibold">Style: </span>
                          <span className="text-gray-700">{result.thumbnail_analysis.style_assessment}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Transcription */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span>📝</span> Transcription
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                      {result.transcription}
                    </p>
                  </div>
                </div>

                {/* Sora Script */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span>🎬</span> Sora AI Script
                    {result.structured_sora_script && (
                      <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                        Structured Outputs
                      </span>
                    )}
                  </h4>
                  
                  {/* Show structured version if available, otherwise show regular */}
                  {result.structured_sora_script ? (
                    <div className="space-y-4">
                      {/* Core Concept */}
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h5 className="text-sm font-bold text-purple-700 mb-2">🎯 Core Concept</h5>
                        <p className="text-gray-700 text-sm">{result.structured_sora_script.core_concept}</p>
                      </div>
                      
                      {/* Visual Style */}
                      <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                        <h5 className="text-sm font-bold text-pink-700 mb-2">🎨 Visual Style</h5>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-gray-600">Colors: </span>
                            <span className="text-gray-800">{result.structured_sora_script.visual_style.primary_colors.join(', ')}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Lighting: </span>
                            <span className="text-gray-800">{result.structured_sora_script.visual_style.lighting}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Mood: </span>
                            <span className="text-gray-800">{result.structured_sora_script.visual_style.mood}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Camera Work */}
                      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                        <h5 className="text-sm font-bold text-indigo-700 mb-2">🎥 Camera Work</h5>
                        <div className="grid grid-cols-3 gap-2 text-xs text-gray-700">
                          <div>
                            <span className="text-gray-600">Shots: </span>
                            {result.structured_sora_script.camera_work.shot_types.join(', ')}
                          </div>
                          <div>
                            <span className="text-gray-600">Movements: </span>
                            {result.structured_sora_script.camera_work.camera_movements.join(', ')}
                          </div>
                          <div>
                            <span className="text-gray-600">Angles: </span>
                            {result.structured_sora_script.camera_work.angles.join(', ')}
                          </div>
                        </div>
                      </div>
                      
                      {/* Full Prompt */}
                      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                        <h5 className="text-sm font-bold text-green-700 mb-2">✨ Complete Sora Prompt</h5>
                        <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                          {result.structured_sora_script.full_prompt}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                      <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                        {result.sora_script}
                      </p>
                    </div>
                  )}
                </div>

                {/* Sora Generated Video */}
                {result.sora_video_job && (
                  <SoraVideoPlayer videoJob={result.sora_video_job} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Multi-User Results */}
        {results && results.type === 'multi' && (
          <div className="space-y-6">
            {/* Combined Script Header */}
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg shadow-md p-6 border-2 border-purple-300">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                🎬 Combined Sora Script - Multi-Creator Fusion
              </h3>
              <p className="text-gray-700">
                Analyzed {results.data.total_videos_analyzed} videos from: {results.data.usernames.map(u => '@' + u).join(', ')}
              </p>
              <p className="text-sm text-gray-600 mt-2">{results.data.fusion_notes}</p>
            </div>

            {/* Combined Structured Script */}
            {results.data.combined_structured_script ? (
              <div className="bg-white rounded-2xl shadow-xl p-10 border border-gray-200">
                <h4 className="text-2xl font-bold text-gray-900 mb-6">
                  ✨ Structured Combined Script
                </h4>
                <div className="space-y-4">
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h5 className="text-sm font-bold text-purple-700 mb-2">🎯 Core Concept</h5>
                    <p className="text-gray-700 text-sm">{results.data.combined_structured_script.core_concept}</p>
                  </div>
                  
                  <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                    <h5 className="text-sm font-bold text-pink-700 mb-2">🎨 Visual Style</h5>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">Colors: </span>
                        <span className="text-gray-800">{results.data.combined_structured_script.visual_style.primary_colors.join(', ')}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Lighting: </span>
                        <span className="text-gray-800">{results.data.combined_structured_script.visual_style.lighting}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Mood: </span>
                        <span className="text-gray-800">{results.data.combined_structured_script.visual_style.mood}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <h5 className="text-sm font-bold text-indigo-700 mb-2">🎥 Camera Work</h5>
                    <div className="grid grid-cols-3 gap-2 text-xs text-gray-700">
                      <div>
                        <span className="text-gray-600">Shots: </span>
                        {results.data.combined_structured_script.camera_work.shot_types.join(', ')}
                      </div>
                      <div>
                        <span className="text-gray-600">Movements: </span>
                        {results.data.combined_structured_script.camera_work.camera_movements.join(', ')}
                      </div>
                      <div>
                        <span className="text-gray-600">Angles: </span>
                        {results.data.combined_structured_script.camera_work.angles.join(', ')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <h5 className="text-sm font-bold text-green-700 mb-2">✨ Complete Combined Prompt</h5>
                    <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                      {results.data.combined_structured_script.full_prompt}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-10 border border-gray-200">
                <h4 className="text-2xl font-bold text-gray-900 mb-6">
                  🎬 Combined Sora Script
                </h4>
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-8">
                  <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                    {results.data.combined_sora_script}
                  </p>
                </div>
              </div>
            )}

            {/* Combined Sora Video */}
            {results.data.combined_sora_video_job && (
              <div className="bg-white rounded-2xl shadow-xl p-10 border border-gray-200">
                <SoraVideoPlayer videoJob={results.data.combined_sora_video_job} />
              </div>
            )}

            {/* Individual Videos Summary */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
              <h4 className="text-2xl font-bold text-gray-900 mb-6">
                📊 Individual Videos Analyzed
              </h4>
              <div className="grid gap-4">
                {results.data.individual_results.map((result, index) => (
                  <div key={result.video_id} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-medium text-blue-600">Video {index + 1}</span>
                      <a 
                        href={result.post_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        View on Instagram →
                      </a>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{result.original_text.substring(0, 100)}...</p>
                    <div className="flex gap-4 text-xs text-gray-600">
                      <span>👁️ {result.views.toLocaleString()} views</span>
                      <span>❤️ {result.likes.toLocaleString()} likes</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        </main>
      </div>
    </div>
  )
}

export default App
