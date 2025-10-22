import React from 'react';
import { FaChartBar, FaUsers, FaBoxOpen, FaShoppingCart, FaUserShield, FaMoneyBillAlt, FaCog } from 'react-icons/fa';
import '../components/admin-components.css';

const Sidebar = ({ onSelect, active }) => {
  const items = [
    { key: 'overview', label: 'Dashboard', icon: FaChartBar },
    { key: 'vendors', label: 'Vendors', icon: FaUsers },
    { key: 'products', label: 'Products', icon: FaBoxOpen },
    { key: 'orders', label: 'Orders', icon: FaShoppingCart },
    { key: 'staff', label: 'Staff', icon: FaUserShield },
    { key: 'customers', label: 'Customers', icon: FaUsers },
    { key: 'finance', label: 'Finance', icon: FaMoneyBillAlt },
    { key: 'settings', label: 'Settings', icon: FaCog },
  ];

  return (
    <aside className="admin-sidebar" dir="rtl">
      <div className="sidebar-brand">OnlyPart Admin</div>
      <nav>
        {items.map(it => {
          const Icon = it.icon;
          return (
            <button key={it.key} className={`side-item ${active === it.key ? 'active' : ''}`} onClick={() => onSelect(it.key)}>
              <Icon /> <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
