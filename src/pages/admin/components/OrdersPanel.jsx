import React, { useState, useEffect, useCallback } from 'react';
import { request } from '../../../services/ApiService';
import '../components/admin-components.css';

const OrdersPanel = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await request('/admin/orders');
      const items = res && res.data && res.data.orders ? res.data.orders : (res && res.data ? res.data : []);
      setOrders(items);
    } catch (e) {
      console.error('Failed to load orders', e);
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const exportCSV = () => {
    const rows = orders.map(o => ({ id: o._id || o.id || '', total: o.total || '', status: o.status || '', date: o.orderDate || o.createdAt || '' }));
    const headers = Object.keys(rows[0] || { id: '', total: '', status: '', date: '' });
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'orders.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card panel-card">
      <div className="panel-header">
        <h4>الطلبات</h4>
        <div>
          <button className="refresh-btn" onClick={fetchOrders}>تحديث</button>
          <button className="export-btn" onClick={exportCSV}>تصدير CSV</button>
        </div>
      </div>

      {loading && <div>جارٍ التحميل...</div>}
      {error && <div className="error-msg">حدث خطأ: {error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div>لا توجد بيانات</div>
      )}

      {!loading && !error && orders.length > 0 && (
        <table className="panel-table">
          <thead><tr><th>رقم الطلب</th><th>المجموع</th><th>الحالة</th><th>التاريخ</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id || o.id}><td>{o._id || o.id}</td><td>{o.total}</td><td>{o.status}</td><td>{o.orderDate || o.createdAt}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default OrdersPanel;
