import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/register', { username, email, password })
      navigate('/login')
    } catch (err) {
      setError('Error al registrarse, intenta con otro email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="bg-[#1A1A1A] p-8 rounded-lg w-full max-w-md border border-[#6C63FF]/30">
        <h1 className="text-3xl font-bold text-[#6C63FF] text-center mb-2">KEIRO</h1>
        <p className="text-gray-500 text-center text-sm mb-8">comienza tu camino</p>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-gray-400 text-sm mb-1 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-gray-700 rounded px-4 py-2 text-white focus:outline-none focus:border-[#6C63FF]"
              placeholder="tu_username"
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm mb-1 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-gray-700 rounded px-4 py-2 text-white focus:outline-none focus:border-[#6C63FF]"
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm mb-1 block">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-gray-700 rounded px-4 py-2 text-white focus:outline-none focus:border-[#6C63FF]"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-[#FF6B6B] text-sm">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#6C63FF] hover:bg-[#5B54E8] text-white font-bold py-2 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>

          <p className="text-gray-500 text-sm text-center">
            ¿Ya tienes cuenta?{' '}
            <span
              onClick={() => navigate('/login')}
              className="text-[#6C63FF] cursor-pointer hover:underline"
            >
              Inicia sesión
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}