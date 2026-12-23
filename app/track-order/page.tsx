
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

    try {
      const { data, error: trackingError } = await supabase.rpc(
        'track_my_order',
        {
          p_order_id: orderId.trim(),
          p_phone: phone.trim(),
        }
      )

      if (trackingError || !data) {
        setError(
          'ORDER NOT FOUND. CHECK YOUR ORDER REFERENCE AND PHONE NUMBER.'
        )
        return
      }

      setOrder(data as Order)
    } catch {
      setError('UNABLE TO TRACK YOUR ORDER. PLEASE TRY AGAIN.')
    } finally {
      setLoading(false)
    }
  }

  const currentStep = order
    ? steps.indexOf(order.status.toLowerCase())
    : -1

  return (
    <main className="tracking-page">
      <style jsx>{`
        .tracking-page {
          min-height: 100vh;
          padding: 25px 6% 40px;
          background: #080707;
          color: #F3ECE2;
          position: relative;
          overflow: hidden;
          isolation: isolate;
          font-family: 'DM Sans', sans-serif;
        }

        .tracking-page::before {
          content: "";
          position: fixed;
          inset: -20%;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 20% 20%, #650D1B55, transparent 35%),
            radial-gradient(ellipse at 80% 60%, #C6B7A21A, transparent 30%),
            radial-gradient(ellipse at 50% 100%, #35081070, transparent 35%);
          filter: blur(65px);
          animation: atmosphere 18s ease-in-out infinite alternate;
        }

        @keyframes atmosphere {
          from { transform: translate3d(-2%, -1%, 0) scale(1); }
          to { transform: translate3d(2%, 2%, 0) scale(1.1); }
        }

        .topbar {
          max-width: 1250px;
          height: 75px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #302326;
          position: relative;
          z-index: 1;
        }

        .brand {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: 6px;
          color: #F3ECE2;
          text-decoration: none;
        }

        .brand span { color: #861429; }

        .back-link {
          color: #C6B7A2;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 2px;
          text-decoration: none;
          transition: .3s;
        }

        .back-link:hover { color: #F3ECE2; }

        .heading {
          text-align: center;
          padding: 90px 15px 60px;
          position: relative;
        }

        .eyebrow {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 6px;
          color: #C6B7A2;
          margin-bottom: 22px;
        }

        .main-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(55px, 9vw, 110px);
          font-weight: 600;
          line-height: .95;
          letter-spacing: -2px;
          margin: 0;
        }

        .main-title span { color: #861429; }

        .title-line {
          width: 55px;
          height: 2px;
          background: #861429;
          margin: 28px auto;
        }

        .subtitle {
          font-size: 10px;
          color: #A49A94;
          letter-spacing: 3px;
        }

        .form-container {
          max-width: 550px;
          margin: 0 auto;
          padding: 35px;
          border: 1px solid #493037;
          background: linear-gradient(145deg, #171112, #0D0A0B);
          box-shadow: 0 25px 70px #00000055;
          position: relative;
        }

        .form-container::before,
        .result::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 55px;
          height: 2px;
          background: #861429;
        }

        .form-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: 34px;
          font-weight: 600;
          letter-spacing: 1px;
          margin: 0 0 8px;
        }

        .form-description {
          color: #A49A94;
          font-size: 10px;
          letter-spacing: 1px;
          margin-bottom: 30px;
          line-height: 1.8;
        }

        .field { margin-bottom: 23px; }

        .field label {
          display: block;
          color: #C6B7A2;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 12px;
        }

        .field input {
          width: 100%;
          box-sizing: border-box;
          background: #080707;
          border: 1px solid #493037;
          padding: 17px;
          color: #F3ECE2;
          outline: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          transition: .3s;
        }

        .field input:focus {
          border-color: #861429;
          box-shadow: 0 0 0 2px #650D1B25;
        }

        .field input::placeholder { color: #77716A; }

        .track-button {
          width: 100%;
          padding: 19px;
          background: #650D1B;
          color: #F3ECE2;
          border: 1px solid #650D1B;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          cursor: pointer;
          transition: .3s;
        }

        .track-button:hover:not(:disabled) {
          background: #861429;
          border-color: #861429;
          transform: translateY(-3px);
          letter-spacing: 4px;
          box-shadow: 0 10px 30px #650D1B55;
        }

        .track-button:disabled {
          opacity: .5;
          cursor: wait;
        }

        .error {
          color: #FF8997;
          font-size: 10px;
          line-height: 1.7;
          margin-bottom: 20px;
          padding: 13px;
          background: #35081055;
          border: 1px solid #861429;
          overflow-wrap: anywhere;
        }

        .result {
          max-width: 850px;
          margin: 55px auto 0;
          border: 1px solid #493037;
          background: linear-gradient(145deg, #171112, #0D0A0B);
          padding: 35px;
          animation: reveal .6s ease both;
          position: relative;
          box-shadow: 0 25px 70px #00000055;
        }

        @keyframes reveal {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .result-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
          border-bottom: 1px solid #493037;
          padding-bottom: 25px;
        }

        .result-label {
          color: #A52A40;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .order-reference {
          font-size: 11px;
          color: #C6B7A2;
          margin-top: 12px;
          overflow-wrap: anywhere;
        }

        .status {
          font-family: 'Cormorant Garamond', serif;
          font-size: 38px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-top: 12px;
          color: #F3ECE2;
        }

        .payment {
          color: #A49A94;
          font-size: 10px;
          margin-top: 8px;
          letter-spacing: 1px;
        }

        .timeline-title,
        .items-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 600;
          letter-spacing: 1px;
          margin: 35px 0 25px;
        }

        .timeline {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }

        .timeline-step {
          position: relative;
          border-top: 2px solid #403737;
          padding-top: 18px;
          color: #77716A;
          font-size: 9px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: .3s;
        }

        .timeline-step.active {
          border-color: #861429;
          color: #F3ECE2;
        }

        .timeline-step::before {
          content: "";
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #403737;
          top: -5px;
          left: 0;
        }

        .timeline-step.active::before {
          background: #861429;
          box-shadow: 0 0 12px #861429;
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 18px 0;
          border-bottom: 1px solid #302326;
        }

        .item-name {
          font-size: 13px;
          font-weight: 700;
          color: #F3ECE2;
          text-transform: uppercase;
        }

        .item-details {
          font-size: 10px;
          color: #A49A94;
          margin-top: 8px;
          letter-spacing: 1px;
        }

        .item-price {
          font-family: 'Cormorant Garamond', serif;
          font-size: 20px;
          font-weight: 600;
          white-space: nowrap;
          color: #C6B7A2;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 25px;
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 600;
          letter-spacing: 1px;
        }

        .total-row span:first-child {
          color: #C6B7A2;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .bottom-link {
          text-align: center;
          padding: 65px 0 25px;
        }

        .bottom-link a {
          color: #C6B7A2;
          text-decoration: none;
          font-size: 9px;
          letter-spacing: 3px;
          transition: .3s;
        }

        .bottom-link a:hover { color: #F3ECE2; }

        @media(max-width: 600px) {
          .tracking-page { padding: 0 20px; }
          .topbar { height: 70px; }
          .heading { padding: 70px 0 45px; }
          .form-container { padding: 23px; }
          .result { padding: 22px; }
          .timeline {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 25px;
          }
          .total-row { font-size: 25px; }
          .main-title { letter-spacing: -1px; }
        }

        @media(prefers-reduced-motion: reduce) {
          .tracking-page::before,
          .result { animation: none; }
        }
      `}</style>

      <header className="topbar">
        <Link href="/" className="brand">
          TUNOVA<span>.</span>
        </Link>
        <Link href="/" className="back-link">
          ← BACK TO STORE
        </Link>
      </header>

      <section className="heading">
        <p className="eyebrow">TUNOVA / YOUR SELECTION</p>
        <h1 className="main-title">
          TRACK YOUR <span>ORDER.</span>
        </h1>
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
              onChange={e => setOrderId(e.target.value)}
              placeholder="Enter your order ID"
            />
          </div>

          <div className="field">
            <label>PHONE NUMBER</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              autoComplete="tel"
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

          <div
            style={{
              borderTop: '1px solid #493037',
              marginTop: 40,
              paddingTop: 30,
            }}
          >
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
