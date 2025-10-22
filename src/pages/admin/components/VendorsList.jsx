import React from 'react';
import '../components/admin-components.css';

const VendorsList = ({ vendors = [], onApprove, onReject, onDisable, onInspect, onExport }) => (
  <div className="card vendors-list">
    <h4>قائمة التجار</h4>
    <table>
      <thead><tr><th>المتجر</th><th>التواصل</th><th>الحالة</th><th>إجراءات</th></tr></thead>
      <tbody>
        {vendors.map(entry => {
          const v = entry.user || entry; // support vendors shape from API
          const tr = entry.traderRequest || null;
          return (
            <tr key={v._id || v.email}>
              <td>{v.storeName || v.user?.storeName}</td>
              <td>{v.email}<br/>{v.phone}</td>
              <td>{v.traderStatus || (tr && tr.status) || v.status || 'unknown'}</td>
              <td>
                <button onClick={() => onInspect(v, tr)}>عرض</button>
                <button onClick={() => onApprove(v)}>قبول</button>
                <button onClick={() => onReject(v)}>رفض</button>
                <button onClick={() => onDisable(v)}>{v.isActive === false ? 'تفعيل' : 'إيقاف'}</button>
                <button onClick={() => onExport(v, tr)}>تصدير CSV</button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default VendorsList;
