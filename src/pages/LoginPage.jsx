import { useState } from 'react'
import api from '../api/axios'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      if (mode === 'register') {
        await api.post('/auth/register', { username, password })
        setMessage('Registered! You can now login.')
        setMode('login')
      } else {
        const { data } = await api.post('/auth/login', { username, password })
        localStorage.setItem('token', data.access_token)
        window.location.href = '/style'
      }
    } catch (err) {
      setMessage(err?.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-6">{mode === 'login' ? 'Login' : 'Register'}</h1>
        <form className="space-y-4" onSubmit={submit}>
          <div>
            <label className="block mb-1 text-sm text-white/80">Username</label>
            <input className="w-full rounded-md bg-black/30 border border-white/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white/80">Password</label>
            <input type="password" className="w-full rounded-md bg-black/30 border border-white/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {message && <p className="text-sm text-red-400">{message}</p>}
          <button className="btn w-full" disabled={loading}>{loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Register')}</button>
        </form>
        <div className="mt-4 text-sm">
          {mode === 'login' ? (
            <span>New here? <button className="text-violet-400" onClick={() => setMode('register')}>Create an account</button></span>
          ) : (
            <span>Have an account? <button className="text-violet-400" onClick={() => setMode('login')}>Login</button></span>
          )}
        </div>
      </div>
    </div>
  )
}
