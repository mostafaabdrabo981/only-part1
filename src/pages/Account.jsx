import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { User, ListChecks, Heart, CreditCard, LifeBuoy, Settings } from 'lucide-react';
import Nav from '../components/Nav';
import { request } from '../services/ApiService';
import * as AuthService from '../services/AuthService';
const DEV_PROXY = '/api';
const API_BASE = import.meta.env.DEV ? DEV_PROXY : (import.meta.env.VITE_API_BASE_URL || 'https://only-part-production-ad68.up.railway.app/api');

// Custom CSS styles embedded in the component
const accountStyles = {
  wrapper: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    width: '100%',
    margin: 0,
    padding: 0
  },
  main: {
    flex: 1,
    marginLeft: '0',
    padding: '0rem',
    width: '100%',
    minHeight: '100vh'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0rem',
    marginBottom: '2rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid rgba(255, 255, 255, 0.2)'
  },
  logo: {
    width: '45px',
    height: '45px',
    backgroundColor: '#FACC15',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1E3A8A'
  },
  brandTitle: {
    fontSize: '1.75rem',
    fontWeight: 800,
    margin: 0,
    color: '#FACC15',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
  },
  userSummary: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  userAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #FACC15',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)'
  },
  userName: {
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#FACC15',
    marginBottom: '4px'
  },
  userEmail: {
    fontSize: '0.9rem',
    opacity: 0.9,
    color: '#E5E7EB'
  },
  sidebarNav: {
    display: 'flex',
    // flexDirection: 'column',
    gap: '0.75rem',
    flex: 1
  },
  sidebarItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 1.25rem',
    borderRadius: '12px',
    background: 'none',
    border: 'none',
    color: '#E5E7EB',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    textAlign: 'left',
    width: '100%',
    fontSize: '1rem',
    fontWeight: 500,
    position: 'relative',
    overflow: 'hidden'
  },
  sidebarItemActive: {
    backgroundColor: '#FACC15',
    color: '#1E3A8A',
    fontWeight: 700,
    transform: 'translateX(8px)',
    boxShadow: '0 8px 16px rgba(250, 204, 21, 0.3)',
    position: 'relative'
  },
  sidebarIcon: {
    width: '22px',
    height: '22px',
    flexShrink: 0,
    transition: 'transform 0.3s ease'
  },
  container: {
    maxWidth: '100%',
    margin: 0
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  },
  section1: {
    marginBottom: '2rem'
  },
  headerTitle: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 0.5rem 0'
  },
  headerSubtitle: {
    color: '#6b7280',
    margin: 0,
    fontSize: '1.1rem'
  },
  horizontalTabs: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: '0'
  },
  horizontalTab: {
    padding: '1rem 1.5rem',
    border: 'none',
    background: 'none',
    color: '#6b7280',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    borderBottom: '3px solid transparent',
    borderRadius: '0'
  },
  horizontalTabActive: {
    color: '#1E3A8A',
    borderBottom: '3px solid #1E3A8A',
    fontWeight: 600
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid #e5e7eb'
  },
  profileAvatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid #FACC15'
  },
  profileInfo: {
    flex: 1
  },
  profileName: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 0.5rem 0'
  },
  profileText: {
    color: '#6b7280',
    margin: '0.25rem 0'
  },
  profileActions: {
    display: 'flex',
    gap: '1rem'
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 1rem 0'
  },
  profileDetails: {
    display: 'grid',
    gap: '1rem'
  },
  detailRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    alignItems: 'center',
    padding: '0.75rem 0',
    borderBottom: '1px solid #e5e7eb'
  },
  detailLabel: {
    fontWeight: 600,
    color: '#6b7280'
  },
  detailValue: {
    color: '#111827',
    margin: 0
  },
  muted: {
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  btn: {
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fontSize: '0.9rem',
    textDecoration: 'none',
    display: 'inline-block',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  },
  btnPrimary: {
    backgroundColor: '#1E3A8A',
    color: 'white'
  },
  btnSecondary: {
    backgroundColor: '#FACC15',
    color: '#1E3A8A',
    fontWeight: 700
  },
  ordersFilters: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  filterButtons: {
    display: 'flex',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  filterBtn: {
    padding: '0.5rem 1rem',
    border: 'none',
    background: 'white',
    color: '#6b7280',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  filterBtnActive: {
    backgroundColor: '#1E3A8A',
    color: 'white'
  },
  ordersCount: {
    marginLeft: 'auto',
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '1rem'
  },
  tableHeader: {
    textAlign: 'left',
    padding: '1rem 0.75rem',
    fontWeight: 600,
    color: '#6b7280',
    borderBottom: '2px solid #e5e7eb'
  },
  tableCell: {
    padding: '1rem 0.75rem',
    borderBottom: '1px solid #e5e7eb',
    color: '#111827'
  },
  tableRow: {
    transition: 'background-color 0.3s ease'
  },
  statusPill: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    textTransform: 'capitalize'
  },
  statusDelivered: {
    backgroundColor: '#dcfce7',
    color: '#166534'
  },
  statusShipped: {
    backgroundColor: '#dbeafe',
    color: '#1e40af'
  },
  statusPending: {
    backgroundColor: '#fef3c7',
    color: '#92400e'
  },
  wishlistGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem'
  },
  wishlistCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease'
  },
  wishlistImage: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    borderRadius: '8px',
    marginBottom: '1rem'
  },
  wishlistTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 0.5rem 0'
  },
  wishlistPrice: {
    color: '#6b7280',
    margin: '0 0 1rem 0'
  },
  addBtn: {
    backgroundColor: '#FACC15',
    color: '#1E3A8A',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  paymentGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.5rem'
  },
  smallCard: {
    background: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    minWidth: '220px',
    flex: 1
  },
  smallCardTitle: {
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 0.5rem 0'
  },
  smallCardText: {
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  supportHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  supportTicketBtn: {
    backgroundColor: '#1E3A8A',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  supportInfo: {
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  ticket: {
    background: 'white',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  ticketInfo: {
    flex: 1
  },
  ticketTitle: {
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 0.25rem 0'
  },
  ticketId: {
    color: '#6b7280',
    fontSize: '0.8rem',
    margin: 0
  },
  ticketStatus: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600
  },
  ticketStatusOpen: {
    backgroundColor: '#fef3c7',
    color: '#92400e'
  },
  ticketStatusClosed: {
    backgroundColor: '#dcfce7',
    color: '#166534'
  },
  settingsSection: {
    background: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  },
  settingsTitle: {
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 1rem 0'
  },
  settingsButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  settingsBtn: {
    padding: '0.75rem 1rem',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    background: 'white',
    color: '#111827',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'left'
  },
  settingsBtnDanger: {
    color: '#dc2626',
    borderColor: '#fecaca'
  }
};

// Hover effects
const hoverEffects = {
  sidebarItem: {
    ':hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      transform: 'translateX(5px)'
    }
  },
  btn: {
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
    }
  },
  wishlistCard: {
    ':hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
    }
  },
  addBtn: {
    ':hover': {
      backgroundColor: '#eab308',
      transform: 'scale(1.05)'
    }
  },
  supportTicketBtn: {
    ':hover': {
      backgroundColor: '#1e40af',
      transform: 'translateY(-2px)'
    }
  },
  settingsBtn: {
    ':hover': {
      backgroundColor: '#f8f9fa',
      borderColor: '#1E3A8A'
    }
  },
  tableRow: {
    ':hover': {
      backgroundColor: '#f8f9fa'
    }
  }
};

// Profile Tab Component
const ProfileTab = ({ user, onEditProfile, onChangePassword, onRefreshProfile }) => {
    return (
    <div style={accountStyles.card}>
      <div style={accountStyles.profileHeader}>
        <img 
          src={user?.avatar || '/src/assets/img/Logo.png'} 
          alt="avatar" 
          style={accountStyles.profileAvatar}
        />
        <div style={{ marginLeft: 16 }}>
          <label style={{ display: 'inline-block' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
              const file = e.target.files && e.target.files[0];
              if (!file) return;
              try {
                const fd = new FormData();
                fd.append('file', file);
                const defaultEp = import.meta.env.VITE_UPLOAD_URL || '/upload';
                let url = '';
                try {
                  const res = await request(defaultEp, { method: 'POST', body: fd, headers: {} });
                  url = res?.data?.url || res?.url || res?.location || res?.data?.location || '';
                } catch (_) {}
                if (!url) {
                  const candidates = ['/files/upload', '/media/upload', '/images/upload'];
                  for (const ep of candidates) {
                    try {
                      const res = await request(ep, { method: 'POST', body: fd, headers: {} });
                      url = res?.data?.url || res?.url || res?.location || res?.data?.location || '';
                      if (url) break;
                    } catch (err) {}
                  }
                }
                if (!url) {
                  window.alert('No upload endpoint available. Showing local preview only.');
                  const previewUrl = URL.createObjectURL(file);
                  // attempt to save preview as avatar anyway for UX; backend won't accept blob URL
                  try { await request('/auth/profile', { method: 'PUT', body: { avatar: previewUrl } }); } catch(e) {}
                  if (onRefreshProfile) { try { await onRefreshProfile(); } catch(e) {} }
                  return;
                }
                // Save avatar URL to profile
                try {
                  const saveRes = await request('/auth/profile', { method: 'PUT', body: { avatar: url } });
                  if (saveRes && (saveRes.success || saveRes.ok)) {
                    window.alert('Profile photo updated');
                    if (onRefreshProfile) { try { await onRefreshProfile(); } catch(e) {} }
                    return;
                  }
                } catch (e2) {}
                window.alert('Failed to save profile photo');
              } catch (err) {
                console.error('Avatar upload failed', err);
                window.alert('Failed to upload image');
              }
            }} />
            <span style={{ cursor: 'pointer', color: '#1E3A8A', textDecoration: 'underline', fontSize: 13 }}>Change photo</span>
          </label>
        </div>
        <div style={accountStyles.profileInfo}>
          <h3 style={accountStyles.profileName}>{user?.name || 'اسم المستخدم'}</h3>
          <p style={accountStyles.profileText}>{user?.email || 'email@example.com'}</p>
          <p style={accountStyles.profileText}>{user?.phone || '0123456789'}</p>
        </div>
        <div style={accountStyles.profileActions}>
          <button 
            style={{...accountStyles.btn, ...accountStyles.btnPrimary}}
            onClick={() => onEditProfile && onEditProfile(user)}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            }}
          >
            Edit Profile
          </button>
          <button 
            style={{...accountStyles.btn, ...accountStyles.btnSecondary}}
            onClick={() => onChangePassword && onChangePassword()}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            }}
          >
            Change Password
          </button>
        </div>
      </div>
      
      <div style={accountStyles.gridTwo}>
        <div style={accountStyles.card}>
          <h4 style={accountStyles.sectionTitle}>Profile Details</h4>
          <div style={accountStyles.profileDetails}>
            <div style={accountStyles.detailRow}>
              <dt style={accountStyles.detailLabel}>Full name</dt>
              <dd style={accountStyles.detailValue}>{user?.name || '-'}</dd>
            </div>
            <div style={accountStyles.detailRow}>
              <dt style={accountStyles.detailLabel}>Email</dt>
              <dd style={accountStyles.detailValue}>{user?.email || '-'}</dd>
            </div>
            <div style={accountStyles.detailRow}>
              <dt style={accountStyles.detailLabel}>Phone</dt>
              <dd style={accountStyles.detailValue}>{user?.phone || '-'}</dd>
            </div>
            <div style={accountStyles.detailRow}>
              <dt style={accountStyles.detailLabel}>Address</dt>
              <dd style={accountStyles.detailValue}>{user?.address || '-'}</dd>
            </div>
          </div>
        </div>

        <div style={accountStyles.card}>
          <h4 style={accountStyles.sectionTitle}>Account Activity</h4>
          <p style={accountStyles.muted}>Last login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : '—'}</p>
          <p style={accountStyles.muted}>Member since: {user?.createdAt ? new Date(user.createdAt).getFullYear() : '—'}</p>
        </div>
        </div>
      </div>
    );
};

// Orders Tab Component (renders orders provided via props)
const OrdersTab = ({ orders = [] }) => {
  const [filter, setFilter] = useState('6m');

  return (
    <div style={accountStyles.card}>
      <div style={accountStyles.ordersFilters}>
        <div style={accountStyles.filterButtons}>
          <button 
            style={{
              ...accountStyles.filterBtn,
              ...(filter === '1m' ? accountStyles.filterBtnActive : {})
            }}
            onClick={() => setFilter('1m')}
          >
            Last month
          </button>
          <button 
            style={{
              ...accountStyles.filterBtn,
              ...(filter === '6m' ? accountStyles.filterBtnActive : {})
            }}
            onClick={() => setFilter('6m')}
          >
            6 months
          </button>
          <button 
            style={{
              ...accountStyles.filterBtn,
              ...(filter === '1y' ? accountStyles.filterBtnActive : {})
            }}
            onClick={() => setFilter('1y')}
          >
            Year
          </button>
        </div>
        <div style={accountStyles.ordersCount}>Showing {orders.length} orders</div>
          </div>

      {orders.length === 0 ? (
        <div style={accountStyles.muted}>No orders found. The backend may not have an orders endpoint yet.</div>
      ) : (
        <table style={accountStyles.table}>
          <thead>
            <tr>
              <th style={accountStyles.tableHeader}>Order</th>
              <th style={accountStyles.tableHeader}>Date</th>
              <th style={accountStyles.tableHeader}>Status</th>
              <th style={accountStyles.tableHeader}>Total</th>
              <th style={accountStyles.tableHeader}></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id || o.id} style={accountStyles.tableRow}>
                <td style={accountStyles.tableCell}>{o._id || o.id}</td>
                <td style={accountStyles.tableCell}>{o.date || o.createdAt || '-'}</td>
                <td style={accountStyles.tableCell}>
                  <span style={{
                    ...accountStyles.statusPill,
                    ...(o.status === 'delivered' ? accountStyles.statusDelivered : {}),
                    ...(o.status === 'shipped' ? accountStyles.statusShipped : {}),
                    ...(o.status === 'pending' ? accountStyles.statusPending : {})
                  }}>
                    {o.status || '—'}
                  </span>
                </td>
                <td style={accountStyles.tableCell}>${(o.total || 0).toFixed ? (o.total).toFixed(2) : (o.total || 0)}</td>
                <td style={accountStyles.tableCell}>
                  <button style={{...accountStyles.btn, ...accountStyles.btnSecondary}}>View Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// Wishlist Tab Component (renders favorites from backend)
const WishlistTab = ({ favorites = [], onAddToCart, onRemoveFavorite }) => {
  return (
    <div style={accountStyles.card}>
      <div style={accountStyles.wishlistGrid}>
        {favorites.length === 0 ? (
          <div style={accountStyles.muted}>No favorites yet.</div>
        ) : (
          favorites.map(f => {
            const product = f.productId || f;
            const id = product._id || product.id;
            const img = product.image || (product.images && product.images[0]) || '/src/assets/img/Frame.png';
            const name = product.name || product.title || 'Product';
            const price = product.price || product.priceUSD || 0;
            return (
              <div key={id} style={accountStyles.wishlistCard}>
                <img src={img} alt={name} style={accountStyles.wishlistImage} />
                <div>
                  <div>
                    <h6 style={accountStyles.wishlistTitle}>{name}</h6>
                    <p style={accountStyles.wishlistPrice}>${price}</p>
                  </div>
                  <div style={{display: 'flex', gap: '0.5rem'}}>
                    <button style={accountStyles.addBtn} onClick={() => onAddToCart && onAddToCart(id)}>Add to Cart</button>
                    <button style={{...accountStyles.btn, border: '1px solid #e5e7eb'}} onClick={() => onRemoveFavorite && onRemoveFavorite(id)}>Remove</button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// Payment Tab Component (uses backend-provided payments and addresses)
const PaymentTab = ({ payments = [], addresses = [] }) => {
  return (
    <div style={accountStyles.card}>
      <div style={accountStyles.paymentGrid}>
        {payments.length === 0 ? (
          <div style={accountStyles.smallCard}>
            <h4 style={accountStyles.smallCardTitle}>Payment Methods</h4>
            <div style={accountStyles.smallCardText}>No saved payment methods.</div>
          </div>
        ) : (
          payments.map(p => (
            <div key={p._id || p.id} style={accountStyles.smallCard}>
              <h4 style={accountStyles.smallCardTitle}>{p.brand ? `${p.brand} • **** ${p.last4}` : 'Card'}</h4>
              <div style={accountStyles.smallCardText}>{p.display || `${p.type || 'Card'} • Exp: ${p.expiry || '—'}`}</div>
            </div>
          ))
        )}

        {addresses.length === 0 ? (
          <div style={accountStyles.smallCard}>
            <h4 style={accountStyles.smallCardTitle}>Shipping Addresses</h4>
            <div style={accountStyles.smallCardText}>No saved addresses.</div>
          </div>
        ) : (
          addresses.map(a => (
            <div key={a._id || a.id} style={accountStyles.smallCard}>
              <h4 style={accountStyles.smallCardTitle}>{a.label || 'Address'}</h4>
              <div style={accountStyles.smallCardText}>{a.line || a.address || a.street}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Support Tab Component
const SupportTab = ({ tickets = [] }) => {
  return (
    <div style={accountStyles.card}>
      <div style={accountStyles.supportHeader}>
        <button style={accountStyles.supportTicketBtn}>Open Support Ticket</button>
        <p style={accountStyles.supportInfo}>We typically reply within 24 hours.</p>
      </div>
      <div>
        {tickets.length === 0 ? (
          <div style={accountStyles.muted}>No support tickets found.</div>
        ) : (
          tickets.map(t => (
            <div key={t._id || t.id} style={accountStyles.ticket}>
              <div style={accountStyles.ticketInfo}>
                <h5 style={accountStyles.ticketTitle}>{t.subject || t.title}</h5>
                <p style={accountStyles.ticketId}>ID: {t._id || t.id}</p>
              </div>
              <div style={{
                ...accountStyles.ticketStatus,
                ...(t.status === 'open' ? accountStyles.ticketStatusOpen : accountStyles.ticketStatusClosed)
              }}>
                {t.status}
              </div>
            </div>
          ))
        )}
      </div>
          </div>
  );
};

// Settings Tab Component
const SettingsTab = ({ onChangePassword, onManageGoogle, onLogoutAll, onDeleteAccount }) => {
  return (
    <div style={accountStyles.card}>
      <div style={accountStyles.settingsSection}>
        <h4 style={accountStyles.settingsTitle}>Account Settings</h4>
        <div style={accountStyles.settingsButtons}>
          <button style={accountStyles.settingsBtn} onClick={() => onChangePassword && onChangePassword()}>Change Password</button>
          <button style={accountStyles.settingsBtn} onClick={() => onManageGoogle && onManageGoogle()}>Manage Google Login</button>
          <button style={accountStyles.settingsBtn} onClick={() => onLogoutAll && onLogoutAll()}>Logout from all devices</button>
          <button style={{...accountStyles.settingsBtn, ...accountStyles.settingsBtnDanger}} onClick={() => onDeleteAccount && onDeleteAccount()}>Delete Account</button>
        </div>
      </div>
    </div>
  );
};

// Main Account Page Component
function AccountPage() {
  const [active, setActive] = useState('profile');
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [portfolioFields, setPortfolioFields] = useState({ storeName: '', businessDescription: '', website: '', logoUrl: '', contactPhone: '' });
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    // react-router query param support: allow linking directly to a tab
    try {
      const params = new URLSearchParams(window.location.search);
      const initialTab = params.get('tab');
      if (initialTab) setActive(initialTab);
    } catch (e) {}

    let mounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const profileRes = await request('/auth/profile');
        if (profileRes && profileRes.success && mounted) {
          setUser(profileRes.data.user);
        }
      } catch (e) {
        console.warn('Profile fetch failed:', e.message || e);
      }
      try {
        const favRes = await request('/favorites');
        if (favRes && favRes.success && Array.isArray(favRes.data)) {
          setFavorites(favRes.data);
        } else if (Array.isArray(favRes)) {
          setFavorites(favRes);
        }
      } catch (e) {
        console.warn('Favorites fetch failed:', e.message || e);
      }
      try {
        const cartRes = await request('/cart');
        if (cartRes && cartRes.success && cartRes.data && Array.isArray(cartRes.data.items)) {
          setCart(cartRes.data.items);
        } else if (Array.isArray(cartRes)) {
          setCart(cartRes);
        }
      } catch (e) {
        console.warn('Cart fetch failed:', e.message || e);
      }
      try {
        const ordersRes = await request('/orders');
        if (ordersRes && ordersRes.success && Array.isArray(ordersRes.data)) {
          setOrders(ordersRes.data);
        } else if (Array.isArray(ordersRes)) {
          setOrders(ordersRes);
        } else {
          // No orders endpoint or no orders returned — keep empty
          setOrders([]);
        }
      } catch (e) {
        // orders endpoint may not exist yet — ignore silently
        console.warn('Orders fetch failed (may be absent):', e.message || e);
        setOrders([]);
      }
      // Payments
      try {
        const paymentsRes = await request('/payments');
        if (paymentsRes && paymentsRes.success && Array.isArray(paymentsRes.data)) {
          setPayments(paymentsRes.data);
        } else if (Array.isArray(paymentsRes)) {
          setPayments(paymentsRes);
        }
      } catch (e) {
        console.warn('Payments fetch failed (maybe not implemented):', e.message || e);
        setPayments([]);
      }
      // Addresses
      try {
        const addrRes = await request('/addresses');
        if (addrRes && addrRes.success && Array.isArray(addrRes.data)) {
          setAddresses(addrRes.data);
        } else if (Array.isArray(addrRes)) {
          setAddresses(addrRes);
        }
      } catch (e) {
        console.warn('Addresses fetch failed (maybe not implemented):', e.message || e);
        setAddresses([]);
      }
      // Support tickets
      try {
        const ticketsRes = await request('/support/tickets');
        if (ticketsRes && ticketsRes.success && Array.isArray(ticketsRes.data)) {
          setTickets(ticketsRes.data);
        } else if (Array.isArray(ticketsRes)) {
          setTickets(ticketsRes);
        }
      } catch (e) {
        console.warn('Tickets fetch failed (maybe not implemented):', e.message || e);
        setTickets([]);
      }
      if (mounted) setLoading(false);
    }
    loadData();
    return () => { mounted = false; };
  }, []);

  // Determine trader visibility before effects that reference it
  const canSeePortfolio = (!!user && ((user.role === 'trader' && (user.traderStatus === 'approved' || !user.traderStatus)) || user.isTrader)) || (AuthService && typeof AuthService.isTrader === 'function' && AuthService.isTrader());

  // If user navigates to portfolio but isn't a trader, push back to profile
  useEffect(() => {
    if (active === 'portfolio' && !canSeePortfolio) {
      setActive('profile');
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('tab', 'profile');
        window.history.replaceState({}, '', url.toString());
      } catch (e) {}
    }
  }, [active, canSeePortfolio]);

  async function handleAddToCart(productId) {
    try {
      const res = await request('/cart/add', { method: 'POST', body: { productId, quantity: 1 } });
      if (res && res.success) {
        // refresh cart
        const cartRes = await request('/cart');
        if (cartRes && cartRes.success && cartRes.data && Array.isArray(cartRes.data.items)) {
          setCart(cartRes.data.items);
        }
      }
    } catch (e) {
      console.error('Add to cart failed:', e.message || e);
    }
  }

  async function handleRemoveFavorite(productId) {
    try {
      const res = await request(`/favorites/remove/${productId}`, { method: 'DELETE' });
      if (res && res.success) {
        // remove from local state
        setFavorites(prev => prev.filter(f => {
          const pid = (f.productId && (f.productId._id || f.productId.id)) || (f._id || f.id);
          return pid !== productId && pid !== String(productId);
        }));
      }
    } catch (e) {
      console.error('Remove favorite failed:', e.message || e);
    }
  }

  async function handleEditProfile(currentUser) {
    const name = window.prompt('Full name:', currentUser?.name || '');
    if (name === null) return; // cancelled
    const phone = window.prompt('Phone number:', currentUser?.phone || '');
    if (phone === null) return;
    const address = window.prompt('Address:', currentUser?.address || '');
    if (address === null) return;

    const body = { name, phone, address };

    const endpoints = ['/auth/profile', '/users/me', '/users/profile'];
    for (const ep of endpoints) {
      try {
        const res = await request(ep, { method: 'PUT', body });
        if (res && (res.success || res.ok)) {
          // refresh profile
          try {
            const profileRes = await request('/auth/profile');
            if (profileRes && profileRes.success) setUser(profileRes.data.user);
          } catch (e) {}
          window.alert('Profile updated');
          return;
        }
      } catch (e) {
        // try next
      }
    }

    window.alert('Update profile endpoint not available on backend.');
  }

  // ----- Settings handlers -----
  async function handleChangePassword() {
    const currentPassword = window.prompt('Enter current password:');
    if (!currentPassword) return;
    const newPassword = window.prompt('Enter new password:');
    if (!newPassword) return;

    const endpoints = ['/auth/change-password', '/auth/password', '/users/change-password'];
    for (const ep of endpoints) {
      try {
        const res = await request(ep, { method: 'POST', body: { currentPassword, newPassword } });
        if (res && (res.success || res.ok)) {
          window.alert('Password changed successfully. Please login again.');
          AuthService.logout();
          window.location.href = '/';
          return;
        }
      } catch (e) {
        // try next
      }
    }
    window.alert('Change password endpoint not available on backend.');
  }

  function handleManageGoogleLogin() {
    // Open backend OAuth link if available
    const url = `${API_BASE}/auth/google`;
    window.open(url, '_blank');
  }

  async function handleLogoutAllDevices() {
    try {
      const res = await request('/auth/logout-all', { method: 'POST' });
      // if backend supports it, it will invalidate tokens
      AuthService.logout();
      window.alert('Logged out from all devices (if supported).');
      window.location.href = '/';
    } catch (e) {
      // fallback to local logout
      AuthService.logout();
      window.alert('Local logout complete. Backend may not support logout-all.');
      window.location.href = '/';
    }
  }

  async function handleDeleteAccount() {
    const ok = window.confirm('Are you sure you want to DELETE your account? This action cannot be undone.');
    if (!ok) return;

    const candidates = ['/auth/delete', '/auth', '/users/me', '/users/delete'];
    for (const ep of candidates) {
      try {
        const res = await request(ep, { method: 'DELETE' });
        if (res && (res.success || res.ok)) {
          AuthService.logout();
          window.alert('Account deleted. Redirecting to home.');
          window.location.href = '/';
          return;
        }
      } catch (e) {
        // try next
      }
    }
    window.alert('Delete account endpoint not available on backend.');
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    ...(canSeePortfolio ? [{ id: 'portfolio', label: 'Portfolio', icon: User }] : []),
    { id: 'orders', label: 'Orders', icon: ListChecks },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'support', label: 'Support', icon: LifeBuoy },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];
  
  // Persist portfolio fields when user loads
  useEffect(() => {
    if (!user) return;
    setPortfolioFields({
      storeName: user.storeName || '',
      businessDescription: user.businessDescription || user.businessDescription || '',
      website: user.website || '',
      logoUrl: user.avatar || '',
      contactPhone: user.phone || ''
    });
  }, [user]);

  async function handleSavePortfolio(fields) {
    // re-use update profile endpoint
    try {
      const res = await request('/auth/profile', { method: 'PUT', body: { storeName: fields.storeName, businessDescription: fields.businessDescription, website: fields.website, avatar: fields.logoUrl, phone: fields.contactPhone } });
      if (res && (res.success || res.ok)) {
        // refresh profile
        try {
          const profileRes = await request('/auth/profile');
          if (profileRes && profileRes.success) setUser(profileRes.data.user);
        } catch (e) {}
        window.alert('Portfolio saved');
        return;
      }
    } catch (e) {
      console.error('Save portfolio failed', e);
    }
    window.alert('Failed to save portfolio (backend may not support fields)');
  }

  function handleViewAsVisitor() {
    // Navigate to seller public page (use user id or storeName slug if available)
    const id = user && (user._id || user.id);
    if (id) {
      window.open(`/seller/${id}`, '_blank');
    } else {
      window.alert('No user id available to view public page');
    }
  }

// Portfolio Tab Component — use internal local state to avoid parent overwrites while typing
const PortfolioTab = ({ initialFields = {}, onSave, onPreviewToggle, onViewVisitor, preview }) => {
  const [local, setLocal] = React.useState({ ...initialFields });

  // sync when initialFields change (e.g., on load)
  React.useEffect(() => {
    setLocal({ ...initialFields });
  }, [initialFields]);

  return (
    <div style={accountStyles.card}>
      <h4 style={accountStyles.sectionTitle}>Portfolio / Store</h4>
      <div style={{ display: 'grid', gap: '1rem' }}>
        <label>
          <div style={accountStyles.detailLabel}>Store name</div>
          <input value={local.storeName || ''} onChange={e => setLocal(prev => ({ ...prev, storeName: e.target.value }))} style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #e5e7eb' }} />
        </label>
        <label>
          <div style={accountStyles.detailLabel}>Logo image</div>
          <input type="file" accept="image/*" onChange={async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try {
              const fd = new FormData();
              fd.append('file', file);
              const defaultEp = import.meta.env.VITE_UPLOAD_URL || '/upload';
              let url = '';
              try {
                const res = await request(defaultEp, { method: 'POST', body: fd, headers: {} });
                url = res?.data?.url || res?.url || res?.location || res?.data?.location || '';
              } catch (_) {}
              if (!url) {
                // try known fallbacks
                const candidates = ['/files/upload', '/media/upload', '/images/upload'];
                for (const ep of candidates) {
                  try {
                    const res = await request(ep, { method: 'POST', body: fd, headers: {} });
                    url = res?.data?.url || res?.url || res?.location || res?.data?.location || '';
                    if (url) break;
                  } catch (err) {}
                }
              }
              if (url) {
                setLocal(prev => ({ ...prev, logoUrl: url }));
                return;
              }
              window.alert('No upload endpoint available. Showing local preview only.');
              const previewUrl = URL.createObjectURL(file);
              setLocal(prev => ({ ...prev, logoUrl: previewUrl }));
            } catch (err) {
              console.error('Upload failed', err);
              window.alert('Failed to upload image');
            }
          }} />
          {local.logoUrl && (
            <div style={{ marginTop: 8 }}>
              <img src={local.logoUrl} alt="logo" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid #e5e7eb' }} />
            </div>
          )}
        </label>
        <label>
          <div style={accountStyles.detailLabel}>Contact phone</div>
          <input value={local.contactPhone || ''} onChange={e => setLocal(prev => ({ ...prev, contactPhone: e.target.value }))} style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #e5e7eb' }} />
        </label>
        <label>
          <div style={accountStyles.detailLabel}>Website</div>
          <input value={local.website || ''} onChange={e => setLocal(prev => ({ ...prev, website: e.target.value }))} style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #e5e7eb' }} />
        </label>
        <label>
          <div style={accountStyles.detailLabel}>Description</div>
          <textarea value={local.businessDescription || ''} onChange={e => setLocal(prev => ({ ...prev, businessDescription: e.target.value }))} rows={6} style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #e5e7eb' }} />
        </label>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button style={{ ...accountStyles.btn, ...accountStyles.btnPrimary }} onClick={async () => {
                try {
                  await (onSave && onSave(local));
                } catch (e) {
                  if (e && (e.status === 401 || String(e).includes('401'))) {
                    window.alert('Please login to save your portfolio.');
                  }
                }
              }}>Save</button>
          <button style={{ ...accountStyles.btn, ...accountStyles.btnSecondary }} onClick={() => onPreviewToggle && onPreviewToggle(!preview)}>{preview ? 'Close preview' : 'Preview'}</button>
          <button style={{ ...accountStyles.btn }} onClick={() => onViewVisitor && onViewVisitor()}>View as visitor</button>
        </div>

        {preview && (
          <div style={{ marginTop: 12, padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={local.logoUrl || '/src/assets/img/Logo.png'} alt="logo" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }} />
              <div>
                <h3 style={{ margin: 0 }}>{local.storeName || 'Store name'}</h3>
                <p style={{ margin: '4px 0' }}>{local.businessDescription || 'Store description preview...'}</p>
                {local.website && <a href={local.website} target="_blank" rel="noreferrer">{local.website}</a>}
                {local.contactPhone && <div style={{ marginTop: 6 }}>Phone: {local.contactPhone}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

  return (
    <>
    <Nav/>
    <div style={{ ...accountStyles.wrapper,display: 'flex', justifyContent: 'center', alignItems: 'center'  }}>
      <main style={accountStyles.main}>
        <div style={accountStyles.container}>
          <div style={accountStyles.card}>
            <section className='section1' style={accountStyles.header}>
              <h2 style={accountStyles.headerTitle}>My Account</h2>
              <p style={accountStyles.headerSubtitle}>Manage your profile, orders, wishlist and settings</p>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0rem',
                marginTop: '1.5rem',
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '12px',
                border: '1px solid #e5e7eb'
              }}>
                <img 
                  src={user?.avatar || '/src/assets/img/Logo.png'} 
                  alt="avatar" 
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #FACC15'
                  }}
                />
                <div>
                  <div style={{
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: '#111827',
                    marginBottom: '4px'
                  }}>
                    {user?.name || 'Guest'}
                  </div>
                  <div style={{
                    fontSize: '0.9rem',
                    color: '#6b7280'
                  }}>
                    {user?.email || '—'}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div style={accountStyles.horizontalTabs}>
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    style={{
                      ...accountStyles.horizontalTab,
                      ...(active === tab.id ? accountStyles.horizontalTabActive : {})
                    }}
                    onClick={() => setActive(tab.id)}
                    onMouseEnter={(e) => {
                      if (active !== tab.id) {
                        e.target.style.color = '#1E3A8A';
                        e.target.style.backgroundColor = '#f8f9fa';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (active !== tab.id) {
                        e.target.style.color = '#6b7280';
                        e.target.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {active === 'profile' && <ProfileTab user={user} onEditProfile={handleEditProfile} onChangePassword={handleChangePassword} onRefreshProfile={async () => {
                try {
                  const profileRes = await request('/auth/profile');
                  if (profileRes && profileRes.success) setUser(profileRes.data.user);
                } catch (e) {}
              }} />}
              {canSeePortfolio && active === 'portfolio' && <PortfolioTab initialFields={portfolioFields} onSave={handleSavePortfolio} onPreviewToggle={setPreviewMode} onViewVisitor={handleViewAsVisitor} preview={previewMode} />}
              {active === 'orders' && <OrdersTab orders={orders} />}
              {active === 'wishlist' && <WishlistTab favorites={favorites} onAddToCart={handleAddToCart} onRemoveFavorite={handleRemoveFavorite} />}
              {active === 'payment' && <PaymentTab payments={payments} addresses={addresses} />}
              {active === 'support' && <SupportTab tickets={tickets} />}
              {active === 'settings' && <SettingsTab onChangePassword={handleChangePassword} onManageGoogle={handleManageGoogleLogin} onLogoutAll={handleLogoutAllDevices} onDeleteAccount={handleDeleteAccount} />}
            </section>
          </div>
        </div>
      </main>
    </div>
    </>
  );
}

export default AccountPage;
