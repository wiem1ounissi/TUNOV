
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
};

type Variant = {
  id: string;
  size: string;
  color: string;
  stock: number;
};

type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image_url: string | null;
  size: string;
  color: string;
  quantity: number;
  stock: number;
};

export default function ProductDetails() {
  const params = useParams();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProduct() {
      const { data: productData, error } = await supabase
        .from('products')
        .select('id, name, description, price, image_url')
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (error || !productData) {
        setLoading(false);
        return;
      }

      setProduct(productData);

      const { data: variantData, error: variantError } = await supabase
        .from('product_variants')
        .select('id, size, color, stock')
        .eq('product_id', id)
        .gt('stock', 0);

      if (!variantError) {
        setVariants(variantData || []);
      }

      setLoading(false);
    }

    if (id) loadProduct();
  }, [id]);

  function addToCart() {
    if (!product || !currentVariant) return;

    try {
      const saved = localStorage.getItem('the-unknown-cart');
      const cart: CartItem[] = saved ? JSON.parse(saved) : [];

      const existingIndex = cart.findIndex(
        (item) => item.id === currentVariant.id
      );

      if (existingIndex !== -1) {
        const newQuantity =
          cart[existingIndex].quantity + quantity;

        if (newQuantity > currentVariant.stock) {
          setMessage('NOT ENOUGH STOCK AVAILABLE.');
          return;
        }

        cart[existingIndex].quantity = newQuantity;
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
        });
      }

      localStorage.setItem('the-unknown-cart', JSON.stringify(cart));
      setMessage('✓ PRODUCT ADDED TO YOUR CART.');
    } catch {
      setMessage('ERROR ADDING PRODUCT TO CART.');
    }
  }

  const currentVariant = variants.find(
    (variant) => variant.id === selectedVariant
  );

  if (loading) {
    return <main className="wrap">LOADING PRODUCT...</main>;
  }

  if (!product) {
    return (
      <main className="wrap">
        <h1>PRODUCT NOT FOUND.</h1>
        <a href="/">← BACK TO STORE</a>
      </main>
    );
  }

  return (
    <main className="wrap">
      <header className="nav">
        <a className="logo" href="/">THE UNKNOWN</a>
        <a href="/cart">CART ↗</a>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 35,
          padding: '55px 0',
        }}
      >
        <div
          style={{
            background: '#171717',
            minHeight: 420,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                maxHeight: 600,
                objectFit: 'contain',
              }}
            />
          ) : (
            <span>UNKNOWN</span>
          )}
        </div>

        <div>
          <p className="kicker">THE UNKNOWN / PRODUCT</p>

          <h1 style={{ fontFamily: 'Anton', fontSize: 55 }}>
            {product.name}
          </h1>

          <h2 className="price">
            {Number(product.price).toFixed(3)} DT
          </h2>

          <p style={{ color: '#999', lineHeight: 1.8 }}>
            {product.description || 'Made to move different.'}
          </p>

          <div style={{ marginTop: 30 }}>
            <p>SELECT SIZE / COLOR</p>

            {variants.length === 0 ? (
              <p style={{ color: '#999' }}>
                No variants available yet.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariant(variant.id);
                      setQuantity(1);
                      setMessage('');
                    }}
                    style={{
                      padding: 14,
                      textAlign: 'left',
                      cursor: 'pointer',
                      background:
                        selectedVariant === variant.id ? '#fff' : '#171717',
                      color:
                        selectedVariant === variant.id ? '#000' : '#fff',
                      border: '1px solid #555',
                    }}
                  >
                    {variant.size} / {variant.color} — Stock: {variant.stock}
                  </button>
                ))}
              </div>
            )}
          </div>

          {currentVariant && (
            <div style={{ marginTop: 25 }}>
              <p>QUANTITY</p>

              <div style={{ display: 'flex', gap: 15, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  type="button"
                  disabled={quantity >= currentVariant.stock}
                  onClick={() =>
                    setQuantity(Math.min(currentVariant.stock, quantity + 1))
                  }
                >
                  +
                </button>
              </div>

              <p style={{ marginTop: 20 }}>
                TOTAL: {(Number(product.price) * quantity).toFixed(3)} DT
              </p>

              <button
                type="button"
                onClick={addToCart}
                style={{
                  width: '100%',
                  padding: 16,
                  marginTop: 15,
                  background: '#fff',
                  color: '#000',
                  border: 0,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ADD TO CART ↗
              </button>

              {message && (
                <p style={{ marginTop: 15, color: '#fff' }}>
                  {message}
                </p>
              )}

              {message.includes('ADDED') && (
                <a
                  href="/cart"
                  style={{
                    display: 'inline-block',
                    marginTop: 10,
                    textDecoration: 'underline',
                  }}
                >
                  VIEW MY CART →
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
