import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'


function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle
          cx="12"
          cy="12"
          r="3"
          stroke="currentColor"
          strokeWidth="1.7"
        />
      </svg>
    )
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M3 3L21 21"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M10.58 10.59C10.21 10.96 10 11.47 10 12C10 13.1 10.9 14 12 14C12.53 14 13.04 13.79 13.41 13.42"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M9.88 5.08C10.56 4.9 11.27 4.8 12 4.8C18.5 4.8 22 12 22 12C22 12 20.72 14.55 18.35 16.45"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M6.28 6.28C3.52 8.33 2 12 2 12C2 12 5.5 19.2 12 19.2C13.69 19.2 15.22 18.74 16.56 18.03"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}


function Signup() {
  const navigate = useNavigate()

  const [businessName, setBusinessName] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)


  async function handleSubmit(event) {
    event.preventDefault()

    setError('')

    if (
      !businessName.trim() ||
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('Please complete all fields.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://127.0.0.1:5050/signup',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
  business_name: businessName.trim(),
  name: name.trim(),
  email: email.trim(),
  password,
 confirm_password: confirmPassword,
}),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          'Unable to create your account.'
        )
      }

      localStorage.setItem(
        'aica_user',
        JSON.stringify(data.user)
      )

      localStorage.setItem(
        'aica_business',
        JSON.stringify(data.business)
      )

      localStorage.setItem(
        'aica_subscription',
        JSON.stringify(data.subscription)
      )

      navigate('/onboarding')

    } catch (err) {
      setError(
        err.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="auth-page signup-page">

      <div className="auth-background">
        <div className="auth-glow auth-glow-one"></div>
        <div className="auth-glow auth-glow-two"></div>
        <div className="auth-grid"></div>
      </div>


      <div className="signup-layout">

        {/* LEFT — SIGNUP FORM */}

        <section className="signup-form-panel">

          <div className="signup-form-inner">

            <div className="auth-brand signup-brand">
              <div className="auth-brand-name">
                AICA
              </div>

              <div className="auth-brand-subtitle">
                TECHNOLOGIES
              </div>
            </div>


            <div className="signup-heading-block">

              <div className="signup-eyebrow">
                START YOUR FREE TRIAL
              </div>

              <h1>
                Build your business
                <br />
                <span>with AICA.</span>
              </h1>

              <p>
                Create your account and get your AI
                salesperson ready to work for you.
              </p>

            </div>


            <div className="signup-trial-card">

              <div className="signup-trial-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 3V6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 18V21"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3 12H6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M18 12H21"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </div>

              <div>
                <strong>7-day free trial</strong>

                <span>
                  No credit card required
                </span>
              </div>

            </div>


            <form
              className="auth-form signup-form"
              onSubmit={handleSubmit}
            >

              <div className="form-group">

                <label htmlFor="businessName">
                  Business name
                </label>

                <input
                  id="businessName"
                  type="text"
                  placeholder="Your business name"
                  value={businessName}
                  onChange={(event) =>
                    setBusinessName(event.target.value)
                  }
                  autoComplete="organization"
                />

              </div>


              <div className="form-group">

                <label htmlFor="name">
                  Your name
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  autoComplete="name"
                />

              </div>


              <div className="form-group">

                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@yourbusiness.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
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
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    <EyeIcon
                      visible={showPassword}
                    />
                  </button>

                </div>

              </div>


              <div className="form-group">

                <label htmlFor="confirmPassword">
                  Confirm password
                </label>

                <div className="password-field">

                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    <EyeIcon
                      visible={showConfirmPassword}
                    />
                  </button>

                </div>

              </div>


              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}


              <button
                type="submit"
                className="auth-submit signup-submit"
                disabled={loading}
              >

                <span>
                  {loading
                    ? 'Creating your account...'
                    : 'Create your AICA account'}
                </span>

                {!loading && (
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 12H19"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M13 6L19 12L13 18"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

              </button>

            </form>


            <div className="auth-footer signup-footer">

              <span>
                Already have an account?
              </span>

              <Link to="/login">
                Sign in
              </Link>

            </div>


            <div className="signup-legal">
              By creating an account, you agree to
              AICA's terms and privacy policy.
            </div>

          </div>

        </section>


        {/* RIGHT — AICA VISUAL */}

        <section className="signup-visual">

          <div className="signup-visual-content">

            <div className="signup-visual-label">
              AICA AI SALES ENGINE
            </div>


            <h2>
              Your business.
              <br />
              <span>Your AI salesperson.</span>
            </h2>


            <p className="signup-visual-description">
              Let AICA handle customer conversations,
              product questions and sales while you
              focus on growing your business.
            </p>


            <div className="signup-chat-window">

              <div className="signup-chat-header">

                <div className="signup-chat-brand">

                  <div className="signup-chat-avatar">
                    A
                  </div>

                  <div>
                    <strong>AICA</strong>
                    <span>AI Salesperson · via WhatsApp</span>
                  </div>

                </div>

                <div className="signup-chat-status">
                  <span></span>
                  Online
                </div>

              </div>


              <div className="signup-chat-body">

                <div className="chat-message customer-message">
                  <span className="chat-message-label">
                    CUSTOMER
                  </span>

                  Hi, do you have the Nike Air Max
                  in size 10?
                </div>


                <div className="chat-message aica-message">
                  <span className="chat-message-label">
                    AICA
                  </span>

                  Yes — we have 3 available.
                  They're R2,499. Would you like
                  me to reserve a pair for you?
                </div>


                <div className="chat-message customer-message short-message">
                  <span className="chat-message-label">
                    CUSTOMER
                  </span>

                  Yes, please.
                </div>


                <div className="chat-message aica-message final-message">
                  <span className="chat-message-label">
                    AICA
                  </span>

                  Done. I've got you covered.
                </div>

              </div>

            </div>


            <div className="signup-feature-row">

              <div className="signup-feature">

                <div className="signup-feature-number">
                  01
                </div>

                <div>
                  <strong>
                    Understand
                  </strong>

                  <span>
                    Customer conversations
                  </span>
                </div>

              </div>


              <div className="signup-feature">

                <div className="signup-feature-number">
                  02
                </div>

                <div>
                  <strong>
                    Sell
                  </strong>

                  <span>
                    Products and services
                  </span>
                </div>

              </div>


              <div className="signup-feature">

                <div className="signup-feature-number">
                  03
                </div>

                <div>
                  <strong>
                    Grow
                  </strong>

                  <span>
                    Your business
                  </span>
                </div>

              </div>

            </div>

          </div>


          <div className="signup-orb signup-orb-one"></div>
          <div className="signup-orb signup-orb-two"></div>
          <div className="signup-orb signup-orb-three"></div>

        </section>

      </div>

    </div>
  )
}


export default Signup