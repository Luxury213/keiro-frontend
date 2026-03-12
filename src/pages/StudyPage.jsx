import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'

export default function StudyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cards, setCards] = useState([])
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [finished, setFinished] = useState(false)
  const [stats, setStats] = useState({ correct: 0, incorrect: 0 })

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const res = await api.get(`/cards/topic/${id}`)
        setCards(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchCards()
  }, [id])

  const handleReview = async (quality) => {
    try {
      await api.post(`/study/review/${cards[current].id}?quality=${quality}`)
      setStats(prev => ({
        correct: quality >= 3 ? prev.correct + 1 : prev.correct,
        incorrect: quality < 3 ? prev.incorrect + 1 : prev.incorrect
      }))
      if (current + 1 >= cards.length) {
        setFinished(true)
      } else {
        setCurrent(current + 1)
        setFlipped(false)
      }
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <p className="text-[#6C63FF]" style={{ fontFamily: 'Press Start 2P' }}>Cargando...</p>
    </div>
  )

  if (cards.length === 0) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center flex-col gap-4">
      <p className="text-white text-lg">No hay cards en este tema</p>
      <button onClick={() => navigate(`/topics/${id}`)} className="text-[#6C63FF] hover:underline">
        ← Volver
      </button>
    </div>
  )

  if (finished) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="bg-[#1A1A1A] rounded-2xl p-10 border border-[#6C63FF]/30 text-center flex flex-col gap-6 max-w-md w-full">
        <h2 className="text-3xl" style={{ fontFamily: 'Press Start 2P' }}>🎉</h2>
        <h3 className="text-white text-xl font-bold">¡Sesión completada!</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#0D0D0D] rounded-xl p-4 border border-[#4ECCA3]/30">
            <p className="text-2xl font-bold text-[#4ECCA3]">{stats.correct}</p>
            <p className="text-gray-500 text-sm">Correctas</p>
          </div>
          <div className="bg-[#0D0D0D] rounded-xl p-4 border border-[#FF6B6B]/30">
            <p className="text-2xl font-bold text-[#FF6B6B]">{stats.incorrect}</p>
            <p className="text-gray-500 text-sm">Incorrectas</p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/topics/${id}`)}
          className="w-full bg-[#6C63FF] hover:bg-[#5B54E8] text-white font-bold py-3 rounded-xl transition-colors"
        >
          Volver al tema
        </button>
      </div>
    </div>
  )

  const card = cards[current]

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex flex-col">
      <nav className="border-b border-[#6C63FF]/20 px-6 py-4 flex items-center justify-between">
        <button onClick={() => navigate(`/topics/${id}`)} className="text-gray-400 hover:text-white transition-colors text-sm">
          ← Salir
        </button>
        <p className="text-gray-500 text-sm">{current + 1} / {cards.length}</p>
        <div className="w-16" />
      </nav>

      {/* Barra de progreso */}
      <div className="h-1 bg-gray-800">
        <div
          className="h-1 bg-[#6C63FF] transition-all duration-500"
          style={{ width: `${((current) / cards.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">

        {/* Card */}
        <div
          onClick={() => setFlipped(!flipped)}
          className="w-full max-w-2xl bg-[#1A1A1A] border border-[#6C63FF]/30 rounded-2xl p-10 cursor-pointer hover:border-[#6C63FF]/60 transition-all min-h-64 flex items-center justify-center"
        >
          <div className="text-center">
            {!flipped ? (
              <div>
                <p className="text-gray-500 text-xs mb-4 uppercase tracking-widest">Pregunta</p>
                <p className="text-white text-xl font-semibold">{card.question}</p>
                <p className="text-gray-600 text-sm mt-6">Click para ver respuesta</p>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 text-xs mb-4 uppercase tracking-widest">Respuesta</p>
                <p className="text-[#4ECCA3] text-xl font-semibold">{card.answer}</p>
              </div>
            )}
          </div>
        </div>

        {/* Botones de calificación */}
        {flipped && (
          <div className="w-full max-w-2xl flex flex-col gap-3">
            <p className="text-gray-500 text-sm text-center">¿Qué tan bien lo recordaste?</p>
            <div className="grid grid-cols-4 gap-3">
              <button onClick={() => handleReview(1)}
                className="bg-[#FF6B6B]/20 hover:bg-[#FF6B6B]/40 border border-[#FF6B6B]/40 text-[#FF6B6B] font-bold py-3 rounded-xl transition-colors text-sm">
                😵 Nada
              </button>
              <button onClick={() => handleReview(2)}
                className="bg-orange-500/20 hover:bg-orange-500/40 border border-orange-500/40 text-orange-400 font-bold py-3 rounded-xl transition-colors text-sm">
                😕 Poco
              </button>
              <button onClick={() => handleReview(3)}
                className="bg-yellow-500/20 hover:bg-yellow-500/40 border border-yellow-500/40 text-yellow-400 font-bold py-3 rounded-xl transition-colors text-sm">
                🙂 Bien
              </button>
              <button onClick={() => handleReview(5)}
                className="bg-[#4ECCA3]/20 hover:bg-[#4ECCA3]/40 border border-[#4ECCA3]/40 text-[#4ECCA3] font-bold py-3 rounded-xl transition-colors text-sm">
                🤩 Perfecto
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}