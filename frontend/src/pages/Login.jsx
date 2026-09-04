import { useState } from 'react'
import { useNavigate } from 'react-router-dom'


function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://127.0.0.1:5050/login',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            email,
            password,
          }),
        }
      )


      const data = await response.json()


      if (!response.ok) {
        throw new Error(
          data.error ||
          'Unable to sign in.'
        )
      }


      // Store the authenticated user
      // so the frontend knows who is logged in.
      localStorage.setItem(
        'aica_user',
        JSON.stringify(data.user)
      )


      // Login successful
      navigate('/app')

    } catch (error) {

      console.error(
        'AICA login error:',
        error
      )

      setError(
        error.message ||
        'Unable to connect to AICA.'
      )

    } finally {

      setLoading(false)

    }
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

            <div className="aica-name">
              AICA
            </div>

            <div className="aica-subtitle">
              TECHNOLOGIES
            </div>

          </div>

        </div>


        {/* LOGIN CARD */}

        <div className="login-card">

          <div className="login-header">

            <h1>
              Welcome back
            </h1>

            <p>
              Sign in to your AICA account
            </p>

          </div>


          <form onSubmit={handleLogin}>

            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
              />

            </div>


            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-field">

                <input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                 {showPassword ? (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      d="M3 3l18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M10.6 10.6a2 2 0 0 0 2.8 2.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M9.9 4.3A10.8 10.8 0 0 1 12 4c5.2 0 8.8 4 10 8-0.5 1.6-1.3 2.8-2.3 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M6.1 6.1C3.9 7.5 2.6 9.8 2 12c1.2 4 4.8 8 10 8 1.6 0 3-.4 4.3-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
) : (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="2.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </svg>
)}
                </button>

              </div>

            </div>


            <div className="login-options">

              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  alert(
                    'Password reset coming soon.'
                  )
                }
              >
                Forgot password?
              </button>

            </div>


            {/* LOGIN ERROR */}

            {error && (

              <div className="login-error">
                {error}
              </div>

            )}


            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? 'Signing in...'
                : 'Sign in'
              }
            </button>

          </form>


          <div className="developer-access">

            <button
              type="button"
              className="developer-button"
              onClick={() => {
                localStorage.setItem(
                  'aica_user',
                  JSON.stringify({
                    id: 1,
                    email: 'developer@aica.local',
                    business_id: 1,
                    role: 'developer',
                  })
                )

                navigate('/app')
              }}
            >
              Developer Access
            </button>

          </div>


          <div className="signup-prompt">

            <span>
              Don't have an account?
            </span>

            <button
              type="button"
              className="signup-button"
              onClick={() =>
                navigate('/signup')
              }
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
