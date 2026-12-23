
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Product = {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
}

type Variant = {
  id: string
  size: string
  color: string
  stock: number
}

type CartItem = {
  id: string
  productId: string
  name: string
  price: number
  image_url: string | null
  size: string
  color: string
  quantity: number
  stock: number
}

export default function ProductDetails() {
  const params = useParams()
  const id = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<Variant[]>([])
  const [selectedVariant, setSelectedVariant] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadProduct() {
      const { data: productData, error } = await supabase
        .from('products')
        .select('id, name, description, price, image_url')
        .eq('id', id)
        .eq('is_active', true)
        .single()

      if (error || !productData) {
        setLoading(false)
        return
      }

      setProduct(productData)

      const { data: variantData, error: variantError } = await supabase
        .from('product_variants')
        .select('id, size, color, stock')
        .eq('product_id', id)
        .gt('stock', 0)

      if (!variantError) {
        setVariants(variantData || [])
      }

      setLoading(false)
    }

    if (id) loadProduct()
  }, [id])

  const currentVariant = variants.find(
    variant => variant.id === selectedVariant
  )

  function addToCart() {
    if (!product || !currentVariant) return

    try {
      const saved = localStorage.getItem('the-unknown-cart')
      const cart: CartItem[] = saved ? JSON.parse(saved) : []

      const existingIndex = cart.findIndex(
        item => item.id === currentVariant.id
      )

      if (existingIndex !== -1) {
        const newQuantity = cart[existingIndex].quantity + quantity

        if (newQuantity > currentVariant.stock) {
          setMessage('NOT ENOUGH STOCK AVAILABLE.')
          return
        }

        cart[existingIndex].quantity = newQuantity
        cart[existingIndex].stock = currentVariant.stock
      } else {
        cart.push({
          id: currentVariant.id,
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image_url: product.image_url,
          size: currentVariant.size,
          color: currentVariant.color,
          quantity,
          stock: currentVariant.stock,
        })
      }

      localStorage.setItem('the-unknown-cart', JSON.stringify(cart))
      setMessage('✓ PRODUCT ADDED TO YOUR CART.')
    } catch {
      setMessage('ERROR ADDING PRODUCT TO CART.')
    }
  }

  if (loading) {
    return (
      <main className="product-loading">
        <h1>TUNOVA<span>.</span></h1>
        <p>LOADING YOUR SELECTION...</p>

        <style jsx>{`
          .product-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #080707;
            color: #F3ECE2;
            font-family: 'DM Sans', sans-serif;
          }
          h1 {
            font-family: 'Cormorant Garamond', serif;
            letter-spacing: 8px;
            font-size: 42px;
          }
          h1 span { color: #861429; }
          p {
            color: #C6B7A2;
            font-size: 9px;
            letter-spacing: 4px;
          }
        `}</style>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="not-found">
        <h1>PRODUCT NOT FOUND<span>.</span></h1>
        <Link href="/">← BACK TO STORE</Link>

        <style jsx>{`
          .not-found {
            min-height: 100vh;
            background: #080707;
            color: #F3ECE2;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 25px;
            padding: 25px;
            text-align: center;
            font-family: 'DM Sans', sans-serif;
          }
          h1 {
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(35px, 8vw, 75px);
          }
          h1 span { color: #861429; }
          a {
            color: #C6B7A2;
            font-size: 10px;
            letter-spacing: 3px;
            text-decoration: none;
          }
          a:hover { color: #F3ECE2; }
        `}</style>
      </main>
    )
  }

  return (
    <main className="product-page">
      <style jsx>{`
        .product-page {
          min-height: 100vh;
          padding: 25px 6% 80px;
          background: #080707;
          color: #F3ECE2;
          overflow: hidden;
          position: relative;
          font-family: 'DM Sans', sans-serif;
        }

        .product-page::before {
          content: "";
          position: absolute;
          width: 650px;
          height: 650px;
          top: 150px;
          left: -400px;
          border-radius: 50%;
          background: #650D1B;
          opacity: .17;
          filter: blur(150px);
          pointer-events: none;
        }

        .product-page::after {
          content: "";
          position: absolute;
          width: 500px;
          height: 500px;
          bottom: 0;
          right: -350px;
          border-radius: 50%;
          background: #350810;
          opacity: .22;
          filter: blur(130px);
          pointer-events: none;
        }

        .product-nav {
          max-width: 1250px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 23px;
          border-bottom: 1px solid #302326;
          position: relative;
          z-index: 2;
        }

        .logo {
          color: #F3ECE2;
          font-family: 'Cormorant Garamond', serif;
          font-size: 30px;
          font-weight: 700;
          letter-spacing: 6px;
          text-decoration: none;
        }

        .logo span { color: #861429; }

        .nav-links {
          display: flex;
          gap: 30px;
          align-items: center;
        }

        .nav-links a {
          color: #C6B7A2;
          text-decoration: none;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 2px;
          transition: color .3s;
        }

        .nav-links a:hover { color: #F3ECE2; }

        .product-layout {
          max-width: 1200px;
          margin: 75px auto 0;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          gap: 85px;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .visual-column { position: relative; }

        .image-frame {
          min-height: 600px;
          background:
            radial-gradient(ellipse at center, #350810 0%, #171112 40%, #0D0A0B 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
          border: 1px solid #48232B;
          perspective: 1000px;
          box-shadow: 0 25px 70px #00000070;
        }

        .image-frame::before {
          content: "TUNOVA";
          position: absolute;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(65px, 11vw, 145px);
          font-weight: 700;
          letter-spacing: -7px;
          color: #F3ECE206;
          white-space: nowrap;
          transform: rotate(-90deg);
        }

        .image-frame::after {
          content: "";
          position: absolute;
          inset: 12px;
          border: 1px solid #C6B7A218;
          pointer-events: none;
        }

        .product-image {
          width: 100%;
          height: 600px;
          object-fit: contain;
          position: relative;
          z-index: 1;
          padding: 25px;
          filter: drop-shadow(0 35px 30px #00000099);
          transition: transform .8s cubic-bezier(.2,.8,.2,1);
        }

        .image-frame:hover .product-image {
          transform: scale(1.055) rotateY(-5deg) rotateX(2deg);
        }

        .image-placeholder {
          position: relative;
          z-index: 1;
          color: #C6B7A2;
          font-family: 'Cormorant Garamond', serif;
          font-size: 25px;
          letter-spacing: 7px;
        }

        .image-caption {
          display: flex;
          justify-content: space-between;
          color: #81766D;
          font-size: 8px;
          letter-spacing: 3px;
          margin-top: 15px;
        }

        .product-info { padding: 20px 0; }

        .kicker {
          color: #A52A40;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 5px;
          margin-bottom: 28px;
        }

        .product-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(65px, 7vw, 100px);
          line-height: .88;
          font-weight: 600;
          letter-spacing: -2px;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .product-price {
          font-family: 'Cormorant Garamond', serif;
          font-size: 35px;
          font-weight: 600;
          color: #C6B7A2;
          margin: 28px 0;
          letter-spacing: 1px;
        }

        .description {
          color: #A49A94;
          font-size: 12px;
          line-height: 2;
          max-width: 480px;
          white-space: pre-line;
        }

        .line {
          width: 55px;
          height: 2px;
          background: #861429;
          margin: 30px 0;
        }

        .option-heading {
          color: #C6B7A2;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 15px;
        }

        .variant-list {
          display: grid;
          gap: 10px;
        }

        .variant-button {
          width: 100%;
          padding: 17px 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          border: 1px solid #493037;
          background: #120D0E;
          color: #C6B7A2;
          cursor: pointer;
          text-align: left;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          letter-spacing: 2px;
          transition: .3s;
        }

        .variant-button:hover {
          border-color: #861429;
          background: #1D0D11;
        }

        .variant-button.selected {
          background: #350810;
          border-color: #861429;
          color: #F3ECE2;
          box-shadow: inset 3px 0 #861429;
        }

        .variant-stock {
          font-size: 8px;
          opacity: .7;
          white-space: nowrap;
        }

        .no-stock {
          color: #A49A94;
          font-size: 11px;
          padding: 20px;
          border: 1px solid #493037;
          background: #120D0E;
        }

        .quantity-section { margin-top: 30px; }

        .quantity-control {
          display: inline-flex;
          align-items: center;
          border: 1px solid #493037;
          margin-top: 12px;
          background: #120D0E;
        }

        .quantity-control button {
          width: 48px;
          height: 45px;
          border: 0;
          background: transparent;
          color: #F3ECE2;
          cursor: pointer;
          font-size: 20px;
          transition: .3s;
        }

        .quantity-control button:hover:not(:disabled) {
          background: #650D1B;
        }

        .quantity-control button:disabled {
          opacity: .25;
          cursor: not-allowed;
        }

        .quantity-control strong {
          min-width: 45px;
          text-align: center;
          font-size: 12px;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 22px 0;
          margin-top: 22px;
          border-top: 1px solid #493037;
          border-bottom: 1px solid #493037;
        }

        .total-row span:first-child {
          color: #C6B7A2;
          font-size: 9px;
          letter-spacing: 3px;
        }

        .total-row strong {
          font-family: 'Cormorant Garamond', serif;
          font-size: 27px;
          color: #F3ECE2;
        }

        .add-button {
          width: 100%;
          padding: 21px;
          margin-top: 22px;
          border: 1px solid #650D1B;
          background: #650D1B;
          color: #F3ECE2;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          cursor: pointer;
          transition: .35s;
        }

        .add-button:hover {
          background: #861429;
          border-color: #861429;
          transform: translateY(-3px);
          letter-spacing: 4px;
          box-shadow: 0 10px 30px #650D1B55;
        }

        .add-button:disabled {
          opacity: .4;
          cursor: not-allowed;
          transform: none;
        }

        .feedback {
          margin-top: 18px;
          padding: 15px;
          border: 1px solid #493037;
          background: #120D0E;
          color: #C6B7A2;
          font-size: 10px;
          letter-spacing: 1px;
          line-height: 1.7;
        }

        .feedback.error {
          border-color: #861429;
          color: #FF8997;
        }

        .cart-link {
          display: inline-block;
          margin-top: 15px;
          color: #C6B7A2;
          font-size: 9px;
          letter-spacing: 3px;
          text-decoration: none;
          border-bottom: 1px solid #861429;
          padding-bottom: 5px;
          transition: .3s;
        }

        .cart-link:hover { color: #F3ECE2; }

        .product-footer {
          max-width: 1200px;
          margin: 100px auto 0;
          padding-top: 25px;
          border-top: 1px solid #302326;
          text-align: center;
          color: #81766D;
          font-size: 9px;
          letter-spacing: 4px;
          position: relative;
          z-index: 1;
        }

        @media(max-width: 850px) {
          .product-page { padding: 20px 5% 60px; }
          .product-layout {
            grid-template-columns: 1fr;
            gap: 40px;
            margin-top: 45px;
          }
          .image-frame { min-height: 420px; }
          .product-image { height: 420px; }
          .product-name { font-size: clamp(55px, 13vw, 85px); }
          .product-info { padding: 0; }
          .product-footer { margin-top: 65px; }
        }

        @media(max-width: 480px) {
          .logo { font-size: 22px; letter-spacing: 4px; }
          .nav-links { gap: 15px; }
          .nav-links a { font-size: 8px; }
          .image-frame { min-height: 350px; }
          .product-image { height: 350px; }
          .product-name { letter-spacing: -1px; }
          .variant-button { padding: 15px 12px; }
        }

        @media(prefers-reduced-motion: reduce) {
          .product-image,
          .variant-button,
          .add-button { transition: none; }
        }
      `}</style>

      <header className="product-nav">
        <Link href="/" className="logo">
          TUNOVA<span>.</span>
        </Link>

        <nav className="nav-links">
          <Link href="/">HOME</Link>
          <Link href="/cart">CART ↗</Link>
        </nav>
      </header>

      <section className="product-layout">
        <div className="visual-column">
          <div className="image-frame">
            {product.image_url ? (
              <img
                className="product-image"
                src={product.image_url}
                alt={product.name}
              />
            ) : (
              <span className="image-placeholder">TUNOVA</span>
            )}
          </div>

          <div className="image-caption">
            <span>TUNOVA / COLLECTION</span>
            <span>01 — 01</span>
          </div>
        </div>

        <div className="product-info">
          <p className="kicker">TUNOVA / PRODUCT DETAILS</p>

          <h1 className="product-name">{product.name}</h1>

          <h2 className="product-price">
            {Number(product.price).toFixed(3)} DT
          </h2>

          <p className="description">
            {product.description || 'Made to move different.'}
          </p>

          <div className="line" />

          <div>
            <p className="option-heading">SELECT SIZE / COLOR</p>

            {variants.length === 0 ? (
              <p className="no-stock">
                CURRENTLY SOLD OUT. CHECK BACK SOON.
              </p>
            ) : (
              <div className="variant-list">
                {variants.map(variant => (
                  <button
                    key={variant.id}
                    type="button"
                    className={`variant-button ${
                      selectedVariant === variant.id ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setSelectedVariant(variant.id)
                      setQuantity(1)
                      setMessage('')
                    }}
                  >
                    <span>{variant.size} / {variant.color}</span>
                    <span className="variant-stock">
                      {variant.stock} AVAILABLE
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {currentVariant && (
            <>
              <div className="quantity-section">
                <p className="option-heading">SELECT QUANTITY</p>

                <div className="quantity-control">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </button>

                  <strong>{quantity}</strong>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= currentVariant.stock}
                    onClick={() =>
                      setQuantity(
                        Math.min(currentVariant.stock, quantity + 1)
                      )
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="total-row">
                <span>SUBTOTAL</span>
                <strong>
                  {(Number(product.price) * quantity).toFixed(3)} DT
                </strong>
              </div>

              <button
                type="button"
                className="add-button"
                onClick={addToCart}
              >
                ADD TO CART ↗
              </button>

              {message && (
                <p className={`feedback ${
                  message.includes('ERROR') || message.includes('NOT ENOUGH')
                    ? 'error'
                    : ''
                }`}>
                  {message}
                </p>
              )}

              {message.includes('ADDED') && (
                <Link href="/cart" className="cart-link">
                  VIEW MY CART →
                </Link>
              )}
            </>
          )}
        </div>
      </section>

      <footer className="product-footer">
        TUNOVA — MOVE BEYOND THE ORDINARY.
      </footer>
    </main>
  )
}
