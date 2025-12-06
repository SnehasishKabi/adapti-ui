import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../api/axios'

export default function ChatbotPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [vapiReady, setVapiReady] = useState(false)

  // Initialize VAPI if a session config is present
  useEffect(() => {
    const sessionStr = localStorage.getItem('vapi_session_config')
    if (!sessionStr) return
    let session
    try { session = JSON.parse(sessionStr) } catch {}
    if (!session?.enabled) return

    // Ensure vapi SDK is present
    const existing = document.getElementById('vapi-sdk')
    if (!existing) {
      const s = document.createElement('script')
      s.id = 'vapi-sdk'
      s.src = 'https://unpkg.com/@VapiAI/web/dist/index.umd.js'
      s.async = true
      s.onload = () => setVapiReady(true)
      document.body.appendChild(s)
    } else {
      setVapiReady(true)
    }

    const startWhenReady = () => {
      if (!window.Vapi || !vapiReady) return
      try {
        window.Vapi.start({
          model: session.model,
          voice: session.voice,
        })
      } catch (e) {
        console.error('Failed to start VAPI', e)
      }
    }

    const id = setInterval(() => {
      if (window.Vapi && vapiReady) {
        clearInterval(id)
        startWhenReady()
      }
    }, 200)

    return () => clearInterval(id)
  }, [vapiReady])

  const send = async (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    const userMsg = { role: 'user', content: text }
    setMessages((m) => [...m, userMsg])
    setLoading(true)
    try {
      const { data } = await api.post('/chatbot', { question: text })
      const botMsg = { role: 'assistant', content: data.answer }
      setMessages((m) => [...m, botMsg])
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, something went wrong.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[70vh]">
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`max-w-[80%] card ${m.role === 'user' ? 'ml-auto bg-violet-600/20 border-violet-500/40' : 'mr-auto'}`}
            >
              <div className="text-xs text-white/60 mb-1">{m.role === 'user' ? 'You' : 'AdaptiBot'}</div>
              <div>{m.content}</div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && <div className="text-sm text-white/60">Thinking...</div>}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-md bg-black/30 border border-white/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything..."
        />
        <button className="btn">Send</button>
      </form>
    </div>
  )
}
