import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../../components/Nav';
import * as CartService from '../../services/CartService';
import * as FavoritesService from '../../services/FavoritesService';
import * as ProductService from '../../services/ProductService';
import * as AuthService from '../../services/AuthService';
import { FaSearch, FaHeart, FaCartPlus, FaEye } from 'react-icons/fa';
import '../../styles/productsclient.css';

function Products() {
    const [allProducts, setAllProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [favorites, setFavorites] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        // Initialize searchTerm from URL query param `q` if present
        try {
            const params = new URLSearchParams(window.location.search);
            const q = params.get('q');
            if (q) setSearchTerm(q);
        } catch (err) {
            console.warn('Failed to parse query params', err);
        }

        const loadData = async () => {
            const products = await ProductService.loadProducts();
            setAllProducts(products);

            // Load favorites only if user is logged in
            try {
                if (AuthService.isLoggedIn()) {
                    const favs = await FavoritesService.getFavoriteItems();
                    setFavorites(favs || []);
                } else {
                    setFavorites([]);
                }
            } catch (err) {
                console.error('Error loading favorites:', err);
                setFavorites([]);
            }
        };
        loadData();

        const intervalId = setInterval(loadData, 30000);
        return () => clearInterval(intervalId);
    }, []);

    const filteredProducts = useMemo(() => {
        return allProducts
            .filter(p => {
                const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                      p.description.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesCategory = !category || p.category === category;
                const min = parseFloat(minPrice) || 0;
                const max = parseFloat(maxPrice) || Infinity;
                const matchesPrice = p.price >= min && p.price <= max;
                return matchesSearch && matchesCategory && matchesPrice;
            })
            .sort((a, b) => {
                if (sortBy === 'low-to-high') {
                    return a.price - b.price;
                } else if (sortBy === 'high-to-low') {
                    return b.price - a.price;
                }
                return 0;
            });
    }, [allProducts, searchTerm, category, minPrice, maxPrice, sortBy]);

    const handleAddToCart = useCallback(async (productId) => {
        if (!AuthService.isLoggedIn()) {
            alert('يجب تسجيل الدخول أولاً لإضافة المنتجات إلى السلة');
            return;
        }
        await CartService.addToCart(productId);
        alert('تم إضافة المنتج إلى السلة!');
    }, []);

    const handleToggleFavorite = useCallback(async (productId) => {
        if (!AuthService.isLoggedIn()) {
            alert('يجب تسجيل الدخول أولاً لإضافة المنتجات إلى المفضلة');
            return;
        }
        await FavoritesService.toggleFavorite(productId);
        try {
            const favs = await FavoritesService.getFavoriteItems();
            setFavorites(favs || []);
        } catch (err) {
            console.error('Error updating favorites after toggle:', err);
            setFavorites([]);
        }
    }, [setFavorites]);

    const viewProductDetails = useCallback((productId) => {
        navigate(`/page/details/${productId}`);
    }, [navigate]);

    const viewSellerPage = useCallback((sellerId) => {
        if (!sellerId) return;
        navigate(`/seller/${sellerId}`);
    }, [navigate]);

    const isFavorite = useCallback((productId) => {
        return favorites.some(item => item.id === productId);
    }, [favorites]);

    // Memoized ProductCard to avoid unnecessary re-renders
    const ProductCard = React.memo(function ProductCard({ product, onAddToCart, onToggleFavorite, onViewDetails, onViewSeller, isFav }) {
        // resolve seller id/name safely
        const sellerId = (product.traderId && (product.traderId._id || product.traderId.id)) || product.traderId || null;
        const sellerName = product.traderId && (product.traderId.name || product.traderId.storeName) || product.seller || null;
        return (
            <div className="product-card" key={product.id}>
                <div className="product-image" style={{ position: 'relative' }}>
                    <img src={product.image} alt={product.name} onClick={() => onViewDetails(product.id)} style={{ cursor: 'pointer' }} loading="lazy" decoding="async" width={300} height={200} />
                    {product.isFeatured && (
                        <span className="product-badge">Featured</span>
                    )}
                    <button
                        className={`favorite-btn ${isFav ? 'is-favorite' : ''}`}
                        onClick={() => onToggleFavorite(product.id)}
                    >
                        <FaHeart />
                    </button>
                </div>
                <div className="product-info">
                    <h3 className="product-title" onClick={() => onViewDetails(product.id)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    {sellerName && (
                        <div className="product-seller" style={{ color: '#0073e6', cursor: 'pointer', marginBottom: 6 }} onClick={() => onViewSeller && onViewSeller(sellerId)}>{sellerName}</div>
                    )}
                    <p className="product-description">{product.description}</p>
                    <div className="product-price">{product.price.toFixed(2)} ر.س</div>
                    <div className="product-actions">
                        <button className="add-to-cart-btn" onClick={() => onAddToCart(product.id)}>
                            <FaCartPlus /> إضافة للسلة
                        </button>
                        <button className="view-details-btn" onClick={() => onViewDetails(product.id)}>
                            <FaEye /> عرض التفاصيل
                        </button>
                    </div>
                </div>
            </div>
        );
    });

    return (
        <>
            <Nav />
            <div className="container">
                <div className="filters-section">
                    {/* Filter controls */}
                    <div className="search-box">
                        <input type="text" placeholder="ابحث عن المنتجات..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        <FaSearch />
                    </div>
                    <div className="filters">
                        <select value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="">جميع التصنيفات</option>
                            <option value="auto-parts">قطع غيار السيارات</option>
                            <option value="electronics">الإلكترونيات</option>
                            <option value="clothing">الملابس</option>
                            <option value="home">المنزل والحديقة</option>
                        </select>
                        <div className="price-filter">
                            <input type="number" placeholder="السعر من" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                            <input type="number" placeholder="السعر إلى" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                        </div>
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="">ترتيب حسب السعر</option>
                            <option value="low-to-high">من الأقل إلى الأعلى</option>
                            <option value="high-to-low">من الأعلى إلى الأقل</option>
                        </select>
                    </div>
                </div>

                <section className="products_section">
                    <div id="products">
                        {filteredProducts.length === 0 ? (
                            <div className="no-products">لا توجد منتجات متاحة حالياً</div>
                        ) : (
                            <div className="products-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onAddToCart={handleAddToCart}
                                        onToggleFavorite={handleToggleFavorite}
                                        onViewDetails={viewProductDetails}
                                        onViewSeller={viewSellerPage}
                                        isFav={isFavorite(product.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}

export default Products;