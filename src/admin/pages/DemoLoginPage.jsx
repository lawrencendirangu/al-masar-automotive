import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../data/useAuth.js'
import '../Admin.css'

function DemoLoginPage() {
  const { error: authError, loading, session, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')

  if (loading) {
    return (
      <main className="admin-login">
        <p>Opening your workspace…</p>
      </main>
    )
  }
  if (session) return <Navigate replace to="/admin" />

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormError('')
    const result = signIn(email.trim(), password)
    if (!result.ok) setFormError(result.error)
  }

  return (
    <main className="admin-login">
      <section aria-labelledby="login-heading" className="admin-login__panel">
        <Link className="admin-brand admin-login__brand" to="/">
          <span className="admin-brand__name">AL MASAR</span>
          <span className="admin-brand__descriptor">AUTOMOTIVE</span>
        </Link>
        <h1 id="login-heading">Owner / admin sign in</h1>
        <p className="admin-login__copy">
          Sign in to manage vehicle sales, rental requests and dealer records.
        </p>

        <div className="admin-login__notice" role="note">
          <strong>Local access only</strong>
          <span>
            Changes are saved in this browser. Sign-in is not protected by a
            server and should not be used for sensitive information.
          </span>
        </div>

        <form className="admin-login__form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="owner-email">Email</label>
            <input
              autoComplete="username"
              className="admin-input"
              id="owner-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="owner-password">Password</label>
            <input
              autoComplete="current-password"
              className="admin-input"
              id="owner-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          {(formError || authError) && (
            <p className="admin-form-error" role="alert">
              {formError || authError}
            </p>
          )}
          <button className="admin-button" type="submit">
            Sign in
          </button>
        </form>

        <Link className="admin-text-link" to="/">
          Return to public website
        </Link>
      </section>
    </main>
  )
}

export default DemoLoginPage
