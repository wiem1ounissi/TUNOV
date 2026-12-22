
'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_active: boolean;
  category: string | null;
};

type Variant = {
  id: string;
  product_id: string;
  size: string;
  color: string;
  stock: number;
  attributes: Record<string, unknown> | null;
};

const inputStyle = {
  width: '100%',
  padding: 13,
  margin: '8px 0 18px',
  background: '#171717',
  color: '#fff',
  border: '1px solid #444',
  borderRadius: 4,
};

const buttonStyle = {
  padding: '12px 18px',
  cursor: 'pointer',
  border: '1px solid #555',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);

  // Product form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isActive, setIsActive] = useState(true);

  // Variant form
  const [size, setSize] = useState('Standard');
  const [color, setColor] = useState('Default');
  const [stock, setStock] = useState('10');
  const [attributesText, setAttributesText] = useState('{}');

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage('PRODUCT ERROR: ' + error.message);
    } else {
      setProducts((data || []) as Product[]);
    }
  }

  async function checkAdmin() {
    setLoading(true);

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setMessage('Please login again.');
      setLoading(false);
      return;
    }

    const { data: admin, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !admin) {
      setMessage('Admin access denied.');
      setLoading(false);
      return;
    }

    setIsAdmin(true);
    await loadProducts();
    setLoading(false);
  }

  useEffect(() => {
    checkAdmin();
  }, []);

  function resetProductForm() {
    setEditingId(null);
    setName('');
    setCategory('General');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setImageFile(null);
    setIsActive(true);
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category || 'General');
    setDescription(product.description || '');
    setPrice(String(product.price));
    setImageUrl(product.image_url || '');
    setImageFile(null);
    setIsActive(product.is_active);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadImage() {
    if (!imageFile) return imageUrl;

    if (imageFile.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(imageFile.type)) {
      throw new Error('Use JPG, PNG or WEBP images only.');
    }

    setUploading(true);

    const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from('products')
      .upload(filePath, imageFile);

    if (error) {
      setUploading(false);
      throw error;
    }

    const { data } = supabase.storage
      .from('products')
      .getPublicUrl(filePath);

    setUploading(false);
    return data.publicUrl;
  }

  async function saveProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !price || !Number.isFinite(Number(price)) || Number(price) < 0) {
      setMessage('Enter a valid product name and price.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const finalImageUrl = await uploadImage();

      const productData = {
        name: name.trim(),
        category: category.trim() || 'General',
        description: description.trim() || null,
        price: Number(price),
        image_url: finalImageUrl.trim() || null,
        is_active: isActive,
      };

      const result = editingId
        ? await supabase
            .from('products')
            .update(productData)
            .eq('id', editingId)
        : await supabase
            .from('products')
            .insert(productData);

      if (result.error) throw result.error;

      setMessage(editingId ? 'PRODUCT UPDATED!' : 'PRODUCT ADDED!');
      resetProductForm();
      await loadProducts();
    } catch (error) {
      setMessage(
        'SAVE ERROR: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
    }

    setSaving(false);
  }

  async function toggleProduct(product: Product) {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !product.is_active })
      .eq('id', product.id);

    if (error) {
      setMessage('UPDATE ERROR: ' + error.message);
    } else {
      setMessage(product.is_active ? 'PRODUCT HIDDEN.' : 'PRODUCT PUBLISHED.');
      await loadProducts();
    }
  }

  async function openVariants(product: Product) {
    setSelectedProduct(product);
    setVariantId(null);
    resetVariantForm();
    setMessage('');

    const { data, error } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', product.id);

    if (error) {
      setMessage('VARIANTS ERROR: ' + error.message);
      setVariants([]);
    } else {
      setVariants((data || []) as Variant[]);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetVariantForm() {
    setVariantId(null);
    setSize('Standard');
    setColor('Default');
    setStock('10');
    setAttributesText('{}');
  }

  function editVariant(variant: Variant) {
    setVariantId(variant.id);
    setSize(variant.size || 'Standard');
    setColor(variant.color || 'Default');
    setStock(String(variant.stock));
    setAttributesText(JSON.stringify(variant.attributes || {}, null, 2));
  }

  async function saveVariant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedProduct) return;

    const stockNumber = Number(stock);

    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      setMessage('Stock must be a whole number greater than or equal to 0.');
      return;
    }

    let attributes: Record<string, unknown>;

    try {
      attributes = JSON.parse(attributesText || '{}');

      if (
        typeof attributes !== 'object' ||
        attributes === null ||
        Array.isArray(attributes)
      ) {
        throw new Error('Attributes must be a JSON object.');
      }
    } catch {
      setMessage('Invalid Attributes JSON. Example: {"material":"Cotton"}');
      return;
    }

    setSaving(true);
    setMessage('');

    const variantData = {
      product_id: selectedProduct.id,
      size: size.trim() || 'Standard',
      color: color.trim() || 'Default',
      stock: stockNumber,
      attributes,
    };

    const result = variantId
      ? await supabase
          .from('product_variants')
          .update(variantData)
          .eq('id', variantId)
      : await supabase
          .from('product_variants')
          .insert(variantData);

    if (result.error) {
      setMessage('VARIANT ERROR: ' + result.error.message);
    } else {
      setMessage(variantId ? 'VARIANT UPDATED!' : 'VARIANT ADDED!');
      resetVariantForm();

      const { data } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', selectedProduct.id);

      setVariants((data || []) as Variant[]);
    }

    setSaving(false);
  }

  async function deleteVariant(id: string) {
    if (!window.confirm('Delete this variant?')) return;

    const { error } = await supabase
      .from('product_variants')
      .delete()
      .eq('id', id);

    if (error) {
      setMessage('DELETE ERROR: ' + error.message);
    } else {
      setMessage('VARIANT DELETED.');
      setVariants((old) => old.filter((v) => v.id !== id));
    }
  }

  if (loading) {
    return <main className="wrap" style={{ padding: 50 }}>LOADING ADMIN...</main>;
  }

  if (!isAdmin) {
    return (
      <main className="wrap" style={{ padding: 50 }}>
        <h1>ACCESS DENIED</h1>
        <p>{message}</p>
        <a href="/admin">← CONTROL ROOM</a>
      </main>
    );
  }

  return (
    <main className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <header className="nav">
        <a className="logo" href="/admin">THE UNKNOWN / ADMIN</a>
        <a href="/admin">← CONTROL ROOM</a>
      </header>

      <p className="kicker" style={{ marginTop: 40 }}>ADMIN / INVENTORY</p>
      <h1 style={{ fontFamily: 'Anton', fontSize: 58 }}>PRODUCTS.</h1>
      <p>Manage every type of product from one place.</p>

      {message && (
        <p style={{ color: '#d4ad72', marginTop: 20 }}>{message}</p>
      )}

      {/* PRODUCT FORM */}

      <section className="stat" style={{ padding: 25, marginTop: 30 }}>
        <h2 style={{ fontFamily: 'Anton', fontSize: 28 }}>
          {editingId ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}
        </h2>

        <form onSubmit={saveProduct}>
          <label>Product Name</label>
          <input
            style={inputStyle}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Example: UNKNOWN HOODIE"
            required
          />

          <label>Category</label>
          <input
            style={inputStyle}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Hoodies / T-Shirts / Sneakers / Accessories"
          />

          <label>Description</label>
          <textarea
            style={{ ...inputStyle, minHeight: 100 }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product description..."
          />

          <label>Price (TND)</label>
          <input
            style={inputStyle}
            type="number"
            min="0"
            step="0.001"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="85.000"
            required
          />

          <label>Upload Product Image (JPG / PNG / WEBP, max 5 MB)</label>
          <input
            style={inputStyle}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />

          {imageFile && (
            <p style={{ color: '#aaa', marginTop: -10 }}>
              Selected: {imageFile.name}
            </p>
          )}

          {imageUrl && !imageFile && (
            <div style={{ marginBottom: 20 }}>
              <img
                src={imageUrl}
                alt={name}
                style={{ width: 120, height: 140, objectFit: 'cover' }}
              />
              <p style={{ color: '#aaa' }}>Current image</p>
            </div>
          )}

          <label>Or Image URL</label>
          <input
            style={inputStyle}
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
          />

          <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Publish product in store
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            style={{ ...buttonStyle, marginTop: 25, background: '#fff', color: '#000' }}
          >
            {saving || uploading
              ? 'SAVING...'
              : editingId
                ? 'UPDATE PRODUCT'
                : 'ADD PRODUCT +'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetProductForm}
              style={{ ...buttonStyle, marginLeft: 10 }}
            >
              CANCEL
            </button>
          )}
        </form>
      </section>

      {/* VARIANT MANAGER */}

      {selectedProduct && (
        <section className="stat" style={{ padding: 25, marginTop: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 15, flexWrap: 'wrap' }}>
            <div>
              <p className="kicker">INVENTORY MANAGEMENT</p>
              <h2 style={{ fontFamily: 'Anton', fontSize: 30 }}>
                {selectedProduct.name}
              </h2>
              <p>{selectedProduct.category}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedProduct(null);
                setVariants([]);
                resetVariantForm();
              }}
              style={buttonStyle}
            >
              CLOSE ×
            </button>
          </div>

          <h3 style={{ marginTop: 30 }}>
            {variantId ? 'EDIT VARIANT' : 'ADD VARIANT'}
          </h3>

          <form onSubmit={saveVariant}>
            <label>Size / Option</label>
            <input
              style={inputStyle}
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="S / M / L / 38 / Standard"
            />

            <label>Color</label>
            <input
              style={inputStyle}
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Black / White / Default"
            />

            <label>Stock Quantity</label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />

            <label>Extra Attributes (JSON)</label>
            <textarea
              style={{ ...inputStyle, minHeight: 90, fontFamily: 'monospace' }}
              value={attributesText}
              onChange={(e) => setAttributesText(e.target.value)}
              placeholder='{"material":"Cotton","capacity":"500ml"}'
            />

            <p style={{ color: '#999', fontSize: 13 }}>
              Example: {"{"}"material":"Cotton","fit":"Oversized"{"}"}
            </p>

            <button
              type="submit"
              disabled={saving}
              style={{ ...buttonStyle, background: '#fff', color: '#000' }}
            >
              {saving ? 'SAVING...' : variantId ? 'UPDATE VARIANT' : 'ADD VARIANT +'}
            </button>

            {variantId && (
              <button
                type="button"
                onClick={resetVariantForm}
                style={{ ...buttonStyle, marginLeft: 10 }}
              >
                CANCEL
              </button>
            )}
          </form>

          <h3 style={{ marginTop: 35 }}>AVAILABLE VARIANTS ({variants.length})</h3>

          <div style={{ display: 'grid', gap: 12, marginTop: 15 }}>
            {variants.map((variant) => (
              <article
                key={variant.id}
                style={{
                  border: '1px solid #444',
                  padding: 15,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 15,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>{variant.size} / {variant.color}</strong>
                  <p>Stock: {variant.stock}</p>
                  <p style={{ color: '#999', fontSize: 13 }}>
                    {JSON.stringify(variant.attributes || {})}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => editVariant(variant)}
                    style={buttonStyle}
                  >
                    EDIT
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteVariant(variant.id)}
                    style={{ ...buttonStyle, marginLeft: 8, color: '#ff7777' }}
                  >
                    DELETE
                  </button>
                </div>
              </article>
            ))}

            {variants.length === 0 && (
              <p>No variants yet. Add the first variant above.</p>
            )}
          </div>
        </section>
      )}

      {/* PRODUCT LIST */}

      <h2 style={{ fontFamily: 'Anton', fontSize: 30, marginTop: 50 }}>
        YOUR PRODUCTS ({products.length})
      </h2>

      <div style={{ display: 'grid', gap: 18, marginTop: 20 }}>
        {products.map((product) => (
          <article key={product.id} className="stat" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{ width: 110, height: 130, objectFit: 'cover' }}
                />
              )}

              <div style={{ flex: 1, minWidth: 200 }}>
                <p className="kicker">{product.category || 'General'}</p>
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <strong>{Number(product.price).toFixed(3)} TND</strong>

                <p style={{ marginTop: 8 }}>
                  {product.is_active ? 'ACTIVE / PUBLISHED' : 'HIDDEN'}
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 15 }}>
                  <button
                    type="button"
                    onClick={() => editProduct(product)}
                    style={buttonStyle}
                  >
                    EDIT PRODUCT
                  </button>

                  <button
                    type="button"
                    onClick={() => openVariants(product)}
                    style={buttonStyle}
                  >
                    MANAGE STOCK / VARIANTS
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleProduct(product)}
                    style={buttonStyle}
                  >
                    {product.is_active ? 'HIDE PRODUCT' : 'PUBLISH PRODUCT'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {products.length === 0 && <p>No products yet.</p>}
    </main>
  );
}
