import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function DashboardPage() {
  const [style, setStyle] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/get_content')
        setStyle(data.style)
        setItems(data.items || [])
      } catch (e) {
        setError(e?.response?.data?.detail || 'Failed to fetch content')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-400">{error}</p>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Your Dashboard</h1>
        <p className="text-white/70">Selected style: <span className="text-violet-400 font-medium">{style}</span></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, idx) => (
          <div key={idx} className="card hover:translate-y-[-2px] transition">
            <div className="text-sm text-white/60 mb-2">{it.contentType}</div>
            <div className="text-white/90">{it.contentValue}</div>
          </div>
        ))}
        {!items.length && (
          <div className="card">No personalized items yet.</div>
        )}
      </div>
    </div>
  )
}
