import { useState } from 'react'

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Ошибка входа')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user',  JSON.stringify(data.user))
      onLogin(data.user)

    } catch (e) {
      setError('Не удалось подключиться к серверу')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: '#f7f8fa',
    }}>
      <form onSubmit={handleSubmit} style={{
        background: '#fff', padding: 32, borderRadius: 12,
        width: 340, boxShadow: '0 4px 24px rgba(0,0,0,.08)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 36 }}>🐾</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#0F6E56', marginTop: 6 }}>
            Приют для животных
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>Логин</label>
          <input
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Введите логин"
            style={{ width: '100%', padding: '9px 12px', boxSizing: 'border-box', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 14 }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>Пароль</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Введите пароль"
            style={{ width: '100%', padding: '9px 12px', boxSizing: 'border-box', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 14 }}
          />
        </div>

        {error && (
          <div style={{ background: '#FCEBEB', color: '#A32D2D', borderRadius: 6, padding: '8px 12px', fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} style={{
          width: '100%', padding: 10,
          background: loading ? '#aaa' : '#1D9E75',
          color: '#fff', border: 'none', borderRadius: 6,
          fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
        }}>
          {loading ? 'Вход...' : 'Войти'}
        </button>
      </form>
    </div>
  )
}