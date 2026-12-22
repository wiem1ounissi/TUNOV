
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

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

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('the-unknown-cart')

      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setItems(parsed)
      }
    } catch {
      setItems([])
    } finally {
      setLoaded(true)
    }
  }, [])

  function saveCart(updated: CartItem[]) {
    setItems(updated)
    localStorage.setItem('the-unknown-cart', JSON.stringify(updated))
  }

  function changeQuantity(id: string, amount: number) {
    const updated = items.map(item => {
      if (item.id !== id) return item

      return {
        ...item,
        quantity: Math.max(
          1,
          Math.min(Number(item.stock), Number(item.quantity) + amount)
        ),
      }
    })

    saveCart(updated)
  }

  function removeItem(id: string) {
    saveCart(items.filter(item => item.id !== id))
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  )

  if (!loaded) {
    return (
      <main className="loading-page">
        <p>THE UNKNOWN</p>
        <span>LOADING YOUR SELECTION...</span>
        <style jsx>{`
          .loading-page {
            min-height: 100vh;
            background: #030303;
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 15px;
            letter-spacing: 4px;
          }
          .loading-page p {
            font-family: Anton, sans-serif;
            font-size: 30px;
          }
          .loading-page span {
            font-size: 10px;
            color: #888;
          }
        `}</style>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <style jsx>{`
        .cart-page {
          min-height: 100vh;
          padding: 30px 5% 90px;
          background: #030303;
          color: white;
          position: relative;
          isolation: isolate;
          overflow: hidden;
        }

        .cart-page::before {
          content: "";
          position: fixed;
          inset: -20%;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 15% 20%, rgba(255,255,255,.10), transparent 35%),
            radial-gradient(ellipse at 85% 70%, rgba(190,190,190,.07), transparent 35%),
            radial-gradient(ellipse at 50% 50%, rgba(255,255,255,.025), transparent 55%);
          filter: blur(45px);
          animation: galaxy 18s ease-in-out infinite alternate;
        }

        @keyframes galaxy {
          from { transform: translate(-2%, -1%) scale(1); }
          to { transform: translate(2%, 2%) scale(1.1); }
        }

        .cart-nav {
          max-width: 1150px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 23px;
          border-bottom: 1px solid #292929;
        }

        .cart-nav a {
          color: white;
          text-decoration: none;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .logo {
          font-family: Anton, sans-serif;
          font-size: 20px !important;
          letter-spacing: 4px !important;
        }

        .cart-heading {
          text-align: center;
          padding: 90px 15px 70px;
        }

        .cart-kicker {
          color: #999;
          font-size: 10px;
          letter-spacing: 7px;
          margin-bottom: 20px;
        }

        .cart-title {
          font-family: Anton, sans-serif;
          font-size: clamp(55px, 10vw, 115px);
          line-height: 1;
          letter-spacing: 2px;
          margin: 0;
        }

        .cart-line {
          width: 55px;
          height: 1px;
          background: white;
          margin: 28px auto;
        }

        .cart-subtitle {
          color: #777;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .cart-content {
          max-width: 1050px;
          margin: auto;
        }

        .cart-label {
          display: flex;
          justify-content: space-between;
          color: #777;
          font-size: 10px;
          letter-spacing: 3px;
          padding: 15px 0;
          border-bottom: 1px solid #333;
        }

        .cart-item {
          display: grid;
          grid-template-columns: 230px 1fr;
          gap: 38px;
          padding: 30px 0;
          border-bottom: 1px solid #292929;
          animation: itemAppear .5s ease both;
        }

        @keyframes itemAppear {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .cart-image {
          width: 100%;
          height: 275px;
          background: #101010;
          border: 1px solid #292929;
          overflow: hidden;
        }

        .cart-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .6s ease;
        }

        .cart-image:hover img {
          transform: scale(1.06);
        }

        .image-placeholder {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #555;
          font-family: Anton, sans-serif;
          font-size: 20px;
          letter-spacing: 3px;
        }

        .cart-info {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .product-tag {
          color: #777;
          font-size: 9px;
          letter-spacing: 4px;
          margin-bottom: 12px;
        }

        .product-name {
          font-family: Anton, sans-serif;
          font-size: clamp(30px, 4vw, 45px);
          margin: 0 0 15px;
          text-transform: uppercase;
        }

        .product-details {
          color: #888;
          font-size: 11px;
          letter-spacing: 2px;
          margin-bottom: 20px;
        }

        .product-price {
          font-size: 16px;
          letter-spacing: 1px;
        }

        .cart-actions {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-top: 25px;
          flex-wrap: wrap;
        }

        .qty-btn {
          width: 36px;
          height: 36px;
          background: transparent;
          border: 1px solid #555;
          color: white;
          cursor: pointer;
          font-size: 18px;
          transition: .3s;
        }

        .qty-btn:hover:not(:disabled) {
          background: white;
          color: black;
        }

        .qty-btn:disabled {
          opacity: .25;
          cursor: not-allowed;
        }

        .qty-number {
          min-width: 22px;
          text-align: center;
        }

        .remove-btn {
          background: none;
          border: none;
          color: #888;
          cursor: pointer;
          font-size: 10px;
          letter-spacing: 2px;
          margin-left: 15px;
          text-decoration: underline;
        }

        .remove-btn:hover {
          color: white;
        }

        .subtotal {
          color: #777;
          font-size: 11px;
          letter-spacing: 1px;
          margin-top: 22px;
        }

        .cart-summary {
          max-width: 1050px;
          margin: 55px auto 0;
          display: flex;
          justify-content: flex-end;
        }

        .summary-inner {
          width: 100%;
          max-width: 390px;
          border-top: 1px solid #555;
          padding-top: 25px;
        }

        .total-label {
          color: #888;
          font-size: 10px;
          letter-spacing: 4px;
        }

        .total-price {
          font-family: Anton, sans-serif;
          font-size: 48px;
          margin: 10px 0 25px;
        }

        .checkout-btn {
          display: block;
          width: 100%;
          padding: 19px;
          background: white;
          color: black !important;
          text-align: center;
          text-decoration: none;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 3px;
          transition: .3s;
          box-sizing: border-box;
        }

        .checkout-btn:hover {
          background: #aaa;
          letter-spacing: 4px;
        }

        .empty-cart {
          max-width: 650px;
          margin: 0 auto;
          padding: 65px 20px 100px;
          text-align: center;
          border: 1px solid #292929;
          background: rgba(255,255,255,.015);
        }

        .empty-kicker {
          color: #888;
          font-size: 10px;
          letter-spacing: 5px;
        }

        .empty-cart h2 {
          font-family: Anton, sans-serif;
          font-size: clamp(35px, 7vw, 55px);
          margin: 20px 0;
        }

        .empty-cart p {
          color: #888;
          font-size: 12px;
          letter-spacing: 1px;
          margin-bottom: 30px;
        }

        .continue-btn {
          display: inline-block;
          border: 1px solid white;
          padding: 17px 28px;
          color: white;
          text-decoration: none;
          font-size: 10px;
          letter-spacing: 3px;
          transition: .3s;
        }

        .continue-btn:hover {
          background: white;
          color: black;
        }

        .cart-footer {
          max-width: 1150px;
          margin: 75px auto 0;
          padding-top: 20px;
          border-top: 1px solid #222;
          text-align: center;
          color: #555;
          font-size: 9px;
          letter-spacing: 4px;
        }

        @media(max-width: 700px) {
          .cart-heading {
            padding: 65px 10px 50px;
          }

          .cart-item {
            grid-template-columns: 120px 1fr;
            gap: 17px;
          }

          .cart-image {
            height: 175px;
          }

          .product-name {
            font-size: 25px;
          }

          .product-details {
            font-size: 9px;
            line-height: 1.8;
          }

          .cart-actions {
            gap: 8px;
          }

          .remove-btn {
            margin-left: 0;
          }

          .cart-summary {
            margin-top: 40px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .cart-page::before,
          .cart-item {
            animation: none;
          }
        }
      `}</style>

      <header className="cart-nav">
        <Link href="/" className="logo">THE UNKNOWN</Link>
        <Link href="/">← CONTINUE SHOPPING</Link>
      </header>

      <section className="cart-heading">
        <p className="cart-kicker">YOUR SELECTION</p>
        <h1 className="cart-title">SHOPPING CART.</h1>
        <div className="cart-line" />
        <p className="cart-subtitle">
          THE UNKNOWN — YOUR PICKS, YOUR STYLE.
        </p>
      </section>

      {items.length === 0 ? (
        <div className="empty-cart">
          <p className="empty-kicker">NOTHING HERE YET</p>
          <h2>YOUR CART IS EMPTY.</h2>
          <p>DISCOVER THE LATEST PIECES FROM THE UNKNOWN.</p>
          <Link href="/" className="continue-btn">
            EXPLORE COLLECTION ↗
          </Link>
        </div>
      ) : (
        <>
          <section className="cart-content">
            <div className="cart-label">
              <span>PRODUCT DETAILS</span>
              <span>{items.length} ITEM(S)</span>
            </div>

            {items.map(item => (
              <article className="cart-item" key={item.id}>
                <div className="cart-image">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    <div className="image-placeholder">
                      THE UNKNOWN
                    </div>
                  )}
                </div>

                <div className="cart-info">
                  <p className="product-tag">THE UNKNOWN / COLLECTION</p>

                  <h2 className="product-name">{item.name}</h2>

                  <p className="product-details">
                    SIZE: {item.size} &nbsp; / &nbsp; COLOR: {item.color}
                  </p>

                  <strong className="product-price">
                    {Number(item.price).toFixed(3)} DT
                  </strong>

                  <div className="cart-actions">
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={item.quantity <= 1}
                      onClick={() => changeQuantity(item.id, -1)}
                    >
                      −
                    </button>

                    <strong className="qty-number">
                      {item.quantity}
                    </strong>

                    <button
                      type="button"
                      className="qty-btn"
                      disabled={item.quantity >= item.stock}
                      onClick={() => changeQuantity(item.id, 1)}
                    >
                      +
                    </button>

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeItem(item.id)}
                    >
                      REMOVE ITEM
                    </button>
                  </div>

                  <p className="subtotal">
                    SUBTOTAL: {(Number(item.price) * item.quantity).toFixed(3)} DT
                  </p>
                </div>
              </article>
            ))}
          </section>

          <section className="cart-summary">
            <div className="summary-inner">
              <p className="total-label">TOTAL AMOUNT</p>
              <h2 className="total-price">
                {total.toFixed(3)} DT
              </h2>

              <Link href="/checkout" className="checkout-btn">
                PROCEED TO CHECKOUT →
              </Link>
            </div>
          </section>
        </>
      )}

      <footer className="cart-footer">
        UNKNOWN BY DESIGN. UNFORGETTABLE BY NATURE.
      </footer>
    </main>
  )
}
