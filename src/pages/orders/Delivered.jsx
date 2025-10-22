import React from 'react';

const Delivered = () => {
  return (
    <div style={{ paddingTop: '100px', maxWidth: 720, margin: '0 auto', padding: '100px 16px 40px' }}>
      <h2 style={{ marginBottom: 12 }}>تم التسليم</h2>
      <p style={{ color: '#666' }}>الطلبات المكتملة بنجاح.</p>
      <div style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,.06)' }}>
        لا توجد طلبات مكتملة حالياً.
      </div>
    </div>
  );
};

export default Delivered;



