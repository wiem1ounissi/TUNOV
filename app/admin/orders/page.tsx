
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type OrderItem = {
  id: string
  order_id: string
  product_name: string
  size: string
  color: string
  quantity: number
  unit_price: number
}

type Order = {
  id: string
  customer_name: string
  phone: string
  address: string
  city: string
  total: number
  payment_method: string
  status: string
  created_at: string
  items: OrderItem[]
}

const statuses = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
]

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)

  async function loadOrders() {
    setLoading(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      window.location.href = '/admin/login'
      return
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !admin) {
      setError('Access denied. Admin account required.')
      setLoading(false)
      return
    }

    const { data: orderData, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (ordersError) {
      setError(ordersError.message)
      setLoading(false)
      return
    }

    const orderIds = (orderData ?? []).map(order => order.id)

    let items: OrderItem[] = []

    if (orderIds.length > 0) {
      const { data: itemData, error: itemsError } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds)

      if (itemsError) {
        setError(itemsError.message)
        setLoading(false)
        return
      }

      items = (itemData ?? []) as OrderItem[]
    }

    const completeOrders: Order[] = (orderData ?? []).map(order => ({
      ...order,
      items: items.filter(item => item.order_id === order.id),
    }))

    setOrders(completeOrders)
    setLoading(false)
  }

  async function updateStatus(orderId: string, status: string) {
    setUpdating(orderId)
    setError('')

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (error) {
      setError(error.message)
    } else {
      setOrders(previous =>
        previous.map(order =>
          order.id === orderId ? { ...order, status } : order
        )
      )
    }

    setUpdating(null)
  }

  useEffect(() => {
    loadOrders()
  }, [])

  return (
    <main className="orders-page">
      <header className="orders-nav">
        <Link href="/" className="orders-logo">
          TUNOVA<span>.</span>
        </Link>

        <div className="orders-nav-right">
          <span>ADMINISTRATION / SALES</span>
          <Link href="/admin">← CONTROL ROOM</Link>
        </div>
      </header>

      <section className="orders-heading">
        <p className="orders-kicker">PRIVATE DASHBOARD / 002</p>
        <h1>ORDER <span>MANAGEMENT.</span></h1>
        <p className="orders-subtitle">
          Manage customer orders, track deliveries and update order status.
        </p>
      </section>

      <section className="orders-toolbar">
        <div>
          <p className="orders-count">
            {orders.length.toString().padStart(2, '0')}
          </p>
          <span>TOTAL ORDERS</span>
        </div>

        <button
          className="refresh-button"
          onClick={loadOrders}
          disabled={loading}
        >
          {loading ? 'LOADING...' : '↻ REFRESH ORDERS'}
        </button>
      </section>

      {error && (
        <div className="orders-error">
          <strong>ERROR / </strong>{error}
        </div>
      )}

      {loading ? (
        <div className="orders-empty">
          <p>LOADING ORDERS...</p>
        </div>
      ) : orders.length === 0 && !error ? (
        <div className="orders-empty">
          <p className="orders-kicker">NO DATA AVAILABLE</p>
          <h2>NO ORDERS YET.</h2>
          <span>Customer orders will appear here.</span>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order, index) => (
            <section key={order.id} className="order-card">

              <div className="order-top">
                <div>
                  <span className="order-number">
                    ORDER / {(index + 1).toString().padStart(3, '0')}
                  </span>
                  <h2>{order.customer_name}</h2>
                  <p className="order-date">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>

                <div className={`status-badge status-${order.status}`}>
                  {order.status.toUpperCase()}
                </div>
              </div>

              <div className="order-id">
                <span>ORDER REFERENCE</span>
                <p>{order.id}</p>
              </div>

              <div className="order-info">
                <div>
                  <span>PHONE NUMBER</span>
                  <p>{order.phone}</p>
                </div>

                <div>
                  <span>DELIVERY ADDRESS</span>
                  <p>{order.address}, {order.city}</p>
                </div>

                <div>
                  <span>PAYMENT METHOD</span>
                  <p>{order.payment_method}</p>
                </div>
              </div>

              <div className="order-products">
                <h3>ORDER ITEMS <span>({order.items.length})</span></h3>

                {order.items.length === 0 ? (
                  <p className="no-items">No product details found.</p>
                ) : (
                  order.items.map(item => (
                    <div key={item.id} className="order-product">
                      <div className="product-main">
                        <strong>{item.product_name}</strong>
                        <span>SIZE: {item.size} / COLOR: {item.color}</span>
                      </div>

                      <div className="product-quantity">
                        QTY: {item.quantity}
                      </div>

                      <div className="product-price">
                        {(Number(item.unit_price) * item.quantity).toFixed(3)} TND
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="order-bottom">
                <div className="order-total">
                  <span>ORDER TOTAL</span>
                  <h3>{Number(order.total).toFixed(3)} <small>TND</small></h3>
                </div>

                <div className="status-control">
                  <label htmlFor={`status-${order.id}`}>
                    UPDATE STATUS
                  </label>

                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={updating === order.id}
                    onChange={e => updateStatus(order.id, e.target.value)}
                  >
                    {!statuses.includes(order.status) && (
                      <option value={order.status}>{order.status}</option>
                    )}

                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status.toUpperCase()}
                      </option>
                    ))}
                  </select>

                  {updating === order.id && (
                    <small className="updating-text">UPDATING...</small>
                  )}
                </div>
              </div>

            </section>
          ))}
        </div>
      )}

      <footer className="orders-footer">
        <span>TUNOVA © 2026</span>
        <span>BUILT FOR THE UNKNOWN.</span>
      </footer>

      <style jsx>{`
        .orders-page {
          min-height: 100vh;
          background: #080707;
          color: #F3ECE2;
          padding: 30px 7%;
          font-family: 'DM Sans', sans-serif;
        }

        .orders-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 25px;
          border-bottom: 1px solid #302326;
        }

        .orders-logo {
          color: #F3ECE2;
          font-size: 24px;
          font-weight: 800;
          letter-spacing: 5px;
          text-decoration: none;
        }

        .orders-logo span {
          color: #861429;
        }

        .orders-nav-right {
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .orders-nav-right span,
        .orders-nav-right a {
          font-size: 9px;
          letter-spacing: 2px;
          color: #A49A94;
          text-decoration: none;
        }

        .orders-nav-right a:hover {
          color: #F3ECE2;
        }

        .orders-heading {
          margin: 75px 0 55px;
        }

        .orders-kicker {
          color: #A52A40;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .orders-heading h1 {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(48px, 8vw, 85px);
          font-weight: 600;
          line-height: .95;
          margin: 20px 0;
          letter-spacing: -2px;
        }

        .orders-heading h1 span {
          color: #861429;
        }

        .orders-subtitle {
          color: #8E8580;
          font-size: 12px;
        }

        .orders-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 22px 25px;
          margin-bottom: 25px;
          background: #120D0E;
          border: 1px solid #382328;
        }

        .orders-count {
          font-family: 'Cormorant Garamond', serif;
          font-size: 38px;
          line-height: 1;
          color: #F3ECE2;
        }

        .orders-toolbar span {
          font-size: 9px;
          color: #9A8D87;
          letter-spacing: 2px;
        }

        .refresh-button {
          padding: 13px 20px;
          border: 1px solid #650D1B;
          background: #650D1B;
          color: #F3ECE2;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
          cursor: pointer;
          transition: .3s;
        }

        .refresh-button:hover:not(:disabled) {
          background: #861429;
        }

        .refresh-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .orders-error {
          padding: 16px;
          margin-bottom: 20px;
          background: #2B0D13;
          border: 1px solid #861429;
          color: #FF8997;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .orders-empty {
          text-align: center;
          padding: 85px 20px;
          background: #110D0E;
          border: 1px solid #382328;
        }

        .orders-empty h2 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 38px;
          margin: 15px 0;
        }

        .orders-empty > p:last-child,
        .orders-empty > span {
          color: #8E8580;
          font-size: 12px;
        }

        .orders-list {
          display: grid;
          gap: 22px;
        }

        .order-card {
          background: linear-gradient(145deg, #171112, #0D0A0B);
          border: 1px solid #3A252A;
          padding: 28px;
          box-shadow: 0 15px 45px #00000030;
        }

        .order-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          flex-wrap: wrap;
        }

        .order-number {
          color: #A52A40;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .order-top h2 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 600;
          margin: 8px 0 3px;
        }

        .order-date {
          color: #827874;
          font-size: 11px;
        }

        .status-badge {
          padding: 9px 14px;
          border: 1px solid #65504A;
          color: #D6C9BE;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .status-pending {
          border-color: #92733C;
          color: #D9B86E;
        }

        .status-confirmed {
          border-color: #426C57;
          color: #8BC7A0;
        }

        .status-shipped {
          border-color: #456E92;
          color: #8ABCE2;
        }

        .status-delivered {
          border-color: #426C57;
          color: #8BC7A0;
        }

        .status-cancelled {
          border-color: #861429;
          color: #FF8997;
        }

        .order-id {
          padding: 16px 0;
          margin-top: 20px;
          border-top: 1px solid #38272A;
          border-bottom: 1px solid #38272A;
        }

        .order-id span,
        .order-info span,
        .order-total span,
        .status-control label {
          color: #A52A40;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .order-id p {
          color: #B8ACA5;
          font-size: 11px;
          margin-top: 7px;
          overflow-wrap: anywhere;
        }

        .order-info {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          padding: 23px 0;
        }

        .order-info p {
          color: #E1D7CE;
          font-size: 12px;
          line-height: 1.7;
          margin-top: 9px;
          overflow-wrap: anywhere;
        }

        .order-products {
          border-top: 1px solid #38272A;
          padding-top: 22px;
        }

        .order-products h3 {
          font-size: 11px;
          letter-spacing: 2px;
          margin-bottom: 15px;
        }

        .order-products h3 span {
          color: #A52A40;
        }

        .order-product {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 17px;
          margin-top: 9px;
          background: #0A0808;
          border: 1px solid #302326;
        }

        .product-main {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .product-main strong {
          font-size: 13px;
          color: #F3ECE2;
        }

        .product-main span,
        .product-quantity {
          color: #8E8580;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .product-price {
          color: #D6C9BE;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .no-items {
          color: #8E8580;
          font-size: 12px;
        }

        .order-bottom {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
          margin-top: 25px;
          padding-top: 23px;
          border-top: 1px solid #38272A;
        }

        .order-total h3 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 35px;
          font-weight: 600;
          margin-top: 8px;
        }

        .order-total small {
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          color: #A52A40;
        }

        .status-control {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .status-control select {
          min-width: 190px;
          padding: 13px;
          background: #0A0808;
          border: 1px solid #650D1B;
          color: #F3ECE2;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          outline: none;
          cursor: pointer;
        }

        .status-control select:disabled {
          opacity: .5;
          cursor: wait;
        }

        .updating-text {
          color: #A52A40;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .orders-footer {
          display: flex;
          justify-content: space-between;
          padding-top: 30px;
          margin-top: 70px;
          border-top: 1px solid #302326;
          color: #746A66;
          font-size: 9px;
          letter-spacing: 2px;
        }

        @media (max-width: 700px) {
          .orders-page {
            padding: 22px 17px;
          }

          .orders-nav-right {
            gap: 12px;
          }

          .orders-nav-right span {
            display: none;
          }

          .orders-heading {
            margin: 55px 0 35px;
          }

          .order-card {
            padding: 19px;
          }

          .order-info {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .order-product {
            flex-wrap: wrap;
          }

          .product-main {
            width: 100%;
          }

          .order-bottom {
            align-items: stretch;
            flex-direction: column;
          }

          .status-control select {
            width: 100%;
          }

          .orders-footer {
            font-size: 8px;
            gap: 10px;
          }
        }
      `}</style>
    </main>
  )
}
