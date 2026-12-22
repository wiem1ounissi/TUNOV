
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
    <main className="wrap admin-shell">
      <header className="nav">
        <Link className="logo" href="/">
          THE UNKNOWN / ADMIN
        </Link>
        <Link href="/admin">← CONTROL ROOM</Link>
      </header>

      <p className="kicker" style={{ marginTop: 45 }}>
        Administration / Sales
      </p>

      <h1 style={{ fontFamily: 'Anton', fontSize: 58, margin: '12px 0' }}>
        ORDERS.
      </h1>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 25
      }}>
        <p>{orders.length} ORDER(S)</p>
        <button onClick={loadOrders} style={{ padding: '12px 20px' }}>
          ↻ REFRESH
        </button>
      </div>

      {error && (
        <div className="notice" style={{ marginBottom: 20 }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 && !error ? (
        <div className="stat">
          <h2>NO ORDERS YET.</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {orders.map(order => (
            <section key={order.id} className="stat" style={{ padding: 22 }}>
              <small>ORDER ID</small>
              <p style={{ overflowWrap: 'anywhere' }}>{order.id}</p>

              <small>DATE</small>
              <p>{new Date(order.created_at).toLocaleString()}</p>

              <hr style={{ margin: '18px 0', opacity: 0.2 }} />

              <h2 style={{ fontSize: 24 }}>{order.customer_name}</h2>
              <p>PHONE: {order.phone}</p>
              <p>ADDRESS: {order.address}, {order.city}</p>
              <p>PAYMENT: {order.payment_method}</p>

              <hr style={{ margin: '18px 0', opacity: 0.2 }} />

              <h3 style={{ fontSize: 20 }}>ORDER ITEMS</h3>

              {order.items.length === 0 ? (
                <p>No product details found.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                  {order.items.map(item => (
                    <div
                      key={item.id}
                      style={{
                        border: '1px solid #555',
                        padding: 14,
                        borderRadius: 8
                      }}
                    >
                      <strong>{item.product_name}</strong>
                      <p>SIZE: {item.size}</p>
                      <p>COLOR: {item.color}</p>
                      <p>QUANTITY: {item.quantity}</p>
                      <p>
                        UNIT PRICE: {Number(item.unit_price).toFixed(3)} TND
                      </p>
                      <strong>
                        SUBTOTAL: {(Number(item.unit_price) * item.quantity).toFixed(3)} TND
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              <h2 style={{
                fontFamily: 'Anton',
                fontSize: 30,
                marginTop: 20
              }}>
                TOTAL: {Number(order.total).toFixed(3)} TND
              </h2>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                marginTop: 15
              }}>
                <label htmlFor={`status-${order.id}`}>
                  ORDER STATUS:
                </label>

                <select
                  id={`status-${order.id}`}
                  value={order.status}
                  disabled={updating === order.id}
                  onChange={e => updateStatus(order.id, e.target.value)}
                  style={{ padding: 12, minWidth: 150 }}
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

                {updating === order.id && <small>Updating...</small>}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
