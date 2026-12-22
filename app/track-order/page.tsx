
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type OrderItem = {
  product_name: string
  size: string
  color: string
  quantity: number
  unit_price: number
}

type Order = {
  id: string
  status: string
  created_at: string
  total: number
  payment_method: string
  items: OrderItem[]
}

const steps = ['pending', 'confirmed', 'shipped', 'delivered']

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function trackOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setOrder(null)

    const { data, error } = await supabase.rpc('track_my_order', {
      p_order_id: orderId.trim(),
      p_phone: phone.trim(),
    })

    setLoading(false)

    if (error || !data) {
      setError('ORDER NOT FOUND. CHECK YOUR ORDER REFERENCE AND PHONE NUMBER.')
      return
    }

    setOrder(data as Order)
  }

  const currentStep = order
    ? steps.indexOf(order.status.toLowerCase())
    : -1

  return (
    <main className="tracking-page">
      <style jsx>{`
        .tracking-page {
          min-height: 100vh;
          background: #030303;
          color: white;
          padding: 0 6%;
          position: relative;
          overflow: hidden;
          isolation: isolate;
        }

        .tracking-page::before {
          content: "";
          position: fixed;
          inset: -20%;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 20% 20%, rgba(255,255,255,.09), transparent 35%),
            radial-gradient(ellipse at 80% 60%, rgba(180,180,180,.07), transparent 30%),
            radial-gradient(ellipse at 50% 100%, rgba(255,255,255,.05), transparent 35%);
          filter: blur(45px);
          animation: galaxy 18s ease-in-out infinite alternate;
        }

        @keyframes galaxy {
          from { transform: translate3d(-2%, -1%, 0) scale(1); }
          to { transform: translate3d(2%, 2%, 0) scale(1.1); }
        }

        .topbar {
          height: 85px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #292929;
        }

        .brand {
          font-family: Anton, sans-serif;
          font-size: 23px;
          letter-spacing: 2px;
          color: white;
          text-decoration: none;
        }

        .back-link {
          color: #999;
          font-size: 10px;
          letter-spacing: 2px;
          text-decoration: none;
          transition: .3s;
        }

        .back-link:hover {
          color: white;
        }

        .heading {
          text-align: center;
          padding: 100px 15px 65px;
        }

        .eyebrow {
          font-size: 10px;
          letter-spacing: 7px;
          color: #999;
          margin-bottom: 22px;
        }

        .main-title {
          font-family: Anton, sans-serif;
          font-size: clamp(48px, 9vw, 105px);
          line-height: 1;
          letter-spacing: 2px;
          margin: 0;
        }

        .title-line {
          width: 55px;
          height: 1px;
          background: white;
          margin: 28px auto;
        }

        .subtitle {
          font-size: 11px;
          color: #888;
          letter-spacing: 2px;
        }

        .form-container {
          max-width: 550px;
          margin: 0 auto;
          padding: 35px;
          border: 1px solid #333;
          background: rgba(12,12,12,.75);
          backdrop-filter: blur(12px);
        }

        .form-heading {
          font-family: Anton, sans-serif;
          font-size: 25px;
          letter-spacing: 1px;
          margin: 0 0 8px;
        }

        .form-description {
          color: #777;
          font-size: 11px;
          margin-bottom: 30px;
        }

        .field {
          margin-bottom: 23px;
        }

        .field label {
          display: block;
          color: #999;
          font-size: 10px;
          letter-spacing: 3px;
          margin-bottom: 12px;
        }

        .field input {
          width: 100%;
          box-sizing: border-box;
          background: #080808;
          border: 1px solid #383838;
          padding: 17px;
          color: white;
          outline: none;
          font-size: 13px;
          transition: .3s;
        }

        .field input:focus {
          border-color: white;
        }

        .field input::placeholder {
          color: #555;
        }

        .track-button {
          width: 100%;
          padding: 19px;
          background: white;
          color: black;
          border: 1px solid white;
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 3px;
          cursor: pointer;
          transition: .3s;
        }

        .track-button:hover {
          background: transparent;
          color: white;
        }

        .track-button:disabled {
          opacity: .5;
          cursor: wait;
        }

        .error {
          color: #ff7777;
          font-size: 11px;
          line-height: 1.7;
          margin-bottom: 20px;
        }

        .result {
          max-width: 850px;
          margin: 65px auto 0;
          border: 1px solid #333;
          background: rgba(10,10,10,.8);
          padding: 35px;
        }

        .result-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
          border-bottom: 1px solid #333;
          padding-bottom: 25px;
        }

        .result-label {
          color: #888;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .order-reference {
          font-size: 11px;
          color: #aaa;
          margin-top: 12px;
          overflow-wrap: anywhere;
        }

        .status {
          font-family: Anton, sans-serif;
          font-size: 30px;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-top: 12px;
        }

        .payment {
          color: #888;
          font-size: 11px;
          margin-top: 8px;
        }

        .timeline-title {
          font-family: Anton, sans-serif;
          font-size: 23px;
          letter-spacing: 1px;
          margin: 35px 0 25px;
        }

        .timeline {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
        }

        .timeline-step {
          position: relative;
          border-top: 2px solid #444;
          padding-top: 18px;
          color: #666;
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .timeline-step.active {
          border-color: white;
          color: white;
        }

        .timeline-step::before {
          content: "";
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #444;
          top: -5px;
          left: 0;
        }

        .timeline-step.active::before {
          background: white;
        }

        .items-title {
          font-family: Anton, sans-serif;
          font-size: 23px;
          letter-spacing: 1px;
          margin-bottom: 20px;
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 18px 0;
          border-bottom: 1px solid #292929;
        }

        .item-name {
          font-size: 14px;
          font-weight: bold;
          text-transform: uppercase;
        }

        .item-details {
          font-size: 11px;
          color: #888;
          margin-top: 8px;
        }

        .item-price {
          font-size: 13px;
          white-space: nowrap;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 25px;
          font-family: Anton, sans-serif;
          font-size: 25px;
          letter-spacing: 1px;
        }

        .bottom-link {
          text-align: center;
          padding: 65px 0 35px;
        }

        .bottom-link a {
          color: #888;
          text-decoration: none;
          font-size: 10px;
          letter-spacing: 3px;
          transition: .3s;
        }

        .bottom-link a:hover {
          color: white;
        }

        @media(max-width: 600px) {
          .tracking-page {
            padding: 0 20px;
          }

          .topbar {
            height: 70px;
          }

          .heading {
            padding: 75px 0 45px;
          }

          .form-container {
            padding: 23px;
          }

          .result {
            padding: 22px;
          }

          .timeline {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 25px;
          }

          .total-row {
            font-size: 21px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .tracking-page::before {
            animation: none;
          }
        }
      `}</style>

      <header className="topbar">
        <Link href="/" className="brand">THE UNKNOWN</Link>
        <Link href="/" className="back-link">← BACK TO STORE</Link>
      </header>

      <section className="heading">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1 className="main-title">TRACK YOUR ORDER.</h1>
        <div className="title-line" />
        <p className="subtitle">
          EVERY ORDER HAS A STORY. FOLLOW YOURS.
        </p>
      </section>

      <section className="form-container">
        <h2 className="form-heading">ORDER LOOKUP.</h2>
        <p className="form-description">
          ENTER YOUR DETAILS TO FOLLOW YOUR ORDER.
        </p>

        <form onSubmit={trackOrder}>
          <div className="field">
            <label>ORDER REFERENCE</label>
            <input
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter your order ID"
            />
          </div>

          <div className="field">
            <label>PHONE NUMBER</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
            />
          </div>

          {error && <p className="error">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="track-button"
          >
            {loading ? 'SEARCHING...' : 'TRACK MY ORDER →'}
          </button>
        </form>
      </section>

      {order && (
        <section className="result">
          <div className="result-top">
            <div>
              <p className="result-label">ORDER REFERENCE</p>
              <p className="order-reference">{order.id}</p>
              <h2 className="status">{order.status}</h2>
              <p className="payment">
                PAYMENT: {order.payment_method}
              </p>
            </div>
            <div>
              <p className="result-label">ORDER DATE</p>
              <p className="order-reference">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <h3 className="timeline-title">ORDER PROGRESS.</h3>

          <div className="timeline">
            {steps.map((step, index) => {
              const active = currentStep >= index

              return (
                <div
                  key={step}
                  className={`timeline-step ${active ? 'active' : ''}`}
                >
                  {step}
                </div>
              )
            })}
          </div>

          <div style={{ borderTop: '1px solid #333', marginTop: 40, paddingTop: 30 }}>
            <h3 className="items-title">YOUR ITEMS.</h3>

            {order.items?.map((item, index) => (
              <div key={index} className="order-item">
                <div>
                  <p className="item-name">{item.product_name}</p>
                  <p className="item-details">
                    SIZE: {item.size} / COLOR: {item.color}
                  </p>
                  <p className="item-details">
                    QUANTITY: {item.quantity}
                  </p>
                </div>

                <p className="item-price">
                  {(Number(item.unit_price) * item.quantity).toFixed(3)} DT
                </p>
              </div>
            ))}

            <div className="total-row">
              <span>TOTAL</span>
              <span>{Number(order.total).toFixed(3)} DT</span>
            </div>
          </div>
        </section>
      )}

      <footer className="bottom-link">
        <Link href="/">← CONTINUE SHOPPING</Link>
      </footer>
    </main>
  )
}
