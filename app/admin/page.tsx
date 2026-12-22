
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LogoutButton from './logout-button'

export default function AdminPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [productsCount, setProductsCount] = useState(0)
  const [ordersCount, setOrdersCount] = useState(0)

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        router.replace('/admin/login')
        return
      }

      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (adminError || !admin) {
        setAuthorized(false)
        setLoading(false)
        return
      }

      setAuthorized(true)

      const { count: products } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

      const { count: orders } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })

      setProductsCount(products ?? 0)
      setOrdersCount(orders ?? 0)
      setLoading(false)
    }

    checkAdmin()
  }, [router])

  if (loading) {
    return (
      <main className="wrap admin-shell">
        <h1>CONTROL ROOM.</h1>
        <p>Checking admin access...</p>
      </main>
    )
  }

  if (!authorized) {
    return (
      <main className="wrap admin-shell">
        <h1>ACCESS DENIED.</h1>
        <p>Your account is not authorized to access this dashboard.</p>
        <button onClick={() => router.replace('/admin/login')}>
          BACK TO LOGIN
        </button>
      </main>
    )
  }

  return (
    <main className="wrap admin-shell">
      <header className="nav">
        <Link className="logo" href="/">
          THE UNKNOWN / ADMIN
        </Link>

        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 11, letterSpacing: 1 }}>
            VIEW STORE
          </Link>
          <LogoutButton />
        </div>
      </header>

      <p className="kicker" style={{ marginTop: 45 }}>
        Private workspace / Administrator
      </p>

      <h1 style={{ fontFamily: 'Anton', fontSize: 64, margin: '12px 0' }}>
        CONTROL ROOM.
      </h1>

      <p>Welcome to THE UNKNOWN administration panel.</p>

      <div className="admin-grid">
        <div className="stat">
          <small>ORDERS</small>
          <strong>{ordersCount}</strong>
        </div>

        <div className="stat">
          <small>PRODUCTS</small>
          <strong>{productsCount}</strong>
        </div>

        <div className="stat">
          <small>REVENUE (TND)</small>
          <strong>—</strong>
        </div>
      </div>

      <h2 style={{ fontFamily: 'Anton', fontSize: 30, marginTop: 40 }}>
        MANAGEMENT
      </h2>

      <div
        className="products"
        style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
      >
        <Link href="/admin/products" className="stat">
          <small>MODULE 01</small>
          <strong style={{ fontSize: 23 }}>PRODUCTS & STOCK →</strong>
          <p>Manage products, prices, images and variants.</p>
        </Link>

        <Link href="/admin/orders" className="stat">
          <small>MODULE 02</small>
          <strong style={{ fontSize: 23 }}>ORDERS →</strong>
          <p>View and manage customer orders.</p>
        </Link>
      </div>
    </main>
  )
}
