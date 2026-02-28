import { useState, useEffect } from 'react'
import api from '../services/api'
import './TestPage.css'

const TestPage = () => {
  const [apiData, setApiData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await api.get('http://localhost:5000/health')
        setApiData(res.data)
        setError(null)
      } catch (err) {
        setError('Failed to fetch data from API')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="test-page">
      <h1>Test Page</h1>
      <div className="api-test-card">
        <h2>API Connection Test</h2>
        {loading && <p className="loading">Loading...</p>}
        {error && <p className="error">{error}</p>}
        {apiData && (
          <div className="api-response">
            <p><strong>Status:</strong> {apiData.status}</p>
            <p><strong>Message:</strong> {apiData.message}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TestPage
