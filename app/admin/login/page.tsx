
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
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
    <main className="wrap" style={{ maxWidth: 450, paddingTop: 100 }}>
      <a className="logo" href="/">
        THE UNKNOWN
      </a>

      <p className="kicker" style={{ marginTop: 45 }}>
        PRIVATE ACCESS / ADMIN ONLY
      </p>

      <h1 style={{ fontFamily: 'Anton', fontSize: 58, margin: '12px 0 35px' }}>
        CONTROL ROOM.
      </h1>

      {searchParams.get('error') === 'not-admin' && (
        <p style={{ color: '#ff6666' }}>
          Access denied. Admin permission required.
        </p>
      )}

      <form onSubmit={handleLogin}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@email.com"
          required
          autoComplete="username"
          style={{ width: '100%', padding: 14, marginTop: 8 }}
        />

        <label style={{ display: 'block', marginTop: 22 }}>
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          required
          autoComplete="current-password"
          style={{ width: '100%', padding: 14, marginTop: 8 }}
        />

        {error && (
          <p style={{ color: '#ff6666', marginTop: 15 }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: 16, marginTop: 28 }}
        >
          {loading ? 'CONNECTING...' : 'LOGIN →'}
        </button>
      </form>

      <p style={{ marginTop: 35, fontSize: 11, color: '#888' }}>
        UNAUTHORIZED ACCESS IS PROHIBITED.
      </p>
    </main>
  )
}

export default function AdminLogin() {
  return (
    <Suspense fallback={<main className="wrap">Loading...</main>}>
      <LoginForm />
    </Suspense>
  )
}
