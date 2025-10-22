import React, { useState, useEffect, useCallback } from 'react';
import { request } from '../../../services/ApiService';
import '../components/admin-components.css';

const FinancePanel = () => {
  const [data, setData] = useState({ payouts: [], revenue: {} });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await request('/admin/stats');
      const payload = res && res.data ? res.data : {};
      setData({ payouts: payload.payouts || [], revenue: payload.stats?.revenue || {} });
    } catch (e) { console.error(e); setError(e.message || String(e)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const exportCSV = () => {
    const rows = (data.payouts || []).map(p => ({ trader: p.traderEmail, amount: p.amount, date: p.date }));
    const headers = Object.keys(rows[0] || { trader:'', amount:'', date:'' });
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'payouts.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card panel-card">
      <div className="panel-header">
        <h4>المالية ودفعات</h4>
        <div>
          <button className="refresh-btn" onClick={fetchData}>تحديث</button>
          <button className="export-btn" onClick={exportCSV}>تصدير CSV</button>
        </div>
      </div>

      {loading && <div>جارٍ التحميل...</div>}
      {error && <div className="error-msg">حدث خطأ: {error}</div>}
      {!loading && !error && (
        <div>
          <p>إيرادات المنصة: يوميًا {data.revenue?.day || 0} — أسبوعيًا {data.revenue?.week || 0} — شهريًا {data.revenue?.month || 0}</p>
        </div>
      )}
    </div>
  );
};

export default FinancePanel;
