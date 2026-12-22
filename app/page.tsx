
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_active: boolean;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, description, price, image_url, is_active')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('PRODUCTS ERROR:', error.message);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  return (
    <main>
      {/* NAVIGATION */}
      <header className="wrap nav">
        <a className="logo" href="/">
          THE UNKNOWN
        </a>

        <nav className="navlinks">
          <a href="#shop">SHOP</a>
          <a href="#story">OUR STORY</a>
          <a href="#contact">CONTACT</a>
          <a href="/track-order">TRACK ORDER</a>
          <a href="/cart">CART</a>
        </nav>
      </header>

      {/* HERO */}
      <section className="wrap hero">
        <div>
          <div className="kicker">
            Independent streetwear / Tunisia
          </div>

          <h1>
            STAY
            <br /><br />
            UNKNOWN
          </h1>

          <p>
            Not made to fit in. A streetwear identity built
            around individuality, quiet confidence and the
            freedom to be unknown
          </p>

          <a className="cta" href="#shop">
            Explore collection&nbsp; ↗
          </a>
        </div>

        <div
          className="hero-art"
          aria-label="Abstract dark streetwear hoodie visual"
        />
      </section>

      {/* SHOP */}
      <section className="wrap" id="shop">
        <div className="sectionhead">
          <h2>THE DROP </h2>
          <span>SELECTED PIECES — TND</span>
        </div>

        {loading ? (
          <p>LOADING COLLECTION...</p>
        ) : products.length === 0 ? (
          <p>NO PRODUCTS AVAILABLE YET.</p>
        ) : (
          <div className="products">
            {products.map((p) => (
              <article key={p.id}>
                <a
                  href={`/product/${p.id}`}
                  style={{
                    display: 'block',
                    color: 'inherit',
                    textDecoration: 'none',
                  }}
                >
                  <div className="product-image">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <span>UNKNOWN</span>
                    )}
                  </div>

                  <div className="product-meta">
                    <div>
                      {p.name}
                      <small>
                        {p.description || 'THE UNKNOWN / STREETWEAR'}
                      </small>
                    </div>

                    <div className="price">
                      {Number(p.price).toFixed(3)} DT
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* OUR STORY */}
      <section
        className="wrap"
        id="story"
        style={{
          padding: '30px 0 90px',
          borderTop: '1px solid #292929',
        }}
      >
        <div className="kicker">
          The philosophy
        </div>

        <h2
          style={{
            fontFamily: 'Anton',
            fontSize: 'clamp(40px,7vw,76px)',
            maxWidth: 800,
            lineHeight: 0.95,
          }}
        >
          YOU DON'T NEED TO BE SEEN <br /> <br />TO BE REMEMBERED
        </h2>

        <p
          style={{
            color: '#999',
            maxWidth: 520,
            lineHeight: 1.8,
            fontSize: 14,
          }}
        >
          THE UNKNOWN is a space for people who define
          their own identity. This is the first chapter.
          More drops coming soon.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="wrap footer" id="contact">
        <span>
          © {new Date().getFullYear()} THE UNKNOWN
        </span>

        <span>MADE TO MOVE DIFFERENT.</span>
      </footer>
    </main>
  );
}
