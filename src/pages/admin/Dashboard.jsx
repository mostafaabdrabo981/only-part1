import React, { useState, useEffect } from 'react';
import Nav from '../../components/Nav';
import OverviewWidgets from './components/OverviewWidgets';
import SalesChart from './components/SalesChart';
import TopProducts from './components/TopProducts';
import VendorsList from './components/VendorsList';
import ProductsPanel from './components/ProductsPanel';
import OrdersPanel from './components/OrdersPanel';
import StaffPanel from './components/StaffPanel';
import CustomersPanel from './components/CustomersPanel';
import FinancePanel from './components/FinancePanel';
import '../../styles/styleclient.css';
import '../../styles/nav.css';
import '../../styles/admi_board.css';
import './components/admin-components.css';
import { request } from '../../services/ApiService';

function Dashboard() {
  const [activePanel, setActivePanel] = useState('overview');
  const [stats, setStats] = useState({});
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await request('/admin/stats');
        const payload = res && res.data ? res.data : {};
        setStats(payload.stats || {});
        setSalesData(payload.salesChart || [{label:'1',value:10},{label:'2',value:20},{label:'3',value:15}]);
        setTopProducts(payload.topProducts || []);
        setVendors(payload.vendors || []);
        } catch (err) {
        console.error('Failed to load admin stats', err);
        }
    })();
    }, []);

  // lazy load vendors when vendors panel activated
    useEffect(() => {
    let mounted = true;
    if (activePanel === 'vendors') {
      (async () => {
        try {
          const res = await request('/admin/vendors');
          const payload = res && res.data ? res.data : {};
          if (mounted) setVendors(payload.vendors || payload.vendors || payload.vendors === undefined ? payload.vendors || [] : payload.vendors || []);
          // support vendors returned as { vendors: [...] } or vendors array
          if (mounted && Array.isArray(res)) setVendors(res || []);
          if (mounted && payload && Array.isArray(payload.vendors) === false && Array.isArray(payload)) setVendors(payload || []);
        } catch (e) { console.error('Failed to load vendors', e); }
      })();
    }
    return () => { mounted = false; };
  }, [activePanel]);

  const handleApproveVendor = async (vendor) => {
    try {
      // backend exposes POST /api/admin/approve which expects userId (email)
      await request('/admin/approve', { method: 'POST', body: { userId: vendor.email, storeName: vendor.storeName } });
      setVendors(prev => prev.map(v => (v._id === vendor._id ? { ...v, status: 'approved' } : v)));
    } catch (e) { console.error(e); }
  };

  return (
    <>
{/*       <Nav /> */}
      <div className="admin-layout" dir="rtl">
        <main className="admin-main full-width">
          <div className="admin-toolbar">
            <button className={`tb-btn ${activePanel==='overview'?'active':''}`} onClick={() => setActivePanel('overview')}>نظرة عامة</button>
            <button className={`tb-btn ${activePanel==='vendors'?'active':''}`} onClick={() => setActivePanel('vendors')}>التجار</button>
            <button className={`tb-btn ${activePanel==='products'?'active':''}`} onClick={() => setActivePanel('products')}>المنتجات</button>
            <button className={`tb-btn ${activePanel==='orders'?'active':''}`} onClick={() => setActivePanel('orders')}>الطلبات</button>
            <button className={`tb-btn ${activePanel==='staff'?'active':''}`} onClick={() => setActivePanel('staff')}>الموظفين</button>
            <button className={`tb-btn ${activePanel==='customers'?'active':''}`} onClick={() => setActivePanel('customers')}>العملاء</button>
            <button className={`tb-btn ${activePanel==='finance'?'active':''}`} onClick={() => setActivePanel('finance')}>المالية</button>
            <button className={`tb-btn ${activePanel==='settings'?'active':''}`} onClick={() => setActivePanel('settings')}>الإعدادات</button>
          </div>

          {activePanel === 'overview' && (
            <>
              <OverviewWidgets stats={stats} />
              <div className="charts-row">
                <SalesChart data={salesData} />
                <TopProducts items={topProducts} />
              </div>
            </>
          )}

          {activePanel === 'vendors' && (
            <VendorsList
              vendors={vendors}
              onApprove={handleApproveVendor}
              onReject={async (v) => {
                try {
                  await request('/admin/reject', { method: 'POST', body: { userId: v.email } });
                  setVendors(prev => prev.map(x => (x.user && x.user.email === v.email ? { ...x, user: { ...x.user, traderStatus: 'rejected' } } : x)));
                } catch (e) { console.error(e); }
              }}
              onDisable={async (v) => {
                try {
                  await request('/admin/vendors/active', { method: 'POST', body: { userId: v.email, active: !v.isActive } });
                  setVendors(prev => prev.map(x => (x.user && x.user.email === v.email ? { ...x, user: { ...x.user, isActive: !x.user.isActive } } : x)));
                } catch (e) { console.error(e); }
              }}
              onInspect={(v, tr) => setSelectedVendor({ user: v, traderRequest: tr })}
              onExport={async (v, tr) => {
                try {
                  // fetch trader request files if not provided
                  let files = tr && tr.files ? tr.files : null;
                  if (!files) {
                    const res = await request('/trader-requests');
                    const found = res && res.data ? res.data.find(r => r.userId === v.email) : null;
                    files = found ? found.files : null;
                  }
                  const rows = [];
                  if (files) {
                    Object.entries(files).forEach(([k, val]) => {
                      if (Array.isArray(val)) {
                        val.forEach(item => rows.push([v.email, v.storeName || '', k, item.name || '', item.size || '']));
                      } else if (val && typeof val === 'object') {
                        rows.push([v.email, v.storeName || '', k, val.name || '', val.size || '']);
                      }
                    });
        } else {
                    rows.push([v.email, v.storeName || '', 'no-files', '', '']);
                  }
                  const csv = ['email,store,field,fileName,size', ...rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const link = document.createElement('a');
                  const url = URL.createObjectURL(blob);
                  link.setAttribute('href', url);
                  link.setAttribute('download', `${v.email.replace(/[@.]/g,'_')}_files.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
                } catch (e) { console.error(e); }
              }}
            />
          )}

          {activePanel === 'products' && (
            <ProductsPanel />
          )}

          {activePanel === 'orders' && (
            <OrdersPanel />
          )}

          {activePanel === 'staff' && (
            <StaffPanel />
          )}

          {activePanel === 'customers' && (
            <CustomersPanel />
          )}

          {activePanel === 'finance' && (
            <FinancePanel />
          )}

          {selectedVendor && (
            <div className="card vendor-inspect">
              <h4>تفاصيل التاجر</h4>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(selectedVendor, null, 2)}</pre>
              <button onClick={() => setSelectedVendor(null)}>إغلاق</button>
                                                </div>
                                            )}

          {/* TODO: panels for products, orders, staff, customers, finance, settings */}
        </main>
            </div>
        </>
    );
}

export default Dashboard;
