import React from 'react';
import '../components/admin-components.css';

const SalesChart = ({ data = [] }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  const points = data.map((d, i) => {
    const x = (i / Math.max(1, data.length - 1)) * 100;
    const y = 100 - (d.value / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="sales-chart card">
      <h3>مبيعات (اليوم - الأسبوع - الشهر)</h3>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sparkline">
        <polyline fill="none" stroke="#4f46e5" strokeWidth="0.8" points={points} />
      </svg>
    </div>
  );
};

export default SalesChart;
