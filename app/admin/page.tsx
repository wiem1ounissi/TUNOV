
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
      <main className="admin-page">
        <div className="loading-box">
          <h1>TUNOVA</h1>
          <p>VERIFYING ADMIN ACCESS...</p>
        </div>
        <style jsx>{`
          .admin-page {
            min-height: 100vh;
            background: #080808;
            color: #f3ece2;
            display: grid;
            place-items: center;
          }
          .loading-box { text-align: center; }
          h1 { letter-spacing: 9px; font-size: 38px; }
          p { color: #c6b7a2; font-size: 9px; letter-spacing: 4px; }
        `}</style>
      </main>
    )
  }

  if (!authorized) {
    return (
      <main className="admin-page">
        <div className="denied">
          <span>PRIVATE AREA / 403</span>
          <h1>ACCESS DENIED.</h1>
          <p>Your account is not authorized to access this dashboard.</p>
          <button onClick={() => router.replace('/admin/login')}>
            BACK TO LOGIN →
          </button>
        </div>
        <style jsx>{`
          .admin-page {
            min-height: 100vh;
            background: #080808;
            color: #f3ece2;
            display: grid;
            place-items: center;
            padding: 25px;
          }
          .denied { text-align: center; }
          span { color: #c6b7a2; font-size: 10px; letter-spacing: 4px; }
          h1 { font-size: clamp(40px, 8vw, 75px); margin: 20px 0; }
          p { color: #aaa39a; font-size: 12px; }
          button {
            margin-top: 25px;
            padding: 16px 25px;
            background: #531b24;
            border: 0;
            color: #f3ece2;
            letter-spacing: 2px;
            cursor: pointer;
          }
        `}</style>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <style jsx>{`
        .admin-page {
          min-height: 100vh;
          padding: 28px 6% 80px;
          background: #080808;
          color: #f3ece2;
        }

        * { box-sizing: border-box; }

        .admin-nav {
          max-width: 1250px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding-bottom: 25px;
          border-bottom: 1px solid rgba(243,236,226,.15);
        }

        .logo {
          color: #f3ece2;
          text-decoration: none;
          font-size: 22px;
          font-weight: 900;
          letter-spacing: 6px;
        }

        .nav-right {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .view-store {
          color: #c6b7a2;
          text-decoration: none;
          font-size: 9px;
          letter-spacing: 2px;
          transition: .3s;
        }

        .view-store:hover { color: white; }

        .dashboard {
          max-width: 1250px;
          margin: auto;
        }

        .kicker {
          color: #a88b75;
          font-size: 10px;
          letter-spacing: 5px;
          margin-top: 65px;
        }

        .main-title {
          font-size: clamp(48px, 8vw, 90px);
          line-height: .95;
          font-weight: 900;
          letter-spacing: -3px;
          margin: 18px 0;
        }

        .main-title span { color: #6a2931; }

        .welcome {
          color: #aaa39a;
          font-size: 12px;
          letter-spacing: 1px;
          margin-bottom: 55px;
        }

        .section-label {
          display: flex;
          align-items: center;
          gap: 15px;
          color: #c6b7a2;
          font-size: 9px;
          letter-spacing: 4px;
          margin-bottom: 18px;
        }

        .section-label::after {
          content: "";
          height: 1px;
          flex: 1;
          background: rgba(243,236,226,.15);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .stat-card {
          padding: 30px;
          min-height: 160px;
          background: #141111;
          border: 1px solid rgba(198,183,162,.17);
          transition: .35s;
        }

        .stat-card:hover {
          border-color: #6a2931;
          transform: translateY(-5px);
          background: #191313;
        }

        .stat-card small {
          display: block;
          color: #c6b7a2;
          font-size: 9px;
          letter-spacing: 3px;
        }

        .stat-card strong {
          display: block;
          font-size: 48px;
          font-weight: 900;
          margin-top: 22px;
        }

        .management { margin-top: 65px; }

        .modules-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
        }

        .module {
          display: block;
          position: relative;
          padding: 35px;
          min-height: 215px;
          text-decoration: none;
          color: #f3ece2;
          background: #141111;
          border: 1px solid rgba(198,183,162,.17);
          transition: .4s;
          overflow: hidden;
        }

        .module:hover {
          background: #1c1214;
          border-color: #6a2931;
          transform: translateY(-5px);
        }

        .module-number {
          color: #a88b75;
          font-size: 9px;
          letter-spacing: 4px;
        }

        .module h2 {
          font-size: clamp(23px, 3vw, 34px);
          margin: 28px 0 12px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .module p {
          color: #aaa39a;
          font-size: 11px;
          line-height: 1.8;
        }

        .module-arrow {
          position: absolute;
          right: 30px;
          bottom: 28px;
          color: #a88b75;
          font-size: 25px;
          transition: .3s;
        }

        .module:hover .module-arrow {
          color: white;
          transform: translate(5px, -5px);
        }

        .admin-footer {
          max-width: 1250px;
          margin: 85px auto 0;
          padding-top: 25px;
          border-top: 1px solid rgba(243,236,226,.13);
          text-align: center;
          color: #81766d;
          font-size: 9px;
          letter-spacing: 4px;
        }

        @media(max-width: 700px) {
          .admin-page { padding: 20px 5% 60px; }
          .logo { font-size: 17px; letter-spacing: 3px; }
          .nav-right { gap: 12px; }
          .view-store { font-size: 8px; }
          .stats-grid { grid-template-columns: 1fr; }
          .modules-grid { grid-template-columns: 1fr; }
          .stat-card { min-height: 130px; }
          .stat-card strong { font-size: 38px; }
          .module { min-height: 190px; padding: 25px; }
        }
      `}</style>

      <header className="admin-nav">
        <Link className="logo" href="/">
          TUNOVA<span style={{ color: '#6a2931' }}>.</span>
        </Link>

        <div className="nav-right">
          <Link href="/" className="view-store">
            VIEW STORE ↗
          </Link>
          <LogoutButton />
        </div>
      </header>

      <div className="dashboard">
        <p className="kicker">PRIVATE WORKSPACE / ADMINISTRATOR</p>

        <h1 className="main-title">
          CONTROL <span>ROOM.</span>
        </h1>

        <p className="welcome">
          Welcome to TUNOVA administration panel.
        </p>

        <div className="section-label">OVERVIEW / 01</div>

        <div className="stats-grid">
          <div className="stat-card">
            <small>TOTAL ORDERS</small>
            <strong>{ordersCount.toString().padStart(2, '0')}</strong>
          </div>

          <div className="stat-card">
            <small>PRODUCTS</small>
            <strong>{productsCount.toString().padStart(2, '0')}</strong>
          </div>

          <div className="stat-card">
            <small>REVENUE / TND</small>
            <strong>—</strong>
          </div>
        </div>

        <section className="management">
          <div className="section-label">MANAGEMENT / 02</div>

          <div className="modules-grid">
            <Link href="/admin/products" className="module">
              <span className="module-number">MODULE 01 / INVENTORY</span>
              <h2>PRODUCTS & STOCK</h2>
              <p>Manage products, prices, images and variants.</p>
              <span className="module-arrow">↗</span>
            </Link>

            <Link href="/admin/orders" className="module">
              <span className="module-number">MODULE 02 / SALES</span>
              <h2>ORDERS</h2>
              <p>View and manage customer orders.</p>
              <span className="module-arrow">↗</span>
            </Link>
          </div>
        </section>
      </div>

      <footer className="admin-footer">
        TUNOVA — PRIVATE ADMINISTRATION / 2026
      </footer>
    </main>
  )
}
