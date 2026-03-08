import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [dueCards, setDueCards] = useState([])
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cardsRes, topicsRes] = await Promise.all([
          api.get('/study/due'),
          api.get('/topics')
        ])
        setDueCards(cardsRes.data)
        setTopics(topicsRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <p className="text-[#6C63FF]" style={{ fontFamily: 'Press Start 2P' }}>Cargando...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      {/* Navbar */}
      <nav className="border-b border-[#6C63FF]/20 px-6 py-4 flex items-center justify-between">
        <h1 className="text-[#6C63FF] text-xl" style={{ fontFamily: 'Press Start 2P' }}>
          KEIRO
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">Hola, <span className="text-white font-semibold">{user?.username}</span></span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-[#FF6B6B] transition-colors"
          >
            Salir
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-8">

        {/* Cards pendientes */}
        <div className="bg-[#1A1A1A] rounded-xl p-6 border border-[#6C63FF]/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[#6C63FF] font-bold text-lg">⚔️ Cards para hoy</h2>
            <span className="bg-[#6C63FF] text-white text-xs px-3 py-1 rounded-full font-bold">
              {dueCards.length}
            </span>
          </div>
          {dueCards.length === 0 ? (
            <p className="text-[#4ECCA3] text-sm">✅ ¡Todo al día! No tienes cards pendientes.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {dueCards.slice(0, 5).map(card => (
                <div key={card.id} className="bg-[#0D0D0D] rounded-lg px-4 py-3 text-sm text-gray-300 border border-gray-800">
                  {card.question}
                </div>
              ))}
              {dueCards.length > 5 && (
                <p className="text-gray-500 text-xs">y {dueCards.length - 5} más...</p>
              )}
            </div>
          )}
          {dueCards.length > 0 && (
            <button
              onClick={() => navigate('/study')}
              className="mt-4 w-full bg-[#6C63FF] hover:bg-[#5B54E8] text-white font-bold py-2 rounded-lg transition-colors"
            >
              Iniciar repaso →
            </button>
          )}
        </div>

        {/* Topics */}
        <div className="bg-[#1A1A1A] rounded-xl p-6 border border-[#6C63FF]/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[#6C63FF] font-bold text-lg">📚 Mis temas</h2>
            <button
              onClick={() => navigate('/topics')}
              className="text-sm text-[#6C63FF] hover:underline"
            >
              Ver todos →
            </button>
          </div>
          {topics.length === 0 ? (
            <p className="text-gray-500 text-sm">No tienes temas aún. ¡Crea uno!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topics.slice(0, 4).map(topic => (
                <div key={topic.id} className="bg-[#0D0D0D] rounded-lg px-4 py-3 border border-gray-800">
                  <p className="text-white font-semibold text-sm">{topic.name}</p>
                  <p className="text-gray-500 text-xs mt-1">{topic.description}</p>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => navigate('/topics')}
            className="mt-4 w-full border border-[#6C63FF]/40 hover:border-[#6C63FF] text-[#6C63FF] font-bold py-2 rounded-lg transition-colors text-sm"
          >
            + Nuevo tema
          </button>
        </div>

      </div>
    </div>
  )
}