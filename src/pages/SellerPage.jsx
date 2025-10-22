import React, { useEffect, useState, useCallback } from 'react';
import * as Api from '../services/ApiService';
import Nav from '../components/Nav';

function SellerHero({ seller, onFollow }) {
  if (!seller) return null;
  return (
    <div style={{ width: '100%', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 16 }}>
      <div style={{ height: 160, background: `linear-gradient(90deg, rgba(0,0,0,0.25), rgba(0,0,0,0.15)), url(${seller.bannerUrl || '/src/assets/img/hero-bg.jpg'}) center/cover no-repeat` }} />
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', padding: 18 }}>
        <img src={seller.logoUrl || '/src/assets/img/Logo.png'} alt={seller.name} style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '3px solid #fff', boxShadow: '0 6px 18px rgba(0,0,0,0.08)', marginTop: -50 }} />
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{seller.name}</h2>
          <div style={{ color: '#444', marginTop: 6, maxWidth: 800 }}>{seller.description}</div>
          <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
            <button style={{ padding: '10px 16px', borderRadius: 6, border: 'none', background: '#ff6a00', color: '#fff', fontWeight: 600 }} onClick={onFollow}>Follow</button>
            <a style={{ padding: '10px 14px', borderRadius: 6, border: '1px solid #ddd', background:'#fff', color:'#333' }} href={seller.website || '#'} target="_blank" rel="noreferrer">Visit website</a>
            <div style={{ marginLeft: 12, color: '#666' }}>{seller.meta?.followers || 0} followers • Rating {seller.meta?.rating ? seller.meta.rating.toFixed(1) : '—'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ p }) {
  return (
    <div style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden', background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', width: '100%', paddingTop: '66%', overflow: 'hidden' }}>
        <img loading="lazy" src={p.mainImage || '/src/assets/img/Frame.png'} alt={p.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        {p.isFeatured && <span style={{ position: 'absolute', left: 8, top: 8, background: '#ffce00', padding: '4px 8px', borderRadius: 4, fontWeight: 700 }}>Featured</span>}
      </div>
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14, lineHeight: '1.2em' }}>{p.name}</div>
        <div style={{ color: '#888', fontSize: 13 }}>{p.category || ''}</div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 800 }}>{p.price} EGP</div>
          <button style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #ddd', background: '#fff' }}>View</button>
        </div>
      </div>
    </div>
  );
}

export default function SellerPage({ params }) {
  const id = params?.id || (window.location.pathname.split('/').pop());
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const loadSeller = useCallback(async () => {
    try {
      const res = await Api.request(`/sellers/${id}`);
      setSeller(res.data?.seller || null);
    } catch (e) {
      console.error('Failed to load seller', e);
    }
  }, [id]);

  useEffect(() => { loadSeller(); }, [loadSeller]);

  const loadProducts = useCallback(async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await Api.request(`/sellers/${id}/products?page=${pageNum}&limit=24&sortBy=${sortBy}&sortOrder=${sortOrder}`);
      const fetched = res.data?.products || [];
      const pagination = res.data?.pagination || {};
      setProducts(fetched);
      setTotalPages(pagination.totalPages || 1);
    } catch (e) {
      console.error('Failed to load seller products', e);
    } finally {
      setLoading(false);
    }
  }, [id, sortBy, sortOrder]);

  useEffect(() => { setPage(1); loadProducts(1); }, [id, sortBy, sortOrder, loadProducts]);

  async function handleFollow() {
    try {
      const candidates = [
        `/sellers/${id}/follow`,
        `/users/${id}/follow`,
        `/follow/${id}`
      ];
      for (const ep of candidates) {
        try {
          const res = await Api.request(ep, { method: 'POST', body: {} });
          if (res && (res.success || res.ok)) {
            window.alert('You are now following this seller.');
            // optimistic local increment if meta exists
            setSeller(prev => prev ? ({ ...prev, meta: { ...(prev.meta || {}), followers: (prev.meta?.followers || 0) + 1 } }) : prev);
            return;
          }
        } catch (e) {
          // try next endpoint
        }
      }
      window.alert('Follow action not available on backend.');
    } catch (e) {
      console.error('Follow failed:', e);
      window.alert('Failed to follow seller.');
    }
  }

  async function handleContact() {
    try {
      const message = window.prompt('Enter your message to the seller:');
      if (!message) return;
      const payload = { message };
      const candidates = [
        `/sellers/${id}/contact`,
        `/users/${id}/contact`,
        `/contact/seller/${id}`
      ];
      for (const ep of candidates) {
        try {
          const res = await Api.request(ep, { method: 'POST', body: payload });
          if (res && (res.success || res.ok)) {
            window.alert('Your message was sent to the seller.');
            return;
          }
        } catch (e) {
          // try next
        }
      }
      window.alert('Contact endpoint is not available on backend.');
    } catch (e) {
      console.error('Contact failed:', e);
      window.alert('Failed to send message.');
    }
  }

  return (
    <>
      <Nav />
      <div style={{ padding: 12, paddingTop: 130 }}>
      <SellerHero seller={seller} onFollow={handleFollow} />

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
        {/* Left sidebar: seller card, filters */}
        <aside style={{ position: 'relative' }}>
          <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, padding: 12, marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={seller?.logoUrl || '/src/assets/img/Logo.png'} alt={seller?.name} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6 }} />
              <div>
                <div style={{ fontWeight: 800 }}>{seller?.name}</div>
                <div style={{ color: '#666', fontSize: 13 }}>{seller?.storeUrlSlug || ''}</div>
              </div>
            </div>
            <div style={{ marginTop: 12, color: '#444' }}>{seller?.description?.slice(0,200)}</div>
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button style={{ padding: '8px 12px', borderRadius: 6, background: '#ff6a00', color: '#fff', border: 'none' }} onClick={handleFollow}>Follow</button>
              <button style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd' }} onClick={handleContact}>Contact</button>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
            <h4 style={{ margin: '0 0 8px 0' }}>Filters</h4>
            <div style={{ display: 'grid', gap: 8 }}>
              <label style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 13, color: '#666' }}>Price</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input placeholder="Min" style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #eee' }} />
                  <input placeholder="Max" style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #eee' }} />
                </div>
              </label>
              <label>
                <span style={{ fontSize: 13, color: '#666' }}>Category</span>
                <select style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #eee' }}>
                  <option value="">All</option>
                  <option>auto-parts</option>
                  <option>electronics</option>
                </select>
              </label>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{seller?.name || 'Seller'}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select value={`${sortBy}:${sortOrder}`} onChange={e => { const [k, o] = e.target.value.split(':'); setSortBy(k); setSortOrder(o); }}>
                <option value="createdAt:desc">Newest</option>
                <option value="createdAt:asc">Oldest</option>
                <option value="price:asc">Price: Low to High</option>
                <option value="price:desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {loading ? Array.from({ length: 12 }).map((_,i) => (
              <div key={i} style={{ background: '#fff', height: 240, borderRadius: 8, border: '1px solid #eee' }} />
            )) : products.map(p => <ProductCard key={p._id || p.id} p={p} />)}
          </div>

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center', gap: 8 }}>
            {Array.from({ length: totalPages }).map((_,i) => (
              <button key={i} onClick={() => { setPage(i+1); loadProducts(i+1); }} style={{ padding: '6px 10px', borderRadius: 6, border: page===i+1 ? '2px solid #333' : '1px solid #ddd' }}>{i+1}</button>
            ))}
          </div>
        </main>
      </div>
    </div>
    </>
  );
}


