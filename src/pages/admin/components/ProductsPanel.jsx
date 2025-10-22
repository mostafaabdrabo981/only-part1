import React, { useState, useEffect, useCallback } from 'react';
import { request } from '../../../services/ApiService';
import '../components/admin-components.css';

const ProductsPanel = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await request('/products');
      const items = Array.isArray(res) ? res : (res && res.data && res.data.products) ? res.data.products : [];
      setProducts(items);
    } catch (e) {
      console.error('Failed to load products', e);
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const exportCSV = () => {
    const rows = products.map(p => ({ name: p.name, price: p.price, category: p.category, stock: p.stock }));
    const headers = Object.keys(rows[0] || { name: '', price: '', category: '', stock: '' });
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'products.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card panel-card">
      <div className="panel-header">
        <h4>المنتجات</h4>
        <div>
          <button className="refresh-btn" onClick={fetchProducts}>تحديث</button>
          <button className="export-btn" onClick={exportCSV}>تصدير CSV</button>
        </div>
      </div>

      {loading && <div>جارٍ التحميل...</div>}
      {error && <div className="error-msg">حدث خطأ: {error}</div>}

      {!loading && !error && products.length === 0 && (
        <div>لا توجد بيانات</div>
      )}

      {!loading && !error && products.length > 0 && (
        <table className="panel-table">
          <thead><tr><th>الاسم</th><th>السعر</th><th>الفئة</th><th>المتوفر</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id || p.id}><td>{p.name}</td><td>{p.price}</td><td>{p.category}</td><td>{p.stock}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ProductsPanel;
