
import { Link, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import StylePage from './pages/StylePage'
import DashboardPage from './pages/DashboardPage'
import ChatbotPage from './pages/ChatbotPage'
import VerbalTutor from './pages/VerbalTutor'
import AIAgent from './pages/AIAgent'
import SequentialLearning from './pages/sequential'
import GlobalLearning from './pages/Global'
import DiagramApp from './pages/VisualizeModel'


function Layout({ children }) {
  return (
    <div className="min-h-screen bg-bg text-gray-100">
      <nav className="sticky top-0 z-20 backdrop-blur bg-bg/80 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-white">AdaptiLearn</Link>
          <div className="flex items-center gap-3 text-sm">
            <Link to="/dashboard" className="hover:text-white/90">Dashboard</Link>
            <Link to="/style" className="hover:text-white/90">Style</Link>
            <Link to="/chat" className="hover:text-white/90">Chatbot</Link>
            <button className="ml-2 text-white/70 hover:text-white" onClick={() => { localStorage.removeItem('token'); }}>Logout</button>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}

const RequireAuth = ({ children }) => {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Layout><LoginPage /></Layout>} />
      <Route path="/style" element={<Layout><RequireAuth><StylePage /></RequireAuth></Layout>} />
      <Route path="/dashboard" element={<Layout><RequireAuth><DashboardPage /></RequireAuth></Layout>} />
      <Route path="/chat" element={<Layout><RequireAuth><ChatbotPage /></RequireAuth></Layout>} />
      <Route path="/verbal-tutor" element={<Layout><AIAgent /></Layout>} />
      <Route path="/sequential-tutor" element={<Layout><SequentialLearning /></Layout>} />
      <Route path="/global" element={<Layout><GlobalLearning /></Layout>} />
      <Route path="/visual" element={<Layout><DiagramApp /></Layout>} />
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
