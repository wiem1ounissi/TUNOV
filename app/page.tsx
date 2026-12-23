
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

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [loading, products]);

  return (
    <main className="mafia-page">

      {/* NAVIGATION */}
      <header className="mafia-nav">
        <a className="mafia-logo" href="/" aria-label="TUNOVA home">
          TUNOVA
        </a>

        <nav className="mafia-navlinks">
          <a href="#shop">COLLECTION</a>
          <a href="#story">THE CODE</a>
          <a href="#contact">CONTACT</a>
          <a href="/track-order">TRACK ORDER</a>
          <a href="/cart" className="mafia-cart">CART ↗</a>
        </nav>

        <div className="mafia-edition">TUNISIA</div>
      </header>

      {/* HERO */}
      <section className="mafia-hero">

        <div className="mafia-hero-bg" />

        <div className="mafia-hero-content">
          <div className="mafia-overline">
            <span />
            THE NEW STREET CULTURE
          </div>

          <h1>
            RULE
            <br />
            YOUR
            <br />
            <span>WORLD</span>
          </h1>

          <p>
           Confidence in every stitch Attitude in every move
TUNOVA wasn't made to blend in
It's made for the ones who never copy
          </p>

          <div className="mafia-hero-actions">
            <a href="#shop" className="mafia-primary-btn">
              ENTER THE COLLECTION <span>↗</span>
            </a>

            <span className="mafia-side-note">
              NO RULES JUST IDENTITY
            </span>
          </div>
        </div>

        <div className="mafia-hero-visual">
          <div className="mafia-visual-frame">
            <div className="mafia-visual-glow" />
            <div className="mafia-visual-monogram">T.</div>
            <div className="mafia-visual-word">TUNOVA</div>
            <div className="mafia-visual-caption">
              <span>FIG. 001</span>
              <span>THE ART OF PRESENCE</span>
            </div>
          </div>

          <div className="mafia-vertical-text">
            INDEPENDENT BY NATURE
          </div>
        </div>

        <div className="mafia-hero-bottom">
          <span>01 — THE BEGINNING</span>
          <span>DESIGNED TO STAND APART</span>
          <a href="#shop">SCROLL TO DISCOVER ↓</a>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="mafia-marquee">
        <div className="mafia-marquee-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <span key={index}>
              TUNOVA <i>✳</i> POWER IN SILENCE <i>✳</i>
              NEVER FOLLOW <i>✳</i> OWN YOUR WORLD <i>✳</i>
            </span>
          ))}
        </div>
      </div>

      {/* COLLECTION */}
      <section className="mafia-shop" id="shop">

        <div className="mafia-section-heading reveal-on-scroll">
          <div>
            <div className="mafia-overline">
              <span />
              THE SELECTED COLLECTION
            </div>
            <h2>
              THE <span>INNER</span> CIRCLE
            </h2>
          </div>

          <div className="mafia-section-side">
            <span>COLLECTION / 001</span>
            <span>LIMITED IDENTITY — TND</span>
          </div>
        </div>

        {loading ? (
          <div className="mafia-message">
            <span className="mafia-loader" />
            PREPARING THE COLLECTION...
          </div>
        ) : products.length === 0 ? (
          <div className="mafia-message">
            THE COLLECTION IS COMING SOON
          </div>
        ) : (
          <div className="mafia-products">
            {products.map((p, index) => (
              <article
                key={p.id}
                className="mafia-product-card reveal-on-scroll"
                style={{ transitionDelay: `${(index % 3) * 100}ms` }}
              >
                <a
                  href={`/product/${p.id}`}
                  className="mafia-product-link"
                >
                  <div className="mafia-product-image">

                    <div className="mafia-product-number">
                      NO. {String(index + 1).padStart(2, '0')}
                    </div>

                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} />
                    ) : (
                      <div className="mafia-product-placeholder">
                        <span>T.</span>
                        <small>TUNOVA</small>
                      </div>
                    )}

                    <div className="mafia-product-overlay">
                      <span>DISCOVER PIECE</span>
                      <span>↗</span>
                    </div>
                  </div>

                  <div className="mafia-product-info">
                    <div>
                      <h3>{p.name}</h3>
                      <p>
                        {p.description || 'TUNOVA / PRIVATE COLLECTION'}
                      </p>
                    </div>

                    <strong>
                      {Number(p.price).toFixed(3)} DT
                    </strong>
                  </div>
                </a>
              </article>
            ))}
          </div>
        )}

        <div className="mafia-shop-bottom">
          <span>QUALITY OVER QUANTITY.</span>
          <span>TUNOVA / PRIVATE COLLECTION</span>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="mafia-story" id="story">
        <div className="mafia-story-bg">T.</div>

        <div className="mafia-story-content reveal-on-scroll">
          <div className="mafia-overline">
            <span />
            THE TUNOVA CODE
          </div>

          <h2>
            SILENCE
            <br />
            IS THE
            <br />
            <span>STATEMENT</span>
          </h2>

          <p>
            Not here to fit in. Here to be felt
            TUNOVA is for the ones who refuse labels and make their own lane
            Your vibe Your rules Your world
          </p>

          <a href="#shop" className="mafia-story-link">
            FIND YOUR IDENTITY <span>↗</span>
          </a>
        </div>

        <div className="mafia-story-footer">
          <span>CHAPTER — THE CODE</span>
          <span>TUNISIA</span>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mafia-footer" id="contact">
        <div className="mafia-footer-top">
          <a className="mafia-logo" href="/">
            TUNOVA<span>.</span>
          </a>

          <div className="mafia-footer-links">
            <a href="#shop">COLLECTION</a>
            <a href="/track-order">TRACK ORDER</a>
            <a href="/cart">CART</a>
          </div>
        </div>

        <div className="mafia-footer-bottom">
          <span>© {new Date().getFullYear()} TUNOVA ALL RIGHTS RESERVED</span>
          <span>NO RULES NO FOLLOWERS JUST LEADERS</span>
        </div>
      </footer>

    </main>
  );
}
