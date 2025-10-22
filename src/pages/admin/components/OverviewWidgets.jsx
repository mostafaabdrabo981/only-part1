import React from 'react';
import { FaList, FaClock, FaCheckCircle, FaTimesCircle, FaUserPlus } from 'react-icons/fa';
import '../components/admin-components.css';

const Widget = ({ icon: Icon, title, value, small }) => (
  <div className="ov-widget">
    <div className="ov-icon"><Icon /></div>
    <div className="ov-body">
      <div className="ov-value">{value}</div>
      <div className="ov-title">{title}</div>
      {small && <div className="ov-small">{small}</div>}
    </div>
  </div>
);

const OverviewWidgets = ({ stats = {} }) => {
  return (
    <div className="overview-widgets">
      <Widget icon={FaList} title="إجمالي الطلبات" value={stats.totalOrders ?? 0} />
      <Widget icon={FaClock} title="طلبات جديدة" value={stats.newOrders ?? 0} />
      <Widget icon={FaCheckCircle} title="مكتملة" value={stats.completedOrders ?? 0} />
      <Widget icon={FaTimesCircle} title="ملغية" value={stats.cancelledOrders ?? 0} />
      <Widget icon={FaUserPlus} title="التجار النشطين" value={stats.activeVendors ?? 0} />
    </div>
  );
};

export default OverviewWidgets;
