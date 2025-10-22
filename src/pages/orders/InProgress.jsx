import React from 'react';

const InProgress = () => {
  return (
    <div style={{ paddingTop: '100px', maxWidth: 720, margin: '0 auto', padding: '100px 16px 40px' }}>
      <h2 style={{ marginBottom: 12 }}>الطلبات قيد التنفيذ</h2>
      <p style={{ color: '#666' }}>تتبع حالة طلباتك الجارية.</p>
      <div style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,.06)' }}>
        لا توجد بيانات حالياً. ابدأ بإضافة منطق جلب الطلبات.
      </div>
    </div>
  );
};

export default InProgress;



