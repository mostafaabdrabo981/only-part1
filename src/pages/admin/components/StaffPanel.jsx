import React, { useState, useEffect, useCallback } from 'react';
import { request } from '../../../services/ApiService';
import '../components/admin-components.css';

const StaffPanel = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStaff = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await request('/admin/users');
      const list = res && res.data && res.data.users ? res.data.users.filter(u=>u.role!=='client') : [];
      setStaff(list);
    } catch (e) { console.error(e); setError(e.message || String(e)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStaff(); }, [fetchStaff]);

  const exportCSV = () => {
    const rows = staff.map(s => ({ name: s.name, email: s.email, role: s.role }));
    const headers = Object.keys(rows[0] || { name:'', email:'', role:'' });
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'staff.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card panel-card">
      <div className="panel-header">
        <h4>العمال / الموظفين</h4>
        <div>
          <button className="refresh-btn" onClick={fetchStaff}>تحديث</button>
          <button className="export-btn" onClick={exportCSV}>تصدير CSV</button>
        </div>
      </div>

      {loading && <div>جارٍ التحميل...</div>}
      {error && <div className="error-msg">حدث خطأ: {error}</div>}
      {!loading && !error && staff.length === 0 && <div>لا توجد بيانات</div>}

      {!loading && !error && staff.length > 0 && (
        <table className="panel-table">
          <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th></tr></thead>
          <tbody>
            {staff.map(s => (<tr key={s._id}><td>{s.name}</td><td>{s.email}</td><td>{s.role}</td></tr>))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default StaffPanel;
