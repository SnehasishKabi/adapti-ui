import { useState } from 'react'
import api from '../api/axios'

const STYLES = ['Visual', 'Verbal', 'Sequential', 'Global']

export default function StylePage() {
  const [selected, setSelected] = useState('')
  const [message, setMessage] = useState('')

  const save = async () => {
    setMessage('')
    try {
      await api.post('/set_style', { style: selected })
      // If Verbal, create VAPI session and open chat (no auth)
      if (selected === 'Verbal') {
        try {
          const { data: session } = await api.post('/chat/session', { style: 'Verbal' })
          if (session?.enabled) {
            localStorage.setItem('vapi_session_config', JSON.stringify(session))
            window.open('/verbal-tutor', '_blank')
          }
        } catch (err) {
          console.error('Failed to init chat session', err)
        }
      }

      if (selected === 'Sequential') {
        window.open('/sequential-tutor', '_blank')
      }

      if (selected === 'Global') {
        window.open('/global', '_blank')
      }
      if (selected === 'Visual') {
        window.open('/visual', '_blank')
      }

     


      setMessage('Saved! Redirecting to dashboard...')
      setTimeout(() => (window.location.href = '/dashboard'), 500)
    } catch (e) {
      setMessage(e?.response?.data?.detail || 'Failed to save style')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Choose your learning style</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STYLES.map(s => (
          <button
            key={s}
            onClick={() => setSelected(s)}
            className={`card text-center py-6 hover:shadow-lg transition border ${selected === s ? 'border-violet-500' : 'border-white/10'}`}
          >
            <span className="text-lg">{s}</span>
          </button>
        ))}
      </div>
      <div className="mt-6">
        <button className="btn" disabled={!selected} onClick={save}>Save style</button>
      </div>
      {message && <p className="mt-4 text-sm text-white/80">{message}</p>}
    </div>
  )
}
