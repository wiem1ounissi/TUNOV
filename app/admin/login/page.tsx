
'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError('Email ou mot de passe incorrect.')
      setLoading(false)
      return
    }

    router.replace('/admin')
    router.refresh()
  }

  return (
    <main className="login-page">
      <div className="login-top">
        <a href="/" className="login-logo">TUNOVA<span>.</span></a>
        <span className="login-admin-label">ADMINISTRATION / 001</span>
      </div>

      <section className="login-card">
        <p className="login-kicker">PRIVATE ACCESS / ADMIN ONLY</p>

        <h1>CONTROL<br /><span>ROOM.</span></h1>

        <p className="login-description">
          Authorized personnel only. Enter your credentials to access
          the TUNOVA administration panel.
        </p>

        {searchParams.get('error') === 'not-admin' && (
          <p className="login-error">
            Access denied. Admin permission required.
          </p>
        )}

        <form onSubmit={handleLogin}>
          <label htmlFor="admin-email">EMAIL ADDRESS</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@email.com"
            required
            autoComplete="username"
          />

          <label htmlFor="admin-password">PASSWORD</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
            autoComplete="current-password"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'CONNECTING...' : 'ACCESS CONTROL ROOM ↗'}
          </button>
        </form>

        <p className="login-warning">
          UNAUTHORIZED ACCESS IS PROHIBITED.
        </p>
      </section>

      <footer className="login-footer">
        <span>TUNOVA © 2026</span>
        <span>BUILT FOR THE UNKNOWN.</span>
      </footer>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          background: #080707;
          color: #F3ECE2;
          padding: 30px 7%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          font-family: 'DM Sans', sans-serif;
        }

        .login-top, .login-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .login-logo {
          color: #F3ECE2;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: 5px;
          text-decoration: none;
        }

        .login-logo span {
          color: #861429;
        }

        .login-admin-label, .login-footer {
          color: #817873;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .login-card {
          width: 100%;
          max-width: 460px;
          margin: 65px auto;
          padding: 48px 42px;
          background: linear-gradient(145deg, #171112, #0D0A0B);
          border: 1px solid #3A2025;
          box-shadow: 0 25px 90px #00000080;
        }

        .login-kicker {
          color: #A52A40;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 22px;
        }

        h1 {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(58px, 10vw, 82px);
          line-height: .83;
          font-weight: 600;
          letter-spacing: -2px;
          margin: 0 0 25px;
        }

        h1 span {
          color: #861429;
        }

        .login-description {
          color: #A49A94;
          font-size: 12px;
          line-height: 1.8;
          margin-bottom: 35px;
        }

        form {
          display: flex;
          flex-direction: column;
        }

        label {
          color: #D6C9BE;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
          margin: 20px 0 9px;
        }

        input {
          width: 100%;
          padding: 15px;
          background: #090707;
          border: 1px solid #39272A;
          color: #F3ECE2;
          outline: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          transition: border .3s;
        }

        input:focus {
          border-color: #861429;
        }

        input::placeholder {
          color: #655B58;
        }

        button {
          width: 100%;
          margin-top: 30px;
          padding: 17px;
          background: #650D1B;
          color: #F3ECE2;
          border: 1px solid #861429;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
          transition: all .3s ease;
        }

        button:hover:not(:disabled) {
          background: #861429;
          transform: translateY(-2px);
        }

        button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .login-error {
          color: #FF687A;
          font-size: 11px;
          margin-top: 15px;
        }

        .login-warning {
          color: #746A66;
          font-size: 9px;
          letter-spacing: 1.5px;
          text-align: center;
          margin-top: 32px;
        }

        @media (max-width: 600px) {
          .login-page {
            padding: 22px 18px;
          }

          .login-admin-label {
            font-size: 8px;
          }

          .login-card {
            padding: 35px 24px;
          }

          .login-footer {
            font-size: 8px;
            gap: 12px;
          }
        }
      `}</style>
    </main>
  )
}

export default function AdminLogin() {
  return (
    <Suspense fallback={<main style={{ background: '#080707', color: '#F3ECE2', minHeight: '100vh', padding: 40 }}>Loading...</main>}>
      <LoginForm />
    </Suspense>
  )
}
