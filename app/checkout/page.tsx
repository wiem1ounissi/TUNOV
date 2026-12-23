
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
        if (Array.isArray(parsed)) setItems(parsed)
      }
    } catch {
      setError('UNABLE TO READ YOUR CART.')
    } finally {
      setCartLoaded(true)
    }
  }, [])

  const total = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  )

  async function confirmOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (items.length === 0) {
      setError('YOUR CART IS EMPTY.')
      return
    }

    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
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
      <main className="mafia-loading">
        <h1>TUNOVA<span>.</span></h1>
        <p>PREPARING YOUR EXPERIENCE...</p>
        <style jsx>{styles}</style>
      </main>
    )
  }

  if (success) {
    return (
      <main className="mafia-success">
        <style jsx>{styles}</style>

        <div className="success-glow" />

        <div className="success-content">
          <Link href="/" className="brand">
            TUNOVA<span>.</span>
          </Link>

          <p className="eyebrow">TUNOVA / ORDER CONFIRMED</p>

          <div className="success-icon">✓</div>

          <p className="success-overline">YOUR ORDER IS IN.</p>

          <h1 className="success-title">
            THANK <span>YOU.</span>
          </h1>

          <p className="success-description">
            YOUR ORDER HAS BEEN PLACED SUCCESSFULLY.
            <br />
            WE WILL CONTACT YOU TO CONFIRM YOUR ORDER.
          </p>

          <div className="reference-card">
            <p className="field-label">YOUR ORDER REFERENCE</p>
            <p className="reference-value">{orderId}</p>

            <button type="button" className="outline-button" onClick={copyOrderId}>
              {copied ? 'COPIED ✓' : 'COPY REFERENCE ↗'}
            </button>
          </div>

          <div className="payment-confirmation">
            <div>
              <p className="field-label">PAYMENT METHOD</p>
              <p className="payment-value">CASH ON DELIVERY</p>
            </div>
            <span className="payment-currency">TND</span>
          </div>

          <Link href="/" className="primary-button">
            CONTINUE SHOPPING <span>↗</span>
          </Link>

          <p className="footer-note">TUNOVA — MOVE BEYOND THE ORDINARY.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="mafia-checkout">
      <style jsx>{styles}</style>

      <div className="ambient-glow" />

      <header className="checkout-nav">
        <Link href="/" className="brand">
          TUNOVA<span>.</span>
        </Link>

        <div className="secure-label">
          <span className="secure-dot" />
          SECURE CHECKOUT
        </div>

        <Link href="/cart" className="back-link">
          ← BACK TO CART
        </Link>
      </header>

      <section className="hero-heading">
        <p className="eyebrow">THE FINAL STEP / 001</p>

        <h1>
          CHECK<span>OUT.</span>
        </h1>

        <div className="heading-line" />

        <p className="hero-description">
          COMPLETE YOUR ORDER. OWN YOUR STYLE.
        </p>
      </section>

      {items.length === 0 ? (
        <section className="empty-state">
          <p className="eyebrow">NOTHING TO CHECK OUT</p>
          <h2>YOUR CART IS EMPTY<span>.</span></h2>
          <p>YOUR NEXT FAVORITE PIECE IS WAITING.</p>
          <Link href="/" className="primary-button">
            EXPLORE COLLECTION ↗
          </Link>
        </section>
      ) : (
        <div className="checkout-layout">
          <form className="customer-section" onSubmit={confirmOrder}>
            <div className="section-heading">
              <span className="section-index">01</span>
              <div>
                <p className="eyebrow">FIRST THINGS FIRST</p>
                <h2>CUSTOMER DETAILS</h2>
              </div>
            </div>

            <div className="form-fields">
              <div className="field">
                <label htmlFor="customer-name">FULL NAME</label>
                <input
                  id="customer-name"
                  required
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>

              <div className="field">
                <label htmlFor="customer-phone">PHONE NUMBER</label>
                <input
                  id="customer-phone"
                  required
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  autoComplete="tel"
                />
              </div>

              <div className="field">
                <label htmlFor="customer-address">DELIVERY ADDRESS</label>
                <textarea
                  id="customer-address"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Street, building, apartment..."
                  autoComplete="street-address"
                />
              </div>

              <div className="field">
                <label htmlFor="customer-city">CITY</label>
                <input
                  id="customer-city"
                  required
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="Your city"
                  autoComplete="address-level2"
                />
              </div>
            </div>

            <div className="payment-box">
              <div className="payment-symbol">↗</div>
              <div>
                <p className="field-label">PAYMENT METHOD</p>
                <h3>CASH ON DELIVERY</h3>
                <p>Pay when your order arrives.</p>
              </div>
              <span className="payment-check">✓</span>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? 'PROCESSING YOUR ORDER...' : 'CONFIRM YOUR ORDER'}
              <span>{loading ? '...' : '↗'}</span>
            </button>

            <p className="form-note">
              BY CONFIRMING, YOU AGREE TO BE CONTACTED ABOUT YOUR ORDER.
            </p>
          </form>

          <aside className="summary-section">
            <div className="summary-top">
              <div className="section-heading">
                <span className="section-index">02</span>
                <div>
                  <p className="eyebrow">THE PIECES YOU CHOSE</p>
                  <h2>YOUR SELECTION</h2>
                </div>
              </div>

              <span className="item-count">
                {items.length.toString().padStart(2, '0')} ITEMS
              </span>
            </div>

            <div className="summary-items">
              {items.map(item => (
                <article className="product-row" key={item.id}>
                  <div className="product-image">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} />
                    ) : (
                      <span>TUNOVA</span>
                    )}
                  </div>

                  <div className="product-information">
                    <h3>{item.name}</h3>
                    <p>SIZE / {item.size}</p>
                    <p>COLOR / {item.color}</p>
                    <p>QUANTITY / {item.quantity}</p>
                  </div>

                  <p className="product-price">
                    {(Number(item.price) * item.quantity).toFixed(3)}
                    <small> DT</small>
                  </p>
                </article>
              ))}
            </div>

            <div className="total-area">
              <div className="total-line">
                <span>SUBTOTAL</span>
                <span>{total.toFixed(3)} DT</span>
              </div>
              <div className="total-line">
                <span>PAYMENT</span>
                <span>CASH ON DELIVERY</span>
              </div>

              <div className="grand-total">
                <span>TOTAL AMOUNT</span>
                <h2>{total.toFixed(3)} <small>DT</small></h2>
              </div>
            </div>

            <div className="summary-footer">
              <span>✦</span>
              YOUR STYLE. YOUR RULES.
            </div>
          </aside>
        </div>
      )}

      <footer className="checkout-footer">
        <span>TUNOVA © 2026</span>
        <span>MOVE BEYOND THE ORDINARY.</span>
        <span>MADE TO STAND OUT.</span>
      </footer>
    </main>
  )
}

const styles = `
  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    background: #080707;
  }

  .mafia-checkout,
  .mafia-success,
  .mafia-loading {
    --black: #080707;
    --wine: #350810;
    --burgundy: #650d1b;
    --red: #861429;
    --ivory: #f3ece2;
    --muted: #aaa098;
    --sand: #c6b7a2;
    min-height: 100vh;
    background: var(--black);
    color: var(--ivory);
    font-family: "DM Sans", sans-serif;
    position: relative;
    overflow: hidden;
  }

  .mafia-checkout {
    padding: 30px 7% 35px;
  }

  .ambient-glow,
  .success-glow {
    position: absolute;
    width: 600px;
    height: 600px;
    background: var(--burgundy, #650d1b);
    opacity: .15;
    filter: blur(150px);
    border-radius: 50%;
    pointer-events: none;
    top: 250px;
    right: -400px;
  }

  .checkout-nav {
    max-width: 1350px;
    margin: auto;
    min-height: 55px;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    align-items: center;
    border-bottom: 1px solid rgba(243,236,226,.16);
    padding-bottom: 22px;
    position: relative;
    z-index: 1;
  }

  .brand {
    color: var(--ivory, #f3ece2);
    text-decoration: none;
    font-family: "Cormorant Garamond", serif;
    font-size: 37px;
    font-weight: 700;
    letter-spacing: 5px;
  }

  .brand span,
  .hero-heading h1 span,
  .empty-state h2 span {
    color: #861429;
  }

  .secure-label {
    text-align: center;
    color: #b9aa9b;
    font-size: 9px;
    letter-spacing: 3px;
  }

  .secure-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: #861429;
    border-radius: 50%;
    margin-right: 9px;
    box-shadow: 0 0 12px #861429;
  }

  .back-link {
    justify-self: end;
    color: #c6b7a2;
    text-decoration: none;
    font-size: 9px;
    letter-spacing: 2px;
    transition: .3s;
  }

  .back-link:hover { color: white; }

  .hero-heading {
    text-align: center;
    padding: 85px 0 75px;
    position: relative;
    z-index: 1;
  }

  .eyebrow,
  .field-label {
    color: #b69d8b;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 4px;
  }

  .hero-heading h1 {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(85px, 13vw, 155px);
    line-height: .8;
    font-weight: 600;
    letter-spacing: -5px;
    margin: 28px 0;
  }

  .heading-line {
    width: 45px;
    height: 2px;
    background: #861429;
    margin: 35px auto;
  }

  .hero-description {
    color: #aaa098;
    font-size: 9px;
    letter-spacing: 3px;
  }

  .checkout-layout {
    max-width: 1120px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1.05fr .95fr;
    gap: 75px;
    position: relative;
    z-index: 1;
    animation: fadeUp .7s ease both;
  }

  .section-heading {
    display: flex;
    align-items: center;
    gap: 17px;
    margin-bottom: 37px;
  }

  .section-index {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(198,183,162,.3);
    color: #c6b7a2;
    font-family: "Cormorant Garamond", serif;
    font-size: 20px;
  }

  .section-heading .eyebrow {
    margin: 0 0 7px;
    font-size: 8px;
  }

  .section-heading h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: 1px;
    margin: 0;
  }

  .form-fields {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .field label {
    display: block;
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 2px;
    margin-bottom: 11px;
  }

  .field input,
  .field textarea {
    width: 100%;
    padding: 17px 16px;
    background: #100d0e;
    color: #f3ece2;
    border: 1px solid rgba(198,183,162,.2);
    border-radius: 0;
    outline: none;
    font-family: "DM Sans", sans-serif;
    font-size: 12px;
    transition: border-color .3s, background .3s;
  }

  .field input:focus,
  .field textarea:focus {
    border-color: #861429;
    background: #160d10;
  }

  .field input::placeholder,
  .field textarea::placeholder {
    color: #716a65;
  }

  .field textarea {
    min-height: 105px;
    resize: vertical;
  }

  .payment-box {
    display: flex;
    align-items: center;
    gap: 17px;
    padding: 23px;
    margin-top: 30px;
    border: 1px solid rgba(198,183,162,.23);
    background: linear-gradient(110deg, #180e11, #100d0e);
  }

  .payment-symbol {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border: 1px solid #650d1b;
    color: #c6b7a2;
    font-size: 20px;
  }

  .payment-box .field-label { margin: 0 0 7px; }

  .payment-box h3 {
    font-family: "Cormorant Garamond", serif;
    font-size: 21px;
    letter-spacing: 1px;
    margin: 0 0 5px;
  }

  .payment-box p:last-of-type {
    color: #aaa098;
    font-size: 10px;
    margin: 0;
  }

  .payment-check {
    margin-left: auto;
    color: #b69d8b;
    font-size: 18px;
  }

  .submit-button,
  .primary-button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 21px 23px;
    margin-top: 22px;
    border: 1px solid #650d1b;
    background: #650d1b;
    color: #f3ece2;
    text-decoration: none;
    cursor: pointer;
    font-family: "DM Sans", sans-serif;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 3px;
    transition: .3s;
  }

  .submit-button:hover:not(:disabled),
  .primary-button:hover {
    background: #861429;
    border-color: #861429;
    transform: translateY(-3px);
  }

  .submit-button:disabled {
    opacity: .5;
    cursor: wait;
  }

  .submit-button span,
  .primary-button span {
    font-size: 17px;
  }

  .form-note {
    color: #77716c;
    font-size: 8px;
    letter-spacing: 1.5px;
    line-height: 1.8;
    margin-top: 17px;
  }

  .error-message {
    margin-top: 20px;
    padding: 15px;
    border: 1px solid #861429;
    color: #f3ece2;
    background: rgba(101,13,27,.12);
    font-size: 11px;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .summary-section {
    padding: 30px;
    background: #100d0e;
    border: 1px solid rgba(198,183,162,.2);
    height: fit-content;
  }

  .summary-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .summary-top .section-heading {
    margin-bottom: 15px;
  }

  .item-count {
    color: #a88b75;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .summary-items {
    border-top: 1px solid rgba(243,236,226,.12);
  }

  .product-row {
    display: grid;
    grid-template-columns: 88px 1fr auto;
    gap: 15px;
    padding: 20px 0;
    border-bottom: 1px solid rgba(243,236,226,.12);
    align-items: start;
  }

  .product-image {
    width: 88px;
    height: 110px;
    background: #201619;
    display: grid;
    place-items: center;
    overflow: hidden;
    color: #c6b7a2;
    font-family: "Cormorant Garamond", serif;
    letter-spacing: 2px;
    font-size: 12px;
  }

  .product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform .5s;
  }

  .product-image:hover img { transform: scale(1.07); }

  .product-information h3 {
    font-family: "Cormorant Garamond", serif;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: .5px;
    margin: 0 0 10px;
  }

  .product-information p {
    color: #aaa098;
    font-size: 8px;
    letter-spacing: 1.5px;
    line-height: 1.8;
    margin: 0;
  }

  .product-price {
    color: #e7d8c3;
    font-size: 11px;
    white-space: nowrap;
    margin: 3px 0;
  }

  .product-price small {
    color: #a88b75;
    font-size: 8px;
  }

  .total-area { padding-top: 25px; }

  .total-line {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    color: #aaa098;
    font-size: 9px;
    letter-spacing: 1.5px;
    margin-bottom: 17px;
  }

  .total-line span:last-child {
    color: #e7d8c3;
    text-align: right;
  }

  .grand-total {
    border-top: 1px solid rgba(198,183,162,.3);
    padding-top: 22px;
    margin-top: 20px;
  }

  .grand-total > span {
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 3px;
  }

  .grand-total h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: 48px;
    font-weight: 600;
    margin: 9px 0 0;
  }

  .grand-total h2 small {
    color: #a88b75;
    font-family: "DM Sans", sans-serif;
    font-size: 11px;
    letter-spacing: 2px;
  }

  .summary-footer {
    border-top: 1px solid rgba(243,236,226,.12);
    margin-top: 23px;
    padding-top: 20px;
    color: #81766d;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .summary-footer span {
    color: #861429;
    margin-right: 8px;
  }

  .checkout-footer {
    max-width: 1350px;
    margin: 90px auto 0;
    padding-top: 22px;
    border-top: 1px solid rgba(243,236,226,.13);
    display: flex;
    justify-content: space-between;
    gap: 15px;
    color: #81766d;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .empty-state {
    max-width: 650px;
    margin: 0 auto 80px;
    padding: 65px 25px;
    border: 1px solid rgba(198,183,162,.2);
    background: #100d0e;
    text-align: center;
    position: relative;
    z-index: 1;
  }

  .empty-state h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(38px, 7vw, 65px);
    font-weight: 600;
  }

  .empty-state > p:not(.eyebrow) {
    color: #aaa098;
    font-size: 9px;
    letter-spacing: 2px;
  }

  .empty-state .primary-button {
    width: fit-content;
    margin: 30px auto 0;
  }

  .mafia-success {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 45px 20px;
    text-align: center;
  }

  .success-glow {
    top: -300px;
    right: -200px;
  }

  .success-content {
    width: 100%;
    max-width: 700px;
    position: relative;
    z-index: 1;
    animation: fadeUp .8s ease both;
  }

  .success-content .brand {
    display: inline-block;
    margin-bottom: 65px;
  }

  .success-icon {
    width: 65px;
    height: 65px;
    display: grid;
    place-items: center;
    border: 1px solid #861429;
    border-radius: 50%;
    color: #f3ece2;
    font-size: 25px;
    margin: 30px auto;
  }

  .success-overline {
    color: #b69d8b;
    font-size: 9px;
    letter-spacing: 5px;
  }

  .success-title {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(75px, 13vw, 135px);
    line-height: .85;
    font-weight: 600;
    letter-spacing: -3px;
    margin: 22px 0;
  }

  .success-title span { color: #861429; }

  .success-description {
    color: #aaa098;
    font-size: 10px;
    letter-spacing: 2px;
    line-height: 2.2;
    margin: 25px 0 35px;
  }

  .reference-card {
    max-width: 480px;
    margin: auto;
    padding: 28px;
    background: #100d0e;
    border: 1px solid rgba(198,183,162,.23);
    text-align: left;
  }

  .reference-card .field-label { margin: 0 0 15px; }

  .reference-value {
    font-size: 13px;
    line-height: 1.8;
    overflow-wrap: anywhere;
  }

  .outline-button {
    padding: 13px 18px;
    border: 1px solid #650d1b;
    background: transparent;
    color: #f3ece2;
    cursor: pointer;
    font-size: 8px;
    letter-spacing: 2px;
    transition: .3s;
  }

  .outline-button:hover { background: #650d1b; }

  .payment-confirmation {
    max-width: 480px;
    margin: 14px auto 0;
    padding: 22px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 1px solid rgba(198,183,162,.18);
    text-align: left;
  }

  .payment-confirmation .field-label { margin: 0 0 8px; }

  .payment-value {
    font-size: 11px;
    letter-spacing: 2px;
  }

  .payment-currency {
    color: #c6b7a2;
    font-size: 11px;
  }

  .success-content > .primary-button {
    max-width: 480px;
    margin: 25px auto 0;
  }

  .footer-note {
    margin-top: 65px;
    color: #81766d;
    font-size: 8px;
    letter-spacing: 3px;
  }

  .mafia-loading {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 15px;
  }

  .mafia-loading h1 {
    font-family: "Cormorant Garamond", serif;
    font-size: 48px;
    letter-spacing: 8px;
  }

  .mafia-loading h1 span { color: #861429; }

  .mafia-loading p {
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 4px;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media(max-width: 850px) {
    .checkout-layout {
      grid-template-columns: 1fr;
      gap: 55px;
      max-width: 620px;
    }

    .hero-heading { padding: 70px 0 60px; }
    .summary-section { padding: 25px; }
  }

  @media(max-width: 550px) {
    .mafia-checkout { padding: 20px 5% 25px; }

    .checkout-nav {
      grid-template-columns: 1fr auto;
      row-gap: 14px;
    }

    .brand { font-size: 29px; }
    .secure-label { display: none; }
    .back-link { font-size: 8px; }

    .hero-heading { padding: 70px 0 50px; }
    .hero-heading h1 { letter-spacing: -3px; }

    .section-heading h2 { font-size: 23px; }
    .section-index { width: 37px; height: 37px; }

    .summary-section { padding: 18px; }
    .product-row {
      grid-template-columns: 68px 1fr auto;
      gap: 11px;
    }

    .product-image { width: 68px; height: 90px; }
    .product-information h3 { font-size: 19px; }
    .product-price { font-size: 10px; }

    .checkout-footer {
      flex-direction: column;
      text-align: center;
      margin-top: 60px;
    }

    .success-content .brand { margin-bottom: 50px; }
    .reference-card { padding: 20px; }
    .payment-confirmation { padding: 18px 20px; }
  }

  @media(prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: .01ms !important;
      transition-duration: .01ms !important;
    }
  }
`
