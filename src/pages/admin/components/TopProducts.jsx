import React from 'react';
import '../components/admin-components.css';

const TopProducts = ({ items = [] }) => (
  <div className="card top-products">
    <h4>أكثر المنتجات مبيعاً</h4>
    <table>
      <thead>
        <tr><th>المنتج</th><th>المبيعات</th><th>الفئة</th></tr>
      </thead>
      <tbody>
        {items.map((p,i) => (
          <tr key={i}>
            <td>{p.name}</td>
            <td>{p.sales}</td>
            <td>{p.category}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default TopProducts;
