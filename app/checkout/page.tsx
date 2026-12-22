
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type CartItem = {
  id: string
  productId?: string
  name: string
  price: number
  image_url: string | null
  size: string
  color: string
  quantity: number
  stock: number
}

const fieldStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: 13,
  marginTop: 8,
  marginBottom: 18,
  border: '1px solid #777',
  background: 'transparent',
  color: 'white',
  font: 'inherit',
  boxSizing: 'border-box',
}

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [cartLoaded, setCartLoaded] = useState(false)

  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('the-unknown-cart')

      if (saved) {
        const parsed: unknown = JSON.parse(saved)

        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      }
    } catch {
      setError('UNABLE TO READ YOUR CART.')
    } finally {
      setCartLoaded(true)
    }
  }, [])

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  )

  async function confirmOrder(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()
    setError('')

    if (items.length === 0) {
      setError('YOUR CART IS EMPTY.')
      return
    }

    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim()
    ) {
      setError('PLEASE COMPLETE ALL CUSTOMER INFORMATION.')
      return
    }

    setLoading(true)

    try {
      const { data, error: orderError } = await supabase.rpc(
        'create_cash_on_delivery_order',
        {
          p_customer_name: customerName.trim(),
          p_phone: phone.trim(),
          p_address: address.trim(),
          p_city: city.trim(),
          p_items: items.map(item => ({
            variant_id: item.id,
            quantity: Number(item.quantity),
          })),
        }
      )

      if (orderError) {
        setError(orderError.message)
        return
      }

      if (!data) {
        setError('ORDER REFERENCE WAS NOT RETURNED.')
        return
      }

      localStorage.removeItem('the-unknown-cart')

      setOrderId(String(data))
      setItems([])
      setSuccess(true)
    } catch {
      setError('SOMETHING WENT WRONG. PLEASE TRY AGAIN.')
    } finally {
      setLoading(false)
    }
  }

  async function copyOrderId() {
    try {
      await navigator.clipboard.writeText(orderId)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('UNABLE TO COPY ORDER REFERENCE.')
    }
  }

  if (!cartLoaded) {
    return (
      <main className="checkout-loading">
        <p>THE UNKNOWN</p>
        <span>LOADING YOUR SELECTION...</span>
        <style jsx>{`
          .checkout-loading {
            min-height: 100vh;
            background: #030303;
            color: white;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 15px;
            letter-spacing: 4px;
          }
          .checkout-loading p {
            font-family: Anton, sans-serif;
            font-size: 30px;
          }
          .checkout-loading span {
            color: #888;
            font-size: 10px;
          }
        `}</style>
      </main>
    )
  }

  if (success) {
    return (
      <main className="success-page">
        <style jsx>{`
          .success-page {
            min-height: 100vh;
            background: #030303;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 35px 20px;
            box-sizing: border-box;
            position: relative;
            isolation: isolate;
            overflow: hidden;
            text-align: center;
          }

          .success-page::before {
            content: "";
            position: fixed;
            inset: -20%;
            z-index: -1;
            background:
              radial-gradient(ellipse at 20% 25%, rgba(255,255,255,.12), transparent 35%),
              radial-gradient(ellipse at 80% 70%, rgba(190,190,190,.08), transparent 32%),
              radial-gradient(ellipse at 50% 50%, rgba(255,255,255,.035), transparent 55%);
            filter: blur(45px);
            animation: galaxy 16s ease-in-out infinite alternate;
          }

          @keyframes galaxy {
            from { transform: translate(-2%, -1%) scale(1); }
            to { transform: translate(2%, 2%) scale(1.12); }
          }

          .success-content {
            width: 100%;
            max-width: 750px;
            animation: appear .8s ease both;
          }

          @keyframes appear {
            from { opacity: 0; transform: translateY(25px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .success-brand {
            font-family: Anton, sans-serif;
            font-size: 19px;
            letter-spacing: 4px;
            margin-bottom: 75px;
          }

          .success-kicker {
            color: #aaa;
            font-size: 10px;
            letter-spacing: 6px;
            margin-bottom: 25px;
          }

          .success-icon {
            width: 65px;
            height: 65px;
            border: 1px solid #777;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 30px;
            font-size: 27px;
          }

          .success-title {
            font-family: Anton, sans-serif;
            font-size: clamp(65px, 14vw, 145px);
            line-height: .95;
            letter-spacing: 2px;
            margin: 0;
          }

          .success-description {
            color: #aaa;
            font-size: 13px;
            letter-spacing: 1px;
            margin-top: 28px;
            line-height: 1.8;
          }

          .success-line {
            width: 55px;
            height: 1px;
            background: white;
            margin: 35px auto;
          }

          .reference-card {
            max-width: 510px;
            margin: 0 auto;
            border: 1px solid #383838;
            background: rgba(255,255,255,.025);
            padding: 25px;
            text-align: left;
          }

          .reference-label {
            color: #888;
            font-size: 10px;
            letter-spacing: 3px;
            margin-bottom: 15px;
          }

          .reference-value {
            font-size: 13px;
            line-height: 1.7;
            overflow-wrap: anywhere;
            letter-spacing: 1px;
          }

          .copy-button {
            margin-top: 18px;
            background: transparent;
            border: 1px solid #555;
            color: white;
            padding: 10px 16px;
            cursor: pointer;
            font-size: 10px;
            letter-spacing: 2px;
          }

          .copy-button:hover {
            background: white;
            color: black;
          }

          .payment-card {
            margin: 22px auto 0;
            max-width: 510px;
            border: 1px solid #292929;
            padding: 22px;
            display: flex;
            justify-content: space-between;
            gap: 15px;
            text-align: left;
            align-items: center;
          }

          .payment-label {
            color: #888;
            font-size: 9px;
            letter-spacing: 3px;
            margin-bottom: 8px;
          }

          .payment-value {
            font-size: 12px;
            letter-spacing: 2px;
          }

          .contact-note {
            color: #888;
            font-size: 11px;
            margin-top: 30px;
            letter-spacing: 1px;
            line-height: 1.8;
          }

          .continue-button {
            display: inline-block;
            margin-top: 35px;
            background: white;
            color: black;
            text-decoration: none;
            padding: 19px 35px;
            font-size: 10px;
            font-weight: bold;
            letter-spacing: 3px;
          }

          .success-footer {
            margin-top: 65px;
            color: #555;
            font-size: 9px;
            letter-spacing: 4px;
          }

          @media(max-width: 500px) {
            .success-brand { margin-bottom: 55px; }
            .reference-card, .payment-card { padding: 18px; }
          }

          @media(prefers-reduced-motion: reduce) {
            .success-page::before, .success-content {
              animation: none;
            }
          }
        `}</style>

        <div className="success-content">
          <div className="success-brand">THE UNKNOWN</div>

          <p className="success-kicker">
            THE UNKNOWN / ORDER CONFIRMED
          </p>

          <div className="success-icon">✓</div>

          <h1 className="success-title">THANK YOU.</h1>

          <p className="success-description">
            YOUR ORDER HAS BEEN PLACED SUCCESSFULLY.
          </p>

          <div className="success-line" />

          <div className="reference-card">
            <p className="reference-label">YOUR ORDER REFERENCE</p>
            <p className="reference-value">{orderId}</p>

            <button
              type="button"
              className="copy-button"
              onClick={copyOrderId}
            >
              {copied ? 'COPIED ✓' : 'COPY REFERENCE ↗'}
            </button>
          </div>

          <div className="payment-card">
            <div>
              <p className="payment-label">PAYMENT METHOD</p>
              <p className="payment-value">CASH ON DELIVERY</p>
            </div>
            <span>₮</span>
          </div>

          <p className="contact-note">
            WE WILL CONTACT YOU TO CONFIRM YOUR ORDER.
          </p>

          <Link href="/" className="continue-button">
            ← CONTINUE SHOPPING
          </Link>

          <p className="success-footer">
            UNKNOWN BY DESIGN. UNFORGETTABLE BY NATURE.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <style jsx>{`
        .checkout-page {
          min-height: 100vh;
          padding: 35px 5% 90px;
          color: white;
          background: #030303;
          position: relative;
          isolation: isolate;
          overflow: hidden;
        }

        .checkout-page::before {
          content: "";
          position: fixed;
          inset: -20%;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 15% 20%, rgba(255,255,255,.09), transparent 35%),
            radial-gradient(ellipse at 85% 70%, rgba(180,180,180,.07), transparent 35%);
          filter: blur(50px);
        }

        .checkout-nav {
          max-width: 1150px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #292929;
          padding-bottom: 22px;
        }

        .checkout-nav a {
          color: white;
          text-decoration: none;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .checkout-logo {
          font-family: Anton, sans-serif;
          font-size: 20px !important;
          letter-spacing: 4px !important;
        }

        .checkout-heading {
          max-width: 1150px;
          margin: 65px auto 55px;
          text-align: center;
        }

        .checkout-kicker {
          color: #999;
          font-size: 10px;
          letter-spacing: 6px;
          margin-bottom: 20px;
        }

        .checkout-title {
          font-family: Anton, sans-serif;
          font-size: clamp(65px, 10vw, 115px);
          line-height: 1;
          margin: 0;
        }

        .checkout-line {
          width: 55px;
          height: 1px;
          background: white;
          margin: 25px auto;
        }

        .checkout-grid {
          max-width: 1050px;
          margin: auto;
          display: grid;
          grid-template-columns: 1.15fr .85fr;
          gap: 55px;
        }

        .section-title {
          font-family: Anton, sans-serif;
          font-size: 27px;
          margin: 0 0 30px;
          letter-spacing: 1px;
        }

        .checkout-form label {
          display: block;
          color: #aaa;
          font-size: 10px;
          letter-spacing: 2px;
          margin-top: 12px;
        }

        .checkout-form input,
        .checkout-form textarea {
          outline: none;
          border-radius: 0;
        }

        .checkout-form input:focus,
        .checkout-form textarea:focus {
          border-color: white !important;
        }

        .order-card {
          border: 1px solid #333;
          padding: 20px;
          margin-bottom: 12px;
          background: rgba(255,255,255,.02);
        }

        .order-name {
          font-family: Anton, sans-serif;
          font-size: 23px;
          margin: 0 0 12px;
        }

        .order-details {
          color: #999;
          font-size: 11px;
          line-height: 2;
          letter-spacing: 1px;
        }

        .total-card {
          border-top: 1px solid #777;
          padding: 25px 5px;
          margin-top: 25px;
        }

        .total-label {
          color: #999;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .total-value {
          font-family: Anton, sans-serif;
          font-size: 42px;
          margin: 10px 0;
        }

        .payment-box {
          border: 1px solid #333;
          padding: 20px;
          margin-top: 20px;
        }

        .submit-button {
          width: 100%;
          padding: 19px;
          margin-top: 20px;
          border: 1px solid white;
          background: white;
          color: black;
          cursor: pointer;
          font-weight: bold;
          font-size: 11px;
          letter-spacing: 3px;
          transition: .3s;
        }

        .submit-button:hover:not(:disabled) {
          background: transparent;
          color: white;
        }

        .submit-button:disabled {
          opacity: .5;
          cursor: wait;
        }

        .error-message {
          border: 1px solid #777;
          padding: 14px;
          margin-top: 20px;
          color: white;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .empty-cart {
          text-align: center;
          max-width: 600px;
          margin: 70px auto;
          padding: 45px 20px;
          border: 1px solid #292929;
        }

        .empty-cart h2 {
          font-family: Anton, sans-serif;
          font-size: 35px;
        }

        .empty-cart a {
          display: inline-block;
          margin-top: 20px;
          background: white;
          color: black;
          padding: 16px 25px;
          text-decoration: none;
          font-size: 10px;
          letter-spacing: 2px;
        }

        @media(max-width: 750px) {
          .checkout-grid {
            grid-template-columns: 1fr;
            gap: 45px;
          }

          .checkout-heading {
            margin: 55px auto 40px;
          }

          .checkout-page {
            padding-left: 20px;
            padding-right: 20px;
          }
        }
      `}</style>

      <header className="checkout-nav">
        <Link href="/" className="checkout-logo">
          THE UNKNOWN
        </Link>
        <Link href="/cart">← BACK TO CART</Link>
      </header>

      <section className="checkout-heading">
        <p className="checkout-kicker">
          THE UNKNOWN / CHECKOUT
        </p>
        <h1 className="checkout-title">CHECKOUT.</h1>
        <div className="checkout-line" />
      </section>

      {items.length === 0 ? (
        <div className="empty-cart">
          <h2>YOUR CART IS EMPTY.</h2>
          <p>YOUR NEXT FAVORITE PIECE IS WAITING.</p>
          <Link href="/">GO TO STORE ↗</Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <form className="checkout-form" onSubmit={confirmOrder}>
            <h2 className="section-title">
              CUSTOMER INFORMATION
            </h2>

            <label>FULL NAME</label>
            <input
              required
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
              placeholder="Your full name"
              style={fieldStyle}
            />

            <label>PHONE NUMBER</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Your phone number"
              style={fieldStyle}
            />

            <label>ADDRESS</label>
            <textarea
              required
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Street, building, apartment..."
              style={{ ...fieldStyle, minHeight: 100 }}
            />

            <label>CITY</label>
            <input
              required
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="Your city"
              style={fieldStyle}
            />

            <div className="payment-box">
              <p className="total-label">PAYMENT METHOD</p>
              <h3>CASH ON DELIVERY</h3>
              <small style={{ color: '#999' }}>
                Pay when your order arrives.
              </small>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'PROCESSING...' : 'CONFIRM ORDER →'}
            </button>
          </form>

          <section>
            <h2 className="section-title">YOUR ORDER</h2>

            {items.map(item => (
              <article className="order-card" key={item.id}>
                <h3 className="order-name">{item.name}</h3>
                <div className="order-details">
                  SIZE: {item.size} / COLOR: {item.color}
                  <br />
                  QUANTITY: {item.quantity}
                  <br />
                  UNIT PRICE: {Number(item.price).toFixed(3)} DT
                </div>
                <p>
                  {(Number(item.price) * item.quantity).toFixed(3)} DT
                </p>
              </article>
            ))}

            <div className="total-card">
              <p className="total-label">TOTAL AMOUNT</p>
              <h2 className="total-value">
                {total.toFixed(3)} DT
              </h2>
              <small style={{ color: '#999' }}>
                Cash on Delivery
              </small>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
