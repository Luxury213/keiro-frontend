import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function TopicCard({ topic, position, onDragEnd, onClick, onEdit, onDelete }) {
  const [isDragging, setIsDragging] = useState(false)
  const [pos, setPos] = useState(position)
  const dragStart = useRef(null)
  const hasMoved = useRef(false)

  const getGradient = (name) => {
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

  const gradient = getGradient(topic.name)

  const handleMouseDown = (e) => {
    setIsDragging(true)
    hasMoved.current = false
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, cardX: pos.x, cardY: pos.y }
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return
      const dx = e.clientX - dragStart.current.mouseX
      const dy = e.clientY - dragStart.current.mouseY
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasMoved.current = true
      setPos({ x: dragStart.current.cardX + dx, y: dragStart.current.cardY + dy })
    }
    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false)
        if (!hasMoved.current) onClick(topic.id)
        else onDragEnd(topic.id, pos)
      }
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, pos])

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        left: pos.x,
        top: pos.y,
        cursor: isDragging ? 'grabbing' : 'grab',
        width: '180px',
        transform: isDragging ? 'scale(1.06) rotate(-2deg)' : 'scale(1)',
        transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(.22,.68,0,1.2), box-shadow 0.2s ease',
        boxShadow: isDragging
          ? `0 36px 72px rgba(0,0,0,0.95), 0 0 48px ${gradient.from}80, 0 0 12px ${gradient.to}40`
          : `0 10px 30px rgba(0,0,0,0.75), 0 0 18px ${gradient.from}40, 0 2px 4px rgba(0,0,0,0.9)`,
        zIndex: isDragging ? 100 : 1,
        borderRadius: '20px',
      }}
      className="absolute select-none"
    >
      {/* Capa 1: Marco holografico exterior */}
      <div style={{
        background: `linear-gradient(160deg, 
          ${gradient.from}ff 0%, 
          ${gradient.to}ff 25%, 
          rgba(255,255,255,0.6) 50%, 
          ${gradient.from}ff 75%, 
          ${gradient.to}ff 100%)`,
        borderRadius: '20px',
        padding: '2px',
      }}>
        {/* Capa 2: Borde negro profundo */}
        <div style={{
          background: '#080810',
          borderRadius: '19px',
          padding: '3px',
        }}>
          {/* Capa 3: Marco interior con brillo */}
          <div style={{
            background: `linear-gradient(160deg, ${gradient.from}22 0%, transparent 40%)`,
            borderRadius: '17px',
            padding: '2px',
            border: `1px solid ${gradient.from}40`,
          }}>
            {/* Carta interior */}
            <div style={{
              background: 'linear-gradient(175deg, #1e1e2e 0%, #13131f 60%, #0e0e18 100%)',
              borderRadius: '16px',
              overflow: 'hidden',
            }}>

              {/* Cabecera */}
              <div style={{
                background: `linear-gradient(90deg, ${gradient.from}18 0%, ${gradient.to}10 100%)`,
                padding: '9px 11px 8px',
                borderBottom: `1.5px solid ${gradient.from}60`,
                position: 'relative',
              }}>
                {/* Barra izquierda de acento */}
                <div style={{
                  position: 'absolute',
                  left: 0, top: 0, bottom: 0,
                  width: '3px',
                  background: `linear-gradient(180deg, ${gradient.from}, ${gradient.to})`,
                  borderRadius: '0 0 0 16px',
                }} />
                {/* Brillo superior derecho */}
                <div style={{
                  position: 'absolute',
                  top: 0, right: 0,
                  width: '60px', height: '1.5px',
                  background: `linear-gradient(90deg, transparent, ${gradient.from}80)`,
                }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', paddingLeft: '8px' }}>
                  <div style={{
                    width: '7px', height: '7px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 35%, white, ${gradient.from})`,
                    boxShadow: `0 0 8px ${gradient.from}, 0 0 3px ${gradient.from}`,
                    flexShrink: 0,
                  }} />
                  <p style={{
                    color: '#f0f0ff',
                    fontSize: '12px',
                    fontWeight: '800',
                    lineHeight: '1.25',
                    letterSpacing: '-0.01em',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    margin: 0,
                    textShadow: `0 0 20px ${gradient.from}60`,
                  }}>
                    {topic.name}
                  </p>
                </div>
              </div>

              {/* Area de ilustracion */}
              <div style={{
                margin: '7px',
                borderRadius: '10px',
                overflow: 'hidden',
                height: '112px',
                position: 'relative',
                border: `1px solid ${gradient.from}50`,
                boxShadow: `inset 0 0 20px rgba(0,0,0,0.4)`,
              }}>
                {/* Fondo base */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: `linear-gradient(135deg, ${gradient.from}ee 0%, ${gradient.to}ee 100%)`,
                }} />

                {/* Patron de rombos */}
                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.15 }}>
                  <defs>
                    <pattern id={`diamond-${topic.id}`} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
                      <polygon points="8,1 15,8 8,15 1,8" fill="none" stroke="white" strokeWidth="0.8"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill={`url(#diamond-${topic.id})`}/>
                </svg>

                {/* Brillo central */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.18) 0%, transparent 65%)',
                }} />

                {/* Reflejo inferior */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  height: '40%',
                  background: 'linear-gradient(0deg, rgba(0,0,0,0.35) 0%, transparent 100%)',
                }} />

                {/* Esquinas TCG */}
                {[
                  { top: 6, left: 6, rotate: 0 },
                  { top: 6, right: 6, rotate: 90 },
                  { bottom: 6, right: 6, rotate: 180 },
                  { bottom: 6, left: 6, rotate: 270 },
                ].map((c, i) => (
                  <svg key={i} width="14" height="14" viewBox="0 0 14 14"
                    style={{
                      position: 'absolute',
                      top: c.top, left: c.left, right: c.right, bottom: c.bottom,
                      transform: `rotate(${c.rotate}deg)`,
                      filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.5))',
                    }}
                  >
                    <path d="M0 12 L0 0 L12 0" stroke="rgba(255,255,255,0.75)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ))}

                {/* Botones — esquina inferior derecha */}
                <div
                  style={{ position: 'absolute', bottom: 6, right: 6, display: 'flex', gap: '3px', zIndex: 10 }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(topic) }}
                    style={{
                      background: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      borderRadius: '5px',
                      width: '20px', height: '20px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '10px', cursor: 'pointer',
                    }}
                    className="hover:bg-black/80 transition-colors"
                  >✏️</button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(topic.id) }}
                    style={{
                      background: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      borderRadius: '5px',
                      width: '20px', height: '20px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '10px', cursor: 'pointer',
                    }}
                    className="hover:bg-red-500/50 transition-colors"
                  >🗑️</button>
                </div>
              </div>

              {/* Cuerpo con descripcion */}
              <div style={{
                margin: '0 7px',
                padding: '7px 9px',
                background: 'linear-gradient(135deg, #0c0c18, #10101c)',
                borderRadius: '8px',
                border: `1px solid ${gradient.from}18`,
                minHeight: '46px',
                position: 'relative',
                overflow: 'hidden',
              }}>
                {/* Linea decorativa izquierda */}
                <div style={{
                  position: 'absolute',
                  left: 0, top: '20%', bottom: '20%',
                  width: '2px',
                  background: `linear-gradient(180deg, transparent, ${gradient.from}60, transparent)`,
                  borderRadius: '2px',
                }} />
                <p style={{
                  color: topic.description ? '#8080a8' : '#3a3a58',
                  fontSize: '9px',
                  lineHeight: '1.65',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  fontStyle: topic.description ? 'normal' : 'italic',
                  margin: 0,
                  paddingLeft: '6px',
                }}>
                  {topic.description || 'Sin descripcion'}
                </p>
              </div>

              {/* Separador con rombos */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                padding: '5px 10px',
                gap: '4px',
              }}>
                <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${gradient.from}40)` }} />
                <div style={{
                  width: '4px', height: '4px',
                  background: gradient.from,
                  transform: 'rotate(45deg)',
                  boxShadow: `0 0 6px ${gradient.from}`,
                }} />
                <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, ${gradient.from}40, transparent)` }} />
              </div>

              {/* Pie */}
              <div style={{
                padding: '2px 10px 9px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span style={{
                  color: '#35354a',
                  fontSize: '7px',
                  fontFamily: 'Press Start 2P',
                  letterSpacing: '0.08em',
                }}>
                  KEIRO
                </span>
                <span style={{
                  color: gradient.from,
                  fontSize: '9px',
                  fontWeight: '700',
                  letterSpacing: '0.04em',
                  textShadow: `0 0 10px ${gradient.from}80`,
                }}>
                  Ver →
                </span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MapPage() {
  const [topics, setTopics] = useState([])
  const [positions, setPositions] = useState({})
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newTopic, setNewTopic] = useState({ name: '', description: '' })
  const [editingTopic, setEditingTopic] = useState(null)
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await api.get('/topics')
        setTopics(res.data)
        const saved = JSON.parse(localStorage.getItem('topic-positions') || '{}')
        const initial = {}
        res.data.forEach((topic, i) => {
          initial[topic.id] = saved[topic.id] || {
            x: 100 + (i % 3) * 220,
            y: 100 + Math.floor(i / 3) * 220
          }
        })
        setPositions(initial)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTopics()
  }, [])

  const handleDragEnd = (id, newPos) => {
    const updated = { ...positions, [id]: newPos }
    setPositions(updated)
    localStorage.setItem('topic-positions', JSON.stringify(updated))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este tema?')) return
    try {
      await api.delete(`/topics/${id}`)
      setTopics(topics.filter(t => t.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (topic) => {
    setEditingTopic(topic)
    setNewTopic({ name: topic.name, description: topic.description })
    setShowForm(true)
  }

  const handleCreateTopic = async () => {
    if (!newTopic.name.trim()) return
    try {
      const res = await api.post('/topics', newTopic)
      const newPos = { x: 100 + (topics.length % 3) * 220, y: 100 + Math.floor(topics.length / 3) * 220 }
      setTopics([...topics, res.data])
      setPositions(prev => {
        const updated = { ...prev, [res.data.id]: newPos }
        localStorage.setItem('topic-positions', JSON.stringify(updated))
        return updated
      })
      setNewTopic({ name: '', description: '' })
      setShowForm(false)
    } catch (err) {
      console.error(err)
    }
  }

  const handleUpdateTopic = async () => {
    try {
      const res = await api.put(`/topics/${editingTopic.id}`, newTopic)
      setTopics(topics.map(t => t.id === editingTopic.id ? res.data : t))
      setEditingTopic(null)
      setNewTopic({ name: '', description: '' })
      setShowForm(false)
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <p className="text-[#6C63FF]" style={{ fontFamily: 'Press Start 2P' }}>Cargando...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex flex-col">
      <nav className="border-b border-[#6C63FF]/20 px-6 py-4 flex items-center justify-between z-10">
        <h1 className="text-[#6C63FF] text-xl" style={{ fontFamily: 'Press Start 2P' }}>KEIRO</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => { setEditingTopic(null); setNewTopic({ name: '', description: '' }); setShowForm(true) }}
            className="text-sm bg-[#6C63FF] hover:bg-[#5B54E8] text-white px-4 py-2 rounded-lg font-bold transition-colors"
          >
            + Nuevo tema
          </button>
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="text-sm text-gray-400 hover:text-[#FF6B6B] transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </nav>

      <div className="flex-1 relative overflow-hidden"
  style={{ background: '#0D0D0D', position: 'relative' }}
>
  {/* Grid isometrico SVG */}
  <svg
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      opacity: 0.18,
    }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="iso-grid" x="0" y="0" width="60" height="34.64" patternUnits="userSpaceOnUse">
        {/* Lineas diagonales hacia la derecha */}
        <line x1="0" y1="17.32" x2="30" y2="0" stroke="#6C63FF" strokeWidth="0.5"/>
        <line x1="30" y1="0" x2="60" y2="17.32" stroke="#6C63FF" strokeWidth="0.5"/>
        {/* Lineas diagonales hacia la izquierda */}
        <line x1="0" y1="17.32" x2="30" y2="34.64" stroke="#6C63FF" strokeWidth="0.5"/>
        <line x1="30" y1="34.64" x2="60" y2="17.32" stroke="#6C63FF" strokeWidth="0.5"/>
      </pattern>
      {/* Gradiente radial para desvanecer los bordes */}
      <radialGradient id="fade" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="white" stopOpacity="1"/>
        <stop offset="100%" stopColor="white" stopOpacity="0"/>
      </radialGradient>
      <mask id="fade-mask">
        <rect width="100%" height="100%" fill="url(#fade)"/>
      </mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#iso-grid)" mask="url(#fade-mask)"/>
  </svg>
        {topics.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-600 text-lg mb-2">Tu mapa está vacío</p>
              <p className="text-gray-700 text-sm">Crea tu primer tema para empezar ⚔️</p>
            </div>
          </div>
        )}
        {topics.map(topic => (
          positions[topic.id] && (
            <TopicCard
              key={topic.id}
              topic={topic}
              position={positions[topic.id]}
              onDragEnd={handleDragEnd}
              onClick={(id) => navigate(`/topics/${id}`)}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          )
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] rounded-xl p-6 w-full max-w-md border border-[#6C63FF]/30">
            <h2 className="text-white font-bold text-lg mb-4">
              {editingTopic ? 'Editar tema' : 'Nuevo tema'}
            </h2>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Nombre del tema"
                value={newTopic.name}
                onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-gray-700 rounded px-4 py-2 text-white focus:outline-none focus:border-[#6C63FF]"
              />
              <input
                type="text"
                placeholder="Descripción (opcional)"
                value={newTopic.description}
                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-gray-700 rounded px-4 py-2 text-white focus:outline-none focus:border-[#6C63FF]"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => { setShowForm(false); setEditingTopic(null); setNewTopic({ name: '', description: '' }) }}
                  className="flex-1 border border-gray-700 text-gray-400 py-2 rounded-lg hover:border-gray-500 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={editingTopic ? handleUpdateTopic : handleCreateTopic}
                  className="flex-1 bg-[#6C63FF] hover:bg-[#5B54E8] text-white font-bold py-2 rounded-lg transition-colors"
                >
                  {editingTopic ? 'Guardar' : 'Crear'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}