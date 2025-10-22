import React, { useState, useEffect, useCallback } from 'react';
import { request } from '../../../services/ApiService';
import '../components/admin-components.css';

const CustomersPanel = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCustomers = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await request('/admin/users');
      const list = res && res.data && res.data.users ? res.data.users.filter(u=>u.role==='client') : [];
      setCustomers(list);
    } catch (e) { console.error(e); setError(e.message || String(e)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const exportCSV = () => {
    const rows = customers.map(c => ({ name: c.name, email: c.email, phone: c.phone }));
    const headers = Object.keys(rows[0] || { name:'', email:'', phone:'' });
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'customers.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card panel-card">
      <div className="panel-header">
        <h4>العملاء</h4>
        <div>
          <button className="refresh-btn" onClick={fetchCustomers}>تحديث</button>
          <button className="export-btn" onClick={exportCSV}>تصدير CSV</button>
        </div>
      </div>

      {loading && <div>جارٍ التحميل...</div>}
      {error && <div className="error-msg">حدث خطأ: {error}</div>}
      {!loading && !error && customers.length === 0 && <div>لا توجد بيانات</div>}

      {!loading && !error && customers.length > 0 && (
        <table className="panel-table">
          <thead><tr><th>الاسم</th><th>البريد</th><th>الهاتف</th></tr></thead>
          <tbody>
            {customers.map(c => (<tr key={c._id}><td>{c.name}</td><td>{c.email}</td><td>{c.phone}</td></tr>))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default CustomersPanel;
