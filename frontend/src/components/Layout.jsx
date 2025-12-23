import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthProvider.jsx'
import logo from '../assets/logo.png'
import { api } from '../api/axios'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/cadastros', label: 'Cadastros' },
  { to: '/diagnosticos', label: 'Diagnósticos' },
]

function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ password: '', confirm: '' })
  const [passwordFeedback, setPasswordFeedback] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const menuRef = useRef(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const openPasswordModal = () => {
    setPasswordFeedback('')
    setPasswordForm({ password: '', confirm: '' })
    setPasswordOpen(true)
    setMenuOpen(false)
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    if (!passwordForm.password) {
      setPasswordFeedback('Informe a nova senha.')
      return
    }
    if (passwordForm.password !== passwordForm.confirm) {
      setPasswordFeedback('As senhas não conferem.')
      return
    }
    if (!user?.id) {
      setPasswordFeedback('Usuário não identificado.')
      return
    }
    setPasswordSaving(true)
    setPasswordFeedback('')
    try {
      await api.put(`/usuarios/${user.id}/`, { password: passwordForm.password })
      setPasswordOpen(false)
    } catch (error) {
      setPasswordFeedback('Não foi possível alterar a senha.')
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img className="brand-logo" src={logo} alt="Silveira Contabilidade" />
          <div>
            <div className="brand-title">Painel Comercial</div>
          </div>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-menu" ref={menuRef}>
          <button className="ghost-button icon-button user-trigger" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Abrir menu do usuário">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2c-3.33 0-8 1.67-8 5v2h16v-2c0-3.33-4.67-5-8-5Z"
              />
            </svg>
          </button>
          {menuOpen && (
            <div className="user-dropdown">
              <div className="user-dropdown-name">{user?.nome || user?.user_name}</div>
              <button className="user-dropdown-item" type="button" onClick={openPasswordModal}>
                Alterar senha
              </button>
              <button className="user-dropdown-item" type="button" onClick={handleLogout}>
                Sair
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
      {passwordOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <h3>Alterar senha</h3>
              <button className="ghost-button icon-button" type="button" onClick={() => setPasswordOpen(false)} aria-label="Fechar">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M18.3 5.71 12 12l6.3 6.29-1.41 1.41L12 13.41l-6.29 6.29-1.41-1.41L10.59 12 4.3 5.71 5.71 4.3 12 10.59l6.29-6.3 1.41 1.42Z" />
                </svg>
              </button>
            </div>
            <form className="form-grid" onSubmit={handlePasswordSubmit}>
              <label>
                Nova senha
                <input type="password" value={passwordForm.password} onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })} required />
              </label>
              <label>
                Confirmar senha
                <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} required />
              </label>
              {passwordFeedback && <div className="alert">{passwordFeedback}</div>}
              <div className="modal-actions">
                <button className="ghost-button" type="button" onClick={() => setPasswordOpen(false)}>
                  Cancelar
                </button>
                <button className="primary-button" type="submit" disabled={passwordSaving}>
                  {passwordSaving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Layout
