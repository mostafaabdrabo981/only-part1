import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/nav.css';
import logo from '../assets/img/Logo Container.svg';
import { 
    FaShoppingCart, 
    FaTimes, 
    FaHeart, 
    FaUser, 
    FaSignInAlt, 
    FaUserPlus, 
    FaCog, 
    FaSignOutAlt, 
    FaSearch, 
    FaHome, 
    FaTasks, 
    FaCreditCard, 
    FaStore, 
    FaChartLine, 
    FaQuestionCircle, 
    FaInfoCircle, 
    FaToolbox, 
    FaStar, 
    FaTruck, 
    FaPhone, 
    FaCar, 
    FaMoneyBillWave, 
    FaUniversity, 
    FaMobileAlt,

    FaList,
    FaClock,
    FaCheckCircle,
    FaTimesCircle,
    FaSyncAlt,
    FaDownload,
    FaChartBar,
    FaInbox,
    FaEnvelope,
    FaPaperclip,
    FaFilePdf,
    FaFile,
    FaCheck,
    FaCalendarCheck,
    FaCalendarTimes,
    FaEye,
    FaExternalLinkAlt,
    FaPaperPlane,
    FaPlus,
    FaEdit,
    FaTrash,
    FaBox,
    FaCrown,
    FaBell,

} from 'react-icons/fa';

// Import services (assuming they are already converted to functional modules)
import { getCartItems, clearCart, updateQuantity, removeFromCart } from '../services/CartService';
import { getFavoriteItems, removeFromFavorites, addToFavorites } from '../services/FavoritesService';
import { getCurrentUser, logout, isLoggedIn } from '../services/AuthService';
import * as StorageService from '../services/StorageService';

function Nav() {
    const [cartOpen, setCartOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [favoritesOpen, setFavoritesOpen] = useState(false);
    const [mainMenuOpen, setMainMenuOpen] = useState(false);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [ordersModalOpen, setOrdersModalOpen] = useState(false);

    const [user, setUser] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [favoriteItems, setFavoriteItems] = useState([]);

    const navigate = useNavigate();

    // Load user, cart, and favorites on component mount
    useEffect(() => {
        const loadData = async () => {
            const currentUser = getCurrentUser();
            console.log('Current user:', currentUser); // للتشخيص
            setUser(currentUser);

            // If not logged in, skip protected requests to avoid 401 noise
            if (!currentUser) {
                setCartItems([]);
                setFavoriteItems([]);
                return;
            }

            try {
                const cartData = await getCartItems();
                setCartItems(cartData || []); // Ensure it's always an array
            } catch (error) {
                console.error("Error loading cart items:", error);
                setCartItems([]);
            }

            try {
                const favoriteData = await getFavoriteItems();
                setFavoriteItems(favoriteData || []); // Ensure it's always an array
            } catch (error) {
                console.error("Error loading favorite items:", error);
                setFavoriteItems([]);
            }
        };
        loadData();

        // Event listeners for cart/favorites updates (if services emit events)
        // For now, we'll rely on re-fetching or prop drilling for updates
    }, []);

    // إضافة useEffect جديد لمراقبة تغييرات المستخدم
    useEffect(() => {
        console.log('User state changed:', user); // للتشخيص
    }, [user]);

    // Update cart/favorites when they change (e.g., from other components)
    useEffect(() => {
        // This effect will re-run if cartItems or favoriteItems state changes
        // which would happen if add/remove functions were called from this component
        // For external updates, a global state management or event emitter would be needed.
    }, [cartItems, favoriteItems]);

    const openCart = async () => {
        console.log('openCart clicked');
        // Open the cart UI immediately (optimistic) to ensure visible even if API fails
        try { document.body.style.overflow = 'hidden'; } catch (e) {}
        setUser(getCurrentUser());
        setCartOpen(true);

        // Fetch cart items in background; if unauthorized show guest message
        try {
            const cartData = await getCartItems();
            setCartItems(cartData || []);
        } catch (error) {
            console.error("Error refreshing cart items:", error);
            setCartItems([]);
            // If 401 unauthorized, prompt login but keep sidebar open
            if (error && (error.status === 401 || String(error).includes('401'))) {
                // show a small inline message inside cart: handled by render (cart shows empty state)
                console.log('Cart API returned 401 - user not authenticated');
            }
        }
    };
    const closeCart = () => setCartOpen(false);
    
    // Ensure body overflow reset when cart closes
    const _closeCart = () => {
        console.log('closeCart clicked');
        try { document.body.style.overflow = ''; } catch (e) {}
        setCartOpen(false);
        setCartItems([]);
    };

    const handleUserButton = () => setUserMenuOpen(true);
    const closeUserMenu = () => setUserMenuOpen(false);

    const openFavoritesSidebar = async () => {
        console.log('openFavoritesSidebar clicked');
        try { document.body.style.overflow = 'hidden'; } catch (e) {}
        setFavoritesOpen(true);
        try {
            const favoriteData = await getFavoriteItems();
            setFavoriteItems(favoriteData || []);
        } catch (error) {
            console.error("Error refreshing favorite items:", error);
            setFavoriteItems([]);
            if (error && (error.status === 401 || String(error).includes('401'))) {
                console.log('Favorites API returned 401 - user not authenticated');
            }
        }
    };
    const closeFavoritesSidebar = () => {
        console.log('closeFavoritesSidebar clicked');
        try { document.body.style.overflow = ''; } catch (e) {}
        setFavoritesOpen(false);
    };

    const openMainMenu = () => {
        // تحديث المستخدم من التخزين قبل فتح القائمة لضمان إظهار عناصر التاجر فوراً
        setUser(getCurrentUser());
        setMainMenuOpen(true);
    };
    const closeMainMenu = () => setMainMenuOpen(false);

    const openPaymentModal = () => {
        setPaymentModalOpen(true);
        try { document.body.style.overflow = 'hidden'; } catch {}
    };
    const closePaymentModal = () => {
        setPaymentModalOpen(false);
        try { document.body.style.overflow = ''; } catch {}
    };
    
    const openOrdersModal = () => {
        setOrdersModalOpen(true);
        try { document.body.style.overflow = 'hidden'; } catch {}
    };
    const closeOrdersModal = () => {
        setOrdersModalOpen(false);
        try { document.body.style.overflow = ''; } catch {}
    };

    // إخفاء nav-container2 عند فتح أي سايدبار
    useEffect(() => {
        const navContainer2 = document.querySelector('.nav-container2');
        if (navContainer2) {
            if (cartOpen || userMenuOpen || favoritesOpen || mainMenuOpen || ordersModalOpen || paymentModalOpen) {
                navContainer2.style.opacity = '0';
                navContainer2.style.pointerEvents = 'none';
            } else {
                navContainer2.style.opacity = '1';
                navContainer2.style.pointerEvents = 'auto';
            }
        }
    }, [cartOpen, userMenuOpen, favoritesOpen, mainMenuOpen, ordersModalOpen, paymentModalOpen]);

    // Debug: monitor clicks on cart/favorite buttons if user reports they don't open
    useEffect(() => {
        const onDocClick = (e) => {
            const target = e.target;
            if (!target) return;
            if (target.closest && (target.closest('.cart-button') || target.closest('#cartSidebar') )) {
                console.log('document click on cart-button or cartSidebar', target);
            }
            if (target.closest && (target.closest('.favorite-link') || target.closest('#favoritesSidebar'))) {
                console.log('document click on favorite-link or favoritesSidebar', target);
            }
        };
        document.addEventListener('click', onDocClick, true);
        // expose debug helpers to window for manual triggering from console
        try { window.openCartDebug = openCart; window.openFavoritesDebug = openFavoritesSidebar; } catch (e) {}
        return () => {
            document.removeEventListener('click', onDocClick, true);
            try { delete window.openCartDebug; delete window.openFavoritesDebug; } catch (e) {}
        };
    }, []);

    // الاستماع لتغييرات التخزين لتحديث حالة المستخدم (وأيضاً دعم dispatch اليدوي)
    useEffect(() => {
        const onStorage = (e) => {
            try {
                // Try primary per-tab sessionStorage first
                let current = getCurrentUser();
                // If sessionStorage is empty, fallback to prefixed StorageService (localStorage)
                if (!current) {
                    try {
                        const pref = StorageService.get('user');
                        if (pref) {
                            current = JSON.parse(pref);
                            try { sessionStorage.setItem('onlypart_user', JSON.stringify(current)); } catch {}
                        } else {
                            // legacy fallback
                            const legacy = localStorage.getItem('user');
                            if (legacy) {
                                current = JSON.parse(legacy);
                                try { sessionStorage.setItem('onlypart_user', JSON.stringify(current)); } catch {}
                                try { StorageService.set('user', JSON.stringify(current)); } catch {}
                            }
                        }
                    } catch (err) {
                        // ignore parse errors
                    }
                }
                setUser(current);
            } catch (err) {
                // swallow to avoid noisy console
            }
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const handleLogout = () => {
        logout();
        setUser(null);
        navigate('/login'); // Redirect to login page after logout
    };

    const handleLoginLink = (e) => {
        e.preventDefault();
        navigate('/login');
        closeUserMenu();
        closeMainMenu();
    };

    const handleRegisterLink = (e) => {
        e.preventDefault();
        navigate('/register/client');
        closeUserMenu();
        closeMainMenu();
    };

    const handleAccountLink = (e) => {
        e.preventDefault();
        // Navigate to the implemented Account page
        navigate('/account');
        closeUserMenu();
    };

    const handleSettingsLink = (e) => {
        e.preventDefault();
        // Navigate to account page and open settings tab
        navigate('/account?tab=settings');
        closeUserMenu();
        closeMainMenu();
    };

    const handleConvertToTraderLink = (e) => {
        e.preventDefault();
        navigate('/convert-to-trader');
        closeMainMenu();
    };

    const handleTraderDashboardLink = (e) => {
        e.preventDefault();
        navigate('/trader-dashboard');
        closeMainMenu();
    };

    const handleHomeLink = (e) => {
        e.preventDefault();
        navigate('/home');
        closeMainMenu();
    };

    const handleProductsLink = (e) => {
        e.preventDefault();
        navigate('/products');
        closeMainMenu();
    };

    const handleCartLink = (e) => {
        e.preventDefault();
        openCart();
        closeMainMenu();
    };

    const handleFavoritesLink = (e) => {
        e.preventDefault();
        openFavoritesSidebar();
        closeMainMenu();
    };

    const handleAddAllToCart = () => {
        // Logic to add all favorite items to cart
        alert('Add all favorites to cart not implemented yet.');
    };

    return (
        <nav>
            <section className="nav-container1">
                <div className="logo">
                    <img src={logo} alt="logo" />
                </div>
                <div className="nav-buttons">
                    <button className="cart-button" onClick={openCart}>
                        <FaShoppingCart /> السلة
                        <span className="cart-item-count">{cartItems.length}</span>
                    </button>

                    <div id="cartSidebar" className={`cart-sidebar ${cartOpen ? 'open' : ''}`}>
                        <button className="close-btn" onClick={closeCart}>
                            <FaTimes />
                        </button>
                        <div className="cart-content-container">
                            {!isLoggedIn() ? (
                                <div className="empty-cart-login-prompt">
                                    <p style={{ textAlign: 'center', marginTop: '30px', fontSize: '1.1em', color: '#555' }}>لإضافة منتجات إلى السلة، يرجى تسجيل الدخول أو إنشاء حساب جديد.</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
                                        <Link to="/login" className="checkout-btn login-link-nav" style={{ textDecoration: 'none' }} onClick={closeCart}>تسجيل الدخول</Link>
                                        <Link to="/register/client" className="reset-btn register-link-nav" style={{ textDecoration: 'none' }} onClick={closeCart}>تسجيل جديد</Link>
                                    </div>
                                </div>
                            ) : cartItems.length === 0 ? (
                                <div className="empty-cart-message">
                                    <p style={{ textAlign: 'center', marginTop: '30px', fontSize: '1.1em', color: '#555' }}>السلة فارغة حالياً.</p>
                                    <p style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.9em', color: '#888' }}>مرحباً {user?.name || user?.email}!</p>
                                </div>
                            ) : (
                                <div className="cart-items">
                                    {cartItems.map(item => (
                                        <div key={item.id} className="cart-item">
                                            <img src={item.image} alt={item.name} className="cart-item-image" />
                                            <div className="cart-item-details">
                                                <h4 className="cart-item-title">{item.name}</h4>
                                                <p className="cart-item-price">{item.price.toFixed(2)} ر.س</p>
                                                <div className="cart-item-quantity-controls">
                                                    <button
                                                        aria-label="decrease"
                                                        onClick={() => {
                                                            const newQty = item.quantity - 1;
                                                            if (newQty <= 0) {
                                                                removeFromCart(item.id);
                                                            } else {
                                                                updateQuantity(item.id, newQty);
                                                            }
                                                            setCartItems(getCartItems());
                                                        }}
                                                    >
                                                        -
                                                    </button>
                                                    <span>{item.quantity}</span>
                                                    <button
                                                        aria-label="increase"
                                                        onClick={() => {
                                                            updateQuantity(item.id, item.quantity + 1);
                                                            setCartItems(getCartItems());
                                                        }}
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                            <button
                                                className="remove-item-btn"
                                                aria-label="remove"
                                                onClick={() => {
                                                    removeFromCart(item.id);
                                                    setCartItems(getCartItems());
                                                }}
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="cart-summary">
                                        <p>الإجمالي: {cartItems.reduce((total, i) => total + (i.price * i.quantity), 0).toFixed(2)} ر.س</p>
                                        <button onClick={() => { clearCart(); setCartItems([]); }}>مسح السلة</button>
                                        <Link to="/checkout" className="checkout-btn" onClick={closeCart}>إتمام الشراء</Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <button className="favorite-link" style={{ background: 'none', border: 'none', color: '#ff6b35', fontSize: '1.3em', marginRight: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={openFavoritesSidebar}>
                        <FaHeart /> المفضلة
                    </button>

                    <button className="user-button" onClick={handleUserButton}><FaUser /></button>
                    <div id="userMenu" className={`user-menu ${userMenuOpen ? 'open' : ''}`}>
                        <button className="close-btn" onClick={closeUserMenu}>
                            <FaTimes />
                        </button>
                        <div className="user-info">
                            {user ? (
                                <p>مرحباً, {user.name || user.email}</p>
                            ) : (
                                <p>الرجاء تسجيل الدخول</p>
                            )}
                        </div>
                        <ul style={{ listStyle: 'none', padding: '0', marginTop: '40px' }}>
                            {!user && (
                                <>
                                    <li><a href="#" className="login-link" onClick={handleLoginLink}><FaSignInAlt /> تسجيل الدخول</a></li>
                                    <li><a href="#" className="register-link" onClick={handleRegisterLink}><FaUserPlus /> تسجيل جديد</a></li>
                                </>
                            )}
                            {user && (
                                <>
                                    <li><a href="#" className="account-link" onClick={handleAccountLink}><FaUser /> حسابي</a></li>
                                    <li><a href="#" className="settings-link" onClick={handleSettingsLink}><FaCog /> الإعدادات</a></li>
                                    <li><a href="#" className="logout-link" onClick={handleLogout}><FaSignOutAlt /> تسجيل الخروج</a></li>
                                </>
                            )}
                        </ul>
                    </div>

                    <div id="favoritesSidebar" className={`favorites-sidebar ${favoritesOpen ? 'open' : ''}`}>
                        <button className="close-btn" onClick={closeFavoritesSidebar}>
                            <FaTimes />
                        </button>
                        <div className="favorites-header-sidebar">
                            <h2><FaHeart /> المفضلة</h2>
                            <p className="favorites-count-sidebar">{favoriteItems.length} منتجات في المفضلة</p>
                        </div>
                        <div className="favorites-list-sidebar">
                            {favoriteItems.length === 0 ? (
                                <p className="empty-favorites-message">قائمة المفضلة فارغة حالياً.</p>
                            ) : (
                                <div>
                                    {favoriteItems.map(item => (
                                        <div key={item.id} className="favorite-item-sidebar">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="favorite-item-image-sidebar"
                                            />
                                            <div className="favorite-item-details-sidebar">
                                                <h4 className="favorite-item-title-sidebar">{item.name}</h4>
                                                <p className="favorite-item-price-sidebar">{item.price.toFixed(2)} ر.س</p>
                                                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                                    <button
                                                        className="checkout-btn"
                                                        onClick={() => {
                                                            navigate(`/page/details/${item.id}`);
                                                            closeFavoritesSidebar();
                                                        }}
                                                    >
                                                        عرض التفاصيل
                                                    </button>
                                                </div>
                                            </div>
                                            <button
                                                className="remove-favorite-btn-sidebar"
                                                aria-label="remove-favorite"
                                                onClick={() => {
                                                    removeFromFavorites(item.id);
                                                    setFavoriteItems(getFavoriteItems());
                                                }}
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {favoriteItems.length > 0 && (
                            <div className="add-all-to-cart-container-sidebar">
                                <button className="add-all-to-cart-btn-sidebar" onClick={handleAddAllToCart}>
                                    إضافة الكل إلى السلة <FaShoppingCart />
                                </button>
                            </div>
                        )}
                    </div>

                    <div id="mainMenuSidebar" className={`main-menu-sidebar ${mainMenuOpen ? 'open' : ''}`}>
                        <button className="close-btn" onClick={closeMainMenu}>
                            <FaTimes />
                        </button>
                        <div className="main-menu-search">
                            <input type="text" placeholder="ابحث هنا..." />
                            <FaSearch className="search-icon" />
                        </div>
                        <div className="user-info-main-menu">
                            <div className="user-avatar"></div>
                            <div className="user-details">
                                <p className="user-name">{user ? (user.name || user.email) : 'زائر'}</p>
                                <p className="user-email">{user ? user.email : ''}</p>
                            </div>
                        </div>
                        <ul style={{ listStyle: 'none', padding: '0', marginTop: '20px' }}>
                            <li><a href="#" className="home-link" onClick={handleHomeLink}><FaHome /> الرئيسية</a></li>
                            <li><a href="#" className="orders-link" onClick={openOrdersModal}><FaTasks /> طلباتي</a></li>
                            <li><a href="#" className="favorite-link" onClick={handleFavoritesLink}><FaHeart /> المفضلة</a></li>
                            <li><a href="#" className="main-menu-cart-link" onClick={handleCartLink}><FaShoppingCart /> سلة التسوق <span className="main-menu-cart-count">{cartItems.length}</span></a></li>
                            <li><a href="#" className="payment-methods-btn" onClick={openPaymentModal}><FaCreditCard /> طرق الدفع</a></li>
                            {user && user.traderStatus !== 'approved' && (
                                <li className="convert-to-trader-li"><a href="#" className="convert-to-trader-link" onClick={handleConvertToTraderLink}><FaStore /> تحويل لتاجر</a></li>
                            )}
                            {user && user.traderStatus === 'approved' && (
                                <li className="trader-dashboard-li"><a href="#" className="trader-dashboard-link" onClick={handleTraderDashboardLink}><FaChartLine /> لوحة التاجر</a></li>
                            )}
                            <li><a href="#" className="settings-link" onClick={handleSettingsLink}><FaCog /> الإعدادات</a></li>
                            <li><a href="#" className="help-link" onClick={() => alert('Help page not implemented yet.')}><FaQuestionCircle /> المساعدة</a></li>
                            <li><a href="#" className="about-link" onClick={() => alert('About page not implemented yet.')}><FaInfoCircle /> من نحن</a></li>
                            {!user && (
                                <>
                                    <li className="main-menu-login-li"><a href="#" className="main-menu-login-link" onClick={handleLoginLink}><FaSignInAlt /> تسجيل الدخول</a></li>
                                    <li className="main-menu-register-li"><a href="#" className="main-menu-register-link" onClick={handleRegisterLink}><FaUserPlus /> تسجيل جديد</a></li>
                                </>
                            )}
                        </ul>
                        {user && (
                            <div className="logout-button-container">
                                <a href="#" className="logout-link main-menu-logout-link" onClick={handleLogout}><FaSignOutAlt /> تسجيل الخروج</a>
                            </div>
                        )}
                    </div>
                </div>
            </section>
            <section className="nav-container2">
                <div className="nav-links">
                    <div className="home_side">
                        <button className="home_side_button" onClick={openMainMenu}><FaHome />الرئسيه</button>
                    </div>
                    {/* <button onClick={handleProductsLink}>اوناش</button> Assuming this links to products */}
                    {/* <button onClick={() => alert('مراكز صيانه not implemented yet.')}><FaToolbox />مراكز صيانه</button> */}
                                        {/* <button onClick={() => alert('عروض not implemented yet.')}><FaStar />عروض</button> */}
                    <button onClick={() => alert('التوصيل not implemented yet.')}><FaTruck />التوصيل</button>
                                        <button onClick={() => alert('اتصل بنا not implemented yet.')}><FaPhone />اتصل بنا</button>
                </div>
                <div className="my_car">
                    <button onClick={() => alert('سياراتي not implemented yet.')}><FaCar />سياراتي</button>
                </div>
            </section>

            {/* Payment Methods Modal */}
            <div id="paymentModal" className={`payment-modal ${paymentModalOpen ? 'show' : ''}`}>
                <div className="payment-modal-content">
                    <div className="payment-modal-header">
                        <h2><FaCreditCard /> طرق الدفع المتاحة</h2>
                        <button className="payment-modal-close" onClick={closePaymentModal}>
                            <FaTimes />
                        </button>
                    </div>
                    <div className="payment-modal-body">
                        <div className="payment-method">
                            <div className="payment-method-icon">
                                <FaCreditCard />
                            </div>
                            <div className="payment-method-details">
                                <h3>بطاقة ائتمان</h3>
                                <p>ادفع ببطاقة فيزا أو ماستركارد</p>
                            </div>
                        </div>
                        <div className="payment-method">
                            <div className="payment-method-icon">
                                <FaMoneyBillWave />
                            </div>
                            <div className="payment-method-details">
                                <h3>الدفع عند الاستلام</h3>
                                <p>ادفع نقداً عند استلام الطلب</p>
                            </div>
                        </div>
                        <div className="payment-method">
                            <div className="payment-method-icon">
                                <FaUniversity />
                            </div>
                            <div className="payment-method-details">
                                <h3>تحويل بنكي</h3>
                                <p>تحويل مباشر إلى الحساب البنكي</p>
                            </div>
                        </div>
                        <div className="payment-method">
                            <div className="payment-method-icon">
                                <FaMobileAlt />
                            </div>
                            <div className="payment-method-details">
                                <h3>محفظة إلكترونية</h3>
                                <p>ادفع عبر المحافظ الإلكترونية</p>
                            </div>
                        </div>
                    </div>
                    <div className="payment-modal-footer">
                        <button className="payment-modal-btn" onClick={closePaymentModal}>إغلاق</button>
                    </div>
                </div>
            </div>

            {/* Orders Modal */}
            <div id="ordersModal" className={`payment-modal ${ordersModalOpen ? 'show' : ''}`}>
                <div className="payment-modal-content">
                    <div className="payment-modal-header">
                        <h2><FaTasks /> طلباتي</h2>
                        <button className="payment-modal-close" onClick={closeOrdersModal}>
                            <FaTimes />
                        </button>
                    </div>
                    <div className="payment-modal-body" style={{ display: 'grid', gap: 12 }}>
                        <button className="payment-modal-btn" onClick={() => { closeOrdersModal(); closeMainMenu(); navigate('/orders/in-progress'); }}>قيد التنفيذ</button>
                        <button className="payment-modal-btn" onClick={() => { closeOrdersModal(); closeMainMenu(); navigate('/orders/track'); }}>تتبع الطلب</button>
                        <button className="payment-modal-btn" onClick={() => { closeOrdersModal(); closeMainMenu(); navigate('/orders/delivered'); }}>تم التسليم</button>
                    </div>
                    <div className="payment-modal-footer">
                        <button className="payment-modal-btn" onClick={closeOrdersModal}>إغلاق</button>
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Nav
