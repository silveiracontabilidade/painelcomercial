import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../components/AuthProvider.jsx'
import logo from '../../assets/logo.png'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, error } = useAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setFeedback('')
    try {
      await login({ username: form.username, password: form.password })
      const from = location.state?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    } catch (err) {
      setFeedback('Usuário ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img className="auth-logo" src={logo} alt="Silveira Contabilidade" />
        </div>
        <div className="auth-title">PAINEL COMERCIAL</div>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Usuário
            <input name="username" value={form.username} onChange={handleChange} placeholder="Usuário" required />
          </label>
          <label>
            Senha
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Senha" required />
          </label>
          {feedback && <div className="alert">{feedback}</div>}
          {error && <div className="alert">{error}</div>}
          <button type="submit" className="primary-button auth-submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
