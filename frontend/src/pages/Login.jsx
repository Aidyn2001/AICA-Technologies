import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()

    setLoading(true)

    setTimeout(() => {
      setLoading(false)
      navigate('/app')
    }, 700)
  }

  return (
    <div className="login-page">

      <div className="login-background">
        <div className="glow glow-one"></div>
        <div className="glow glow-two"></div>
        <div className="grid-overlay"></div>
      </div>

      <div className="login-content">

        {/* AICA PREMIUM WORDMARK */}
        <div className="login-brand">
          <div className="aica-wordmark">
            <div className="aica-name">AICA</div>
            <div className="aica-subtitle">TECHNOLOGIES</div>
          </div>
        </div>

        {/* LOGIN CARD */}
        <div className="login-card">

          <div className="login-header">
            <h1>Welcome back</h1>
            <p>Sign in to your AICA account</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="form-group">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="login-options">
              <button
                type="button"
                className="forgot-password"
                onClick={() => alert('Password reset coming soon.')}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

          </form>

          <div className="developer-access">
            <button
              type="button"
              className="developer-button"
              onClick={() => navigate('/app')}
            >
              Developer Access
            </button>
          </div>

          <div className="signup-prompt">
            <span>Don't have an account?</span>

            <button
              type="button"
              className="signup-button"
              onClick={() => navigate('/signup')}
            >
              Create account
            </button>
          </div>

        </div>

        {/* FOOTER */}
        <div className="login-footer">
          © 2026 AICA Technologies
        </div>

      </div>
    </div>
  )
}

export default Login
