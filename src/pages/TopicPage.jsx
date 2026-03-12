import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'

const getGradient = (name) => {
  if (!name) return { from: '#6C63FF', to: '#a855f7' }
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const palettes = [
    ['#6C63FF', '#a855f7'],
    ['#4ECCA3', '#06b6d4'],
    ['#FF6B6B', '#f97316'],
    ['#FFD700', '#f59e0b'],
    ['#3B82F6', '#6366f1'],
    ['#ec4899', '#a855f7'],
    ['#10b981', '#6C63FF'],
    ['#f97316', '#ec4899'],
  ]
  const palette = palettes[Math.abs(hash) % palettes.length]
  return { from: palette[0], to: palette[1] }
}

export default function TopicPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [topic, setTopic] = useState(null)
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newCard, setNewCard] = useState({ question: '', answer: '' })
  const [showAiForm, setShowAiForm] = useState(false)
  const [aiRequest, setAiRequest] = useState({ subtopic: '', quantity: 5 })
  const [aiLoading, setAiLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [topicRes, cardsRes] = await Promise.all([
          api.get(`/topics/${id}`),
          api.get(`/cards/topic/${id}`)
        ])
        setTopic(topicRes.data)
        setCards(cardsRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleCreateCard = async () => {
    if (!newCard.question.trim() || !newCard.answer.trim()) return
    try {
      const res = await api.post('/cards', { ...newCard, topicId: parseInt(id) })
      setCards([...cards, res.data])
      setNewCard({ question: '', answer: '' })
      setShowForm(false)
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteCard = async (cardId) => {
    if (!window.confirm('¿Eliminar esta card?')) return
    try {
      await api.delete(`/cards/${cardId}`)
      setCards(cards.filter(c => c.id !== cardId))
    } catch (err) {
      console.error(err)
    }
  }

  const handleGenerateWithAI = async () => {
    setAiLoading(true)
    try {
      const mlRes = await fetch('http://localhost:8000/generate-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.name,
          subtopic: aiRequest.subtopic,
          quantity: aiRequest.quantity
        })
      })
      const data = await mlRes.json()
      await Promise.allSettled(
        data.cards.map(card =>
          api.post('/cards', {
            question: card.question.replace(/`/g, "'"),
            answer: card.answer.replace(/`/g, "'"),
            topicId: Number(id)
          })
        )
      )
      const cardsRes = await api.get(`/cards/topic/${id}`)
      setCards(cardsRes.data)
      setShowAiForm(false)
      setAiRequest({ subtopic: '', quantity: 5 })
    } catch (err) {
      console.error(err)
    } finally {
      setAiLoading(false)
    }
  }

  const dominadas = cards.filter(c => c.repetitions > 3).length
  const aprendiendo = cards.filter(c => c.repetitions > 0 && c.repetitions <= 3).length
  const nuevas = cards.filter(c => c.repetitions === 0).length
  const gradient = getGradient(topic?.name)

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <p style={{ fontFamily: 'Press Start 2P', color: '#6C63FF', fontSize: '12px' }}>Cargando...</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0D0D0D', color: 'white', position: 'relative' }}>

      {/* Fondo isometrico */}
      <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', opacity: 0.07, pointerEvents: 'none', zIndex: 0 }}>
        <defs>
          <pattern id="iso-grid-topic" x="0" y="0" width="60" height="34.64" patternUnits="userSpaceOnUse">
            <line x1="0" y1="17.32" x2="30" y2="0" stroke="#6C63FF" strokeWidth="0.5"/>
            <line x1="30" y1="0" x2="60" y2="17.32" stroke="#6C63FF" strokeWidth="0.5"/>
            <line x1="0" y1="17.32" x2="30" y2="34.64" stroke="#6C63FF" strokeWidth="0.5"/>
            <line x1="30" y1="34.64" x2="60" y2="17.32" stroke="#6C63FF" strokeWidth="0.5"/>
          </pattern>
          <radialGradient id="fade-topic" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="white" stopOpacity="1"/>
            <stop offset="100%" stopColor="white" stopOpacity="0"/>
          </radialGradient>
          <mask id="fade-mask-topic">
            <rect width="100%" height="100%" fill="url(#fade-topic)"/>
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#iso-grid-topic)" mask="url(#fade-mask-topic)"/>
      </svg>

      {/* Navbar */}
      <nav style={{
        position: 'relative', zIndex: 10,
        borderBottom: '1px solid rgba(108,99,255,0.15)',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(13,13,13,0.8)',
        backdropFilter: 'blur(12px)',
      }}>
        <button
          onClick={() => navigate('/map')}
          style={{ color: '#6060808', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer', color: '#606080' }}
          className="hover:text-white transition-colors"
        >
          ← Volver al mapa
        </button>
        <p style={{ fontFamily: 'Press Start 2P', color: '#6C63FF', fontSize: '14px', margin: 0 }}>KEIRO</p>
        <div style={{ width: '120px' }} />
      </nav>

      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 1 }}>

        {/* Header del topic */}
        <div style={{
          marginBottom: '32px',
          padding: '28px 32px',
          background: 'linear-gradient(135deg, #1a1a2a, #13131e)',
          borderRadius: '20px',
          border: `1px solid ${gradient.from}30`,
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Barra de acento */}
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: '4px',
            background: `linear-gradient(180deg, ${gradient.from}, ${gradient.to})`,
            borderRadius: '20px 0 0 20px',
          }} />
          {/* Brillo de fondo */}
          <div style={{
            position: 'absolute', top: 0, right: 0,
            width: '300px', height: '300px',
            background: `radial-gradient(circle at top right, ${gradient.from}15, transparent 70%)`,
            pointerEvents: 'none',
          }} />
          <div style={{ paddingLeft: '16px', position: 'relative' }}>
            <p style={{
              fontFamily: 'Press Start 2P',
              fontSize: '8px',
              color: gradient.from,
              marginBottom: '10px',
              letterSpacing: '0.15em',
              opacity: 0.8,
            }}>
              TOPIC
            </p>
            <h2 style={{
              fontSize: '28px', fontWeight: '800',
              margin: '0 0 6px',
              background: `linear-gradient(90deg, #ffffff, ${gradient.from}cc)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              {topic?.name}
            </h2>
            {topic?.description && (
              <p style={{ color: '#606080', fontSize: '14px', margin: 0 }}>{topic.description}</p>
            )}
          </div>
        </div>

        {/* Stats HUD */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Nuevas', value: nuevas, color: '#ffffff', bg: '#ffffff' },
            { label: 'Aprendiendo', value: aprendiendo, color: '#6C63FF', bg: '#6C63FF' },
            { label: 'Dominadas', value: dominadas, color: '#4ECCA3', bg: '#4ECCA3' },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: 'linear-gradient(135deg, #1a1a2a, #13131e)',
              borderRadius: '14px',
              padding: '18px 16px',
              border: `1px solid ${stat.bg}20`,
              position: 'relative',
              overflow: 'hidden',
              textAlign: 'center',
            }}>
              <div style={{
                position: 'absolute', inset: 0,
                background: `radial-gradient(circle at 50% 0%, ${stat.bg}10, transparent 70%)`,
              }} />
              <div style={{
                position: 'absolute', top: 0, left: '20%', right: '20%',
                height: '1px',
                background: `linear-gradient(90deg, transparent, ${stat.bg}60, transparent)`,
              }} />
              <p style={{
                fontSize: '30px', fontWeight: '800',
                color: stat.color,
                margin: '0 0 4px',
                textShadow: `0 0 20px ${stat.bg}60`,
                position: 'relative',
              }}>
                {stat.value}
              </p>
              <p style={{
                fontSize: '10px', color: '#50507a',
                margin: 0, fontFamily: 'Press Start 2P',
                letterSpacing: '0.05em',
                position: 'relative',
              }}>
                {stat.label.toUpperCase()}
              </p>
            </div>
          ))}
        </div>

        {/* Boton repasar */}
        {cards.length > 0 && (
          <button
            onClick={() => navigate(`/study/${id}`)}
            style={{
              width: '100%',
              background: `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`,
              border: 'none',
              borderRadius: '14px',
              padding: '16px',
              color: 'white',
              fontSize: '15px',
              fontWeight: '800',
              cursor: 'pointer',
              marginBottom: '32px',
              letterSpacing: '0.05em',
              boxShadow: `0 4px 24px ${gradient.from}50`,
              transition: 'opacity 0.2s, transform 0.2s',
            }}
            onMouseEnter={e => e.target.style.opacity = '0.9'}
            onMouseLeave={e => e.target.style.opacity = '1'}
          >
            Iniciar repaso
          </button>
        )}

        {/* Seccion de cards */}
        <div>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '3px', height: '18px',
                background: `linear-gradient(180deg, ${gradient.from}, ${gradient.to})`,
                borderRadius: '2px',
              }} />
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, color: '#e0e0ff' }}>
                Cards <span style={{ color: '#404060', fontWeight: '400' }}>({cards.length})</span>
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowAiForm(true)}
                style={{
                  background: 'linear-gradient(90deg, #FFD700, #f59e0b)',
                  border: 'none', borderRadius: '10px',
                  padding: '8px 16px', color: '#000',
                  fontSize: '12px', fontWeight: '800',
                  cursor: 'pointer', letterSpacing: '0.03em',
                  boxShadow: '0 2px 12px rgba(255,215,0,0.3)',
                }}
              >
                Generar con IA
              </button>
              <button
                onClick={() => setShowForm(true)}
                style={{
                  background: 'linear-gradient(90deg, #6C63FF, #5B54E8)',
                  border: 'none', borderRadius: '10px',
                  padding: '8px 16px', color: 'white',
                  fontSize: '12px', fontWeight: '800',
                  cursor: 'pointer',
                  boxShadow: '0 2px 12px rgba(108,99,255,0.3)',
                }}
              >
                + Manual
              </button>
            </div>
          </div>

          {cards.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '48px 0',
              color: '#30304a', fontSize: '13px',
            }}>
              No hay cards aun. Crea la primera.
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {cards.map(card => (
              <div key={card.id} style={{
                background: 'linear-gradient(135deg, #1a1a2a, #13131e)',
                borderRadius: '14px',
                padding: '14px 16px',
                border: `1px solid ${gradient.from}18`,
                display: 'flex', alignItems: 'flex-start',
                justifyContent: 'space-between', gap: '12px',
                position: 'relative', overflow: 'hidden',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = `${gradient.from}40`}
              onMouseLeave={e => e.currentTarget.style.borderColor = `${gradient.from}18`}
              >
                {/* Barra lateral */}
                <div style={{
                  position: 'absolute', left: 0, top: '15%', bottom: '15%',
                  width: '2px',
                  background: card.repetitions > 3 ? '#4ECCA3' :
                               card.repetitions > 0 ? '#6C63FF' : '#30304a',
                  borderRadius: '2px',
                }} />
                <div style={{ flex: 1, paddingLeft: '10px' }}>
                  <p style={{ color: '#e0e0ff', fontWeight: '600', fontSize: '13px', margin: '0 0 6px' }}>
                    {card.question}
                  </p>
                  <p style={{ color: '#50507a', fontSize: '12px', margin: 0, lineHeight: '1.5' }}>
                    {card.answer}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <span style={{
                    fontSize: '10px', padding: '3px 8px', borderRadius: '6px', fontWeight: '700',
                    background: card.repetitions > 3 ? 'rgba(78,204,163,0.15)' :
                                card.repetitions > 0 ? 'rgba(108,99,255,0.15)' : 'rgba(48,48,74,0.5)',
                    color: card.repetitions > 3 ? '#4ECCA3' :
                           card.repetitions > 0 ? '#6C63FF' : '#50507a',
                    border: `1px solid ${card.repetitions > 3 ? '#4ECCA330' : card.repetitions > 0 ? '#6C63FF30' : '#30304a'}`,
                  }}>
                    {card.repetitions > 3 ? 'Dominada' : card.repetitions > 0 ? 'Aprendiendo' : 'Nueva'}
                  </span>
                  <button
                    onClick={() => handleDeleteCard(card.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#30304a', fontSize: '14px' }}
                    className="hover:text-red-400 transition-colors"
                  >🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal nueva card manual */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50,
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2a, #13131e)',
            borderRadius: '20px', padding: '28px',
            width: '100%', maxWidth: '440px',
            border: `1px solid ${gradient.from}30`,
            boxShadow: `0 24px 64px rgba(0,0,0,0.8), 0 0 32px ${gradient.from}20`,
          }}>
            <h2 style={{ color: 'white', fontWeight: '800', fontSize: '18px', margin: '0 0 20px' }}>Nueva card</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea
                placeholder="Pregunta"
                value={newCard.question}
                onChange={(e) => setNewCard({ ...newCard, question: e.target.value })}
                style={{
                  background: '#0d0d18', border: '1px solid #2a2a4a',
                  borderRadius: '10px', padding: '12px 14px',
                  color: 'white', resize: 'none', height: '90px',
                  fontSize: '13px', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = gradient.from}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'}
              />
              <textarea
                placeholder="Respuesta"
                value={newCard.answer}
                onChange={(e) => setNewCard({ ...newCard, answer: e.target.value })}
                style={{
                  background: '#0d0d18', border: '1px solid #2a2a4a',
                  borderRadius: '10px', padding: '12px 14px',
                  color: 'white', resize: 'none', height: '90px',
                  fontSize: '13px', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = gradient.from}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'}
              />
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button
                  onClick={() => { setShowForm(false); setNewCard({ question: '', answer: '' }) }}
                  style={{
                    flex: 1, background: 'transparent',
                    border: '1px solid #2a2a4a', borderRadius: '10px',
                    padding: '11px', color: '#606080',
                    cursor: 'pointer', fontSize: '13px',
                  }}
                >Cancelar</button>
                <button
                  onClick={handleCreateCard}
                  style={{
                    flex: 1,
                    background: `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`,
                    border: 'none', borderRadius: '10px',
                    padding: '11px', color: 'white',
                    cursor: 'pointer', fontSize: '13px', fontWeight: '700',
                    boxShadow: `0 2px 16px ${gradient.from}40`,
                  }}
                >Crear</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal generar con IA */}
      {showAiForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50,
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2a, #13131e)',
            borderRadius: '20px', padding: '28px',
            width: '100%', maxWidth: '440px',
            border: '1px solid rgba(255,215,0,0.25)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.8), 0 0 32px rgba(255,215,0,0.1)',
          }}>
            <h2 style={{ color: 'white', fontWeight: '800', fontSize: '18px', margin: '0 0 4px' }}>Generar con IA</h2>
            <p style={{ color: '#50507a', fontSize: '13px', margin: '0 0 20px' }}>
              Tema: <span style={{ color: gradient.from }}>{topic?.name}</span>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Subtema especifico (opcional)"
                value={aiRequest.subtopic}
                onChange={(e) => setAiRequest({ ...aiRequest, subtopic: e.target.value })}
                style={{
                  background: '#0d0d18', border: '1px solid #2a2a4a',
                  borderRadius: '10px', padding: '12px 14px',
                  color: 'white', fontSize: '13px', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#FFD700'}
                onBlur={e => e.target.style.borderColor = '#2a2a4a'}
              />
              <div>
                <label style={{ color: '#50507a', fontSize: '11px', display: 'block', marginBottom: '6px' }}>
                  Cantidad de cards
                </label>
                <select
                  value={aiRequest.quantity}
                  onChange={(e) => setAiRequest({ ...aiRequest, quantity: parseInt(e.target.value) })}
                  style={{
                    width: '100%', background: '#0d0d18',
                    border: '1px solid #2a2a4a', borderRadius: '10px',
                    padding: '12px 14px', color: 'white',
                    fontSize: '13px', outline: 'none', cursor: 'pointer',
                  }}
                >
                  <option value={3}>3 cards</option>
                  <option value={5}>5 cards</option>
                  <option value={10}>10 cards</option>
                  <option value={15}>15 cards</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button
                  onClick={() => setShowAiForm(false)}
                  style={{
                    flex: 1, background: 'transparent',
                    border: '1px solid #2a2a4a', borderRadius: '10px',
                    padding: '11px', color: '#606080',
                    cursor: 'pointer', fontSize: '13px',
                  }}
                >Cancelar</button>
                <button
                  onClick={handleGenerateWithAI}
                  disabled={aiLoading}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(90deg, #FFD700, #f59e0b)',
                    border: 'none', borderRadius: '10px',
                    padding: '11px', color: '#000',
                    cursor: aiLoading ? 'not-allowed' : 'pointer',
                    fontSize: '13px', fontWeight: '800',
                    opacity: aiLoading ? 0.6 : 1,
                    boxShadow: '0 2px 16px rgba(255,215,0,0.3)',
                  }}
                >
                  {aiLoading ? 'Generando...' : 'Generar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}