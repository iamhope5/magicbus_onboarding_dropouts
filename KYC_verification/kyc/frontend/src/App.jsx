import React, { useEffect, useState } from 'react'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [kycPayload, setKycPayload] = useState(null)
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

  useEffect(() => {
    // Auto-start KYC on load
    async function run() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE}/start-kyc`)
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        const data = await res.json()
        setResult(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  async function onNext() {
    // Fetch stored KYC result + payload
    try {
      const res = await fetch(`${API_BASE}/kyc-result`)
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setKycPayload(data)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <h1>KYC Verify</h1>

      {loading && (
        <div className="overlay">
          <div className="loader">KYC processing...</div>
        </div>
      )}

      {error && <div className="message error">Error: {error}</div>}

      {result && (
        <div className="card">
          <h2>{result.pass ? 'KYC done successfully' : 'KYC failed'}</h2>
          <p><strong>Summary:</strong> {result.status || (result.pass ? 'KYC done successfully' : 'KYC failed')}</p>
          <button className="primary" onClick={onNext}>Next</button>
        </div>
      )}

      {kycPayload && (
        <div className="result">
          <h3>Payload + KYC result</h3>
          <pre style={{whiteSpace:'pre-wrap', maxHeight:400, overflow:'auto'}}>{JSON.stringify(kycPayload, null, 2)}</pre>
        </div>
      )}

      <footer className="foot">Mobile-friendly single-screen KYC demo</footer>
    </div>
  )
}
