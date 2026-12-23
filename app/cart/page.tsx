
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
      <main className="cart-loading">
        <h1>TUNOVA<span>.</span></h1>
        <p>PREPARING YOUR SELECTION...</p>
        <style jsx>{styles}</style>
      </main>
    )
  }

  return (
    <main className="mafia-cart">
      <style jsx>{styles}</style>

      <div className="cart-glow" />

      <header className="cart-nav">
        <Link href="/" className="brand">
          TUNOVA<span>.</span>
        </Link>

        <div className="nav-center">
          <span className="nav-dot" />
          YOUR SELECTION
        </div>

        <Link href="/" className="back-link">
          ← CONTINUE SHOPPING
        </Link>
      </header>

      <section className="cart-hero">
        <p className="eyebrow">THE PIECES YOU CHOSE / 001</p>

        <h1>
          SHOPPING <span>CART.</span>
        </h1>

        <div className="hero-line" />

        <p className="hero-subtitle">
          YOUR PICKS. YOUR STYLE. YOUR RULES.
        </p>
      </section>

      {items.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-symbol">✳</div>

          <p className="eyebrow">NOTHING HERE YET</p>

          <h2>
            YOUR CART IS <span>EMPTY.</span>
          </h2>

          <p className="empty-description">
            THE NEXT PIECE THAT DEFINES YOUR STYLE IS WAITING.
          </p>

          <Link href="/" className="primary-button">
            EXPLORE COLLECTION <span>↗</span>
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-products">
            <div className="products-heading">
              <div>
                <p className="eyebrow">YOUR COLLECTION</p>
                <h2>SELECTED PIECES</h2>
              </div>

              <span className="item-count">
                {items.length.toString().padStart(2, '0')} ITEMS
              </span>
            </div>

            {items.map((item, index) => (
              <article className="cart-product" key={item.id}>
                <div className="product-image">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    <span>TUNOVA</span>
                  )}

                  <div className="image-index">
                    {(index + 1).toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="product-info">
                  <p className="product-tag">TUNOVA / COLLECTION</p>

                  <h2>{item.name}</h2>

                  <div className="product-variants">
                    <span>SIZE / {item.size}</span>
                    <span>COLOR / {item.color}</span>
                  </div>

                  <p className="unit-price">
                    UNIT PRICE / {Number(item.price).toFixed(3)} DT
                  </p>

                  <div className="product-bottom">
                    <div className="quantity-control">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() => changeQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() => changeQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-button"
                      onClick={() => removeItem(item.id)}
                    >
                      REMOVE <span>×</span>
                    </button>
                  </div>
                </div>

                <div className="product-total">
                  <span>SUBTOTAL</span>
                  <strong>
                    {(Number(item.price) * item.quantity).toFixed(3)}
                    <small> DT</small>
                  </strong>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <p className="eyebrow">YOUR ORDER / 002</p>
            <h2>ORDER SUMMARY</h2>

            <div className="summary-row">
              <span>SELECTED PIECES</span>
              <span>{items.length.toString().padStart(2, '0')}</span>
            </div>

            <div className="summary-row">
              <span>TOTAL QUANTITY</span>
              <span>
                {items.reduce((sum, item) => sum + Number(item.quantity), 0)}
              </span>
            </div>

            <div className="summary-divider" />

            <p className="total-label">TOTAL AMOUNT</p>

            <h3 className="total-price">
              {total.toFixed(3)}
              <small> DT</small>
            </h3>

            <p className="summary-note">
              PAYMENT METHOD: CASH ON DELIVERY
            </p>

            <Link href="/checkout" className="checkout-button">
              PROCEED TO CHECKOUT <span>↗</span>
            </Link>

            <Link href="/" className="continue-link">
              ← CONTINUE EXPLORING
            </Link>

            <div className="summary-bottom">
              <span>✦</span>
              MADE TO STAND OUT.
            </div>
          </aside>
        </div>
      )}

      <footer className="cart-footer">
        <span>TUNOVA © 2026</span>
        <span>MOVE BEYOND THE ORDINARY.</span>
        <span>YOUR STYLE. YOUR RULES.</span>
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

  .mafia-cart,
  .cart-loading {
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

  .mafia-cart {
    padding: 30px 7% 35px;
  }

  .cart-glow {
    position: absolute;
    width: 650px;
    height: 650px;
    top: 300px;
    right: -450px;
    background: #650d1b;
    opacity: .14;
    filter: blur(150px);
    border-radius: 50%;
    pointer-events: none;
  }

  .cart-nav {
    max-width: 1350px;
    margin: auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 22px;
    border-bottom: 1px solid rgba(243,236,226,.15);
    position: relative;
    z-index: 1;
  }

  .brand {
    color: #f3ece2;
    text-decoration: none;
    font-family: "Cormorant Garamond", serif;
    font-size: 37px;
    font-weight: 700;
    letter-spacing: 5px;
  }

  .brand span,
  .cart-hero h1 span {
    color: #861429;
  }

  .nav-center {
    color: #b69d8b;
    font-size: 8px;
    letter-spacing: 3px;
  }

  .nav-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 9px;
    background: #861429;
    border-radius: 50%;
    box-shadow: 0 0 12px #861429;
  }

  .back-link {
    color: #c6b7a2;
    text-decoration: none;
    font-size: 9px;
    letter-spacing: 2px;
    transition: .3s;
  }

  .back-link:hover { color: white; }

  .cart-hero {
    padding: 95px 15px 75px;
    text-align: center;
    position: relative;
    z-index: 1;
  }

  .eyebrow {
    color: #b69d8b;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 4px;
  }

  .cart-hero h1 {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(75px, 12vw, 145px);
    font-weight: 600;
    letter-spacing: -4px;
    line-height: .85;
    margin: 27px 0;
  }

  .hero-line {
    width: 45px;
    height: 2px;
    margin: 35px auto;
    background: #861429;
  }

  .hero-subtitle {
    color: #aaa098;
    font-size: 9px;
    letter-spacing: 3px;
  }

  .cart-layout {
    max-width: 1150px;
    margin: auto;
    display: grid;
    grid-template-columns: 1.5fr .75fr;
    gap: 65px;
    align-items: start;
    position: relative;
    z-index: 1;
    animation: fadeUp .7s ease both;
  }

  .products-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 20px;
    border-bottom: 1px solid rgba(243,236,226,.18);
  }

  .products-heading .eyebrow {
    margin: 0 0 8px;
    font-size: 8px;
  }

  .products-heading h2,
  .cart-summary > h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: 29px;
    font-weight: 600;
    letter-spacing: 1px;
    margin: 0;
  }

  .item-count {
    color: #a88b75;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .cart-product {
    display: grid;
    grid-template-columns: 190px minmax(0, 1fr);
    gap: 27px;
    padding: 27px 0;
    border-bottom: 1px solid rgba(243,236,226,.13);
    position: relative;
    animation: fadeUp .6s ease both;
  }

  .product-image {
    height: 240px;
    background: #151012;
    border: 1px solid rgba(198,183,162,.15);
    overflow: hidden;
    display: grid;
    place-items: center;
    position: relative;
    color: #c6b7a2;
    font-family: "Cormorant Garamond", serif;
    font-size: 16px;
    letter-spacing: 4px;
  }

  .product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform .8s;
  }

  .product-image:hover img { transform: scale(1.08); }

  .image-index {
    position: absolute;
    left: 10px;
    bottom: 10px;
    padding: 6px 9px;
    background: rgba(8,7,7,.8);
    color: #f3ece2;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .product-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
  }

  .product-tag {
    color: #a88b75;
    font-size: 8px;
    letter-spacing: 3px;
    margin: 0 0 12px;
  }

  .product-info h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(30px, 3.5vw, 43px);
    font-weight: 600;
    letter-spacing: 0;
    text-transform: uppercase;
    line-height: 1;
    margin: 0 0 17px;
    overflow-wrap: anywhere;
  }

  .product-variants {
    display: flex;
    flex-wrap: wrap;
    gap: 13px;
    color: #aaa098;
    font-size: 8px;
    letter-spacing: 1.5px;
  }

  .unit-price {
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 1.5px;
    margin: 17px 0 0;
  }

  .product-bottom {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 23px;
    flex-wrap: wrap;
  }

  .quantity-control {
    display: flex;
    align-items: center;
    border: 1px solid rgba(198,183,162,.28);
  }

  .quantity-control button {
    width: 35px;
    height: 35px;
    background: transparent;
    color: #f3ece2;
    border: none;
    cursor: pointer;
    font-size: 17px;
    transition: .3s;
  }

  .quantity-control button:hover:not(:disabled) {
    background: #650d1b;
  }

  .quantity-control button:disabled {
    opacity: .25;
    cursor: not-allowed;
  }

  .quantity-control span {
    min-width: 30px;
    text-align: center;
    font-size: 11px;
  }

  .remove-button {
    padding: 8px 0;
    border: none;
    background: none;
    color: #a88b75;
    font-size: 8px;
    letter-spacing: 2px;
    cursor: pointer;
    transition: .3s;
  }

  .remove-button span {
    color: #861429;
    font-size: 15px;
    margin-left: 4px;
  }

  .remove-button:hover { color: white; }

  .product-total {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: -8px;
  }

  .product-total > span {
    color: #81766d;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .product-total strong {
    color: #e7d8c3;
    font-size: 13px;
    font-weight: 500;
  }

  .product-total small {
    color: #a88b75;
    font-size: 9px;
  }

  .cart-summary {
    padding: 30px;
    background: #100d0e;
    border: 1px solid rgba(198,183,162,.22);
    position: sticky;
    top: 30px;
  }

  .cart-summary > .eyebrow {
    margin: 0 0 10px;
    font-size: 8px;
  }

  .cart-summary > h2 { margin-bottom: 30px; }

  .summary-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 18px 0;
    color: #aaa098;
    font-size: 8px;
    letter-spacing: 1.5px;
  }

  .summary-row span:last-child { color: #f3ece2; }

  .summary-divider {
    height: 1px;
    background: rgba(198,183,162,.3);
    margin: 27px 0;
  }

  .total-label {
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 3px;
  }

  .total-price {
    font-family: "Cormorant Garamond", serif;
    font-size: 49px;
    font-weight: 600;
    margin: 12px 0;
    white-space: nowrap;
  }

  .total-price small {
    color: #a88b75;
    font-family: "DM Sans", sans-serif;
    font-size: 12px;
    letter-spacing: 2px;
  }

  .summary-note {
    color: #81766d;
    font-size: 8px;
    letter-spacing: 1.5px;
    line-height: 1.8;
  }

  .checkout-button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 19px;
    margin-top: 25px;
    background: #650d1b;
    border: 1px solid #650d1b;
    color: #f3ece2;
    text-decoration: none;
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 2px;
    transition: .3s;
  }

  .checkout-button:hover {
    background: #861429;
    border-color: #861429;
    transform: translateY(-3px);
  }

  .checkout-button span { font-size: 16px; }

  .continue-link {
    display: block;
    margin-top: 20px;
    color: #b69d8b;
    text-align: center;
    text-decoration: none;
    font-size: 8px;
    letter-spacing: 2px;
    transition: .3s;
  }

  .continue-link:hover { color: white; }

  .summary-bottom {
    border-top: 1px solid rgba(243,236,226,.12);
    margin-top: 25px;
    padding-top: 20px;
    color: #81766d;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .summary-bottom span {
    color: #861429;
    margin-right: 8px;
  }

  .empty-cart {
    max-width: 650px;
    margin: 0 auto 80px;
    padding: 70px 25px;
    background: #100d0e;
    border: 1px solid rgba(198,183,162,.2);
    text-align: center;
    position: relative;
    z-index: 1;
  }

  .empty-symbol {
    font-size: 37px;
    color: #861429;
    margin-bottom: 25px;
  }

  .empty-cart .eyebrow { font-size: 8px; }

  .empty-cart h2 {
    font-family: "Cormorant Garamond", serif;
    font-size: clamp(38px, 7vw, 65px);
    font-weight: 600;
    line-height: 1;
    margin: 22px 0;
  }

  .empty-cart h2 span { color: #861429; }

  .empty-description {
    color: #aaa098;
    font-size: 9px;
    letter-spacing: 2px;
    line-height: 2;
  }

  .primary-button {
    display: flex;
    width: fit-content;
    justify-content: space-between;
    align-items: center;
    gap: 25px;
    margin: 30px auto 0;
    padding: 18px 25px;
    background: #650d1b;
    color: #f3ece2;
    text-decoration: none;
    font-size: 9px;
    letter-spacing: 2px;
    transition: .3s;
  }

  .primary-button:hover {
    background: #861429;
    transform: translateY(-3px);
  }

  .cart-footer {
    max-width: 1350px;
    margin: 90px auto 0;
    padding-top: 23px;
    border-top: 1px solid rgba(243,236,226,.13);
    display: flex;
    justify-content: space-between;
    gap: 15px;
    color: #81766d;
    font-size: 8px;
    letter-spacing: 2px;
  }

  .cart-loading {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 15px;
  }

  .cart-loading h1 {
    font-family: "Cormorant Garamond", serif;
    font-size: 48px;
    letter-spacing: 8px;
  }

  .cart-loading h1 span { color: #861429; }

  .cart-loading p {
    color: #c6b7a2;
    font-size: 9px;
    letter-spacing: 4px;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media(max-width: 950px) {
    .cart-layout {
      grid-template-columns: 1fr;
      max-width: 700px;
      gap: 45px;
    }

    .cart-summary { position: static; }
  }

  @media(max-width: 600px) {
    .mafia-cart { padding: 20px 5% 25px; }

    .brand { font-size: 29px; }

    .nav-center { display: none; }

    .back-link { font-size: 8px; }

    .cart-hero { padding: 75px 0 55px; }

    .cart-hero h1 { letter-spacing: -2px; }

    .cart-product {
      grid-template-columns: 115px minmax(0, 1fr);
      gap: 15px;
      padding: 22px 0;
    }

    .product-image { height: 165px; }

    .product-info h2 { font-size: 25px; }

    .product-tag { font-size: 7px; }

    .product-variants {
      flex-direction: column;
      gap: 5px;
    }

    .product-bottom {
      gap: 9px;
      margin-top: 17px;
    }

    .quantity-control button {
      width: 29px;
      height: 31px;
    }

    .quantity-control span { min-width: 24px; }

    .remove-button { font-size: 7px; }

    .product-total {
      grid-column: 2;
      margin-top: -4px;
    }

    .cart-summary { padding: 23px; }

    .cart-footer {
      flex-direction: column;
      text-align: center;
      margin-top: 60px;
    }
  }

  @media(prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: .01ms !important;
      transition-duration: .01ms !important;
    }
  }
`
