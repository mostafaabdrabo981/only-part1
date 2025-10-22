
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Nav from '../../components/Nav';
import * as ProductService from '../../services/ProductService';
import * as CartService from '../../services/CartService';
import * as FavoritesService from '../../services/FavoritesService';
import * as AuthService from '../../services/AuthService';
import * as ReviewService from '../../services/ReviewService';
import { FaCheckCircle, FaArrowRight, FaHeart, FaStar, FaRegStar } from 'react-icons/fa';
import '../../styles/details.css';

// A simple notification component
function Notification({ message, onClose }) {
    if (!message) return null;

    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="react-notification">
            <FaCheckCircle /> {message}
        </div>
    );
}

function Details() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [sellerName, setSellerName] = useState(null);
    const [rating, setRating] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [newReviewName, setNewReviewName] = useState('');
    const [newReviewRating, setNewReviewRating] = useState(5);
    const [newReviewComment, setNewReviewComment] = useState('');
    const loggedIn = AuthService.isLoggedIn();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const productData = await ProductService.getProduct(id);
                if (productData) {
                    setProduct(productData);
                    setIsFavorite(FavoritesService.isFavorite(id));
                    // set optional seller and rating
                    setSellerName(productData.seller || null);
                    setRating(typeof productData.rating === 'number' ? productData.rating : null);
                    // load reviews
                    try { const rv = await ReviewService.fetchReviews(id); setReviews(rv || []); } catch(e) { console.error(e); }
                    // load similar/top-rated products
                    try {
                        const all = await ProductService.loadProducts();
                        // filter by same category and exclude current product
                        const similar = all.filter(p => p.category === productData.category && String(p.id) !== String(id));
                        // sort by rating desc (nulls last)
                        similar.sort((a,b) => (b.rating || 0) - (a.rating || 0));
                        setSimilarProducts(similar.slice(0, 12));
                    } catch(e) { console.error('Error loading similar products', e); }
                    // prefill reviewer name if logged in
                    try { const cur = AuthService.getCurrentUser(); if (cur && cur.name) setNewReviewName(cur.name); } catch(e) {}
                } else {
                    setError('المنتج غير موجود. يرجى العودة إلى صفحة المنتجات.');
                }
            } catch (err) {
                setError('فشل في تحميل تفاصيل المنتج.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!AuthService.isLoggedIn()) {
            alert('يجب تسجيل الدخول أولاً لإضافة المنتجات إلى السلة');
            return;
        }
        await CartService.addToCart(id);
        setNotification('تم إضافة المنتج إلى السلة!');
    };

    const handleToggleFavorite = async () => {
        if (!AuthService.isLoggedIn()) {
            alert('يجب تسجيل الدخول أولاً لإضافة المنتجات إلى المفضلة');
            return;
        }
        await FavoritesService.toggleFavorite(id);
        const newFavStatus = FavoritesService.isFavorite(id);
        setIsFavorite(newFavStatus);
        setNotification(newFavStatus ? 'تم إضافة المنتج إلى المفضلة' : 'تم إزالة المنتج من المفضلة');
    };

    if (loading) {
        return <div>Loading...</div>; // Or a proper spinner component
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!product) {
        return <div className="error-message">المنتج غير موجود.</div>;
    }

    return (
        <>
            <Nav />
            <Notification message={notification} onClose={() => setNotification('')} />
            <main>
                <div style={{ marginBottom: '20px' }}>
                    <button onClick={() => navigate('/products')} className="back-to-products-btn">
                        <FaArrowRight />
                        العودة إلى المنتجات
                    </button>
                </div>

                <section className="product-detail-section">
                    <div className="product-image-container">
                        <img id="product-main-image" src={product.image} alt={product.name} />
                        <div className={`heart-icon ${isFavorite ? 'is-favorite' : ''}`} onClick={handleToggleFavorite}>
                            <FaHeart />
                        </div>
                    </div>
                    <div className="product-info-container">
                        <h1 id="product-title">{product.name}</h1>
                        <div className="product-tags">
                            <span className="product-tag">{product.category}</span>
                        </div>
                        <p className="product-price" id="product-price">{product.price.toFixed(2)} ر.س</p>
                        {/* Seller and rating placed above add-to-cart button as requested */}
                        <div className="product-seller-rating">
                            {sellerName && <div className="product-seller">بائع: <strong>{sellerName}</strong></div>}
                            {rating !== null && (
                                <div className="product-rating">تقييم: <strong>{rating.toFixed(1)}</strong> / 5</div>
                            )}
                        </div>
                        <p className="product-description" id="product-description">{product.description}</p>
                        <button className="add-to-cart-button" onClick={handleAddToCart}>أضف إلى السلة</button>
                    </div>
                </section>

                {/* Reviews box below product detail */}
                <section className="product-reviews-box">
                    <div className="reviews-ui">
                        <h3>التعليقات والتقييمات</h3>
                        <div className="new-review-form">
                            {/* Name is read-only and comes from the logged-in account */}
                            <input placeholder="الاسم" value={newReviewName} readOnly />
                            <div className="star-input">النجوم: 
                                <div className="star-picker" role="radiogroup" aria-label="اختيار التقييم">
                                    {[1,2,3,4,5].map(s => (
                                        <span key={s} onClick={() => { if (loggedIn) setNewReviewRating(s); }} onMouseEnter={() => {}} onMouseLeave={() => {}} className={`star-btn ${newReviewRating >= s ? 'filled' : ''}`}>
                                            {newReviewRating >= s ? <FaStar /> : <FaRegStar />}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <textarea placeholder="تعليقك" value={newReviewComment} onChange={(e) => setNewReviewComment(e.target.value)} />
                            <button onClick={async () => {
                                try {
                                    // require login
                                    if (!AuthService.isLoggedIn()) { alert('يجب تسجيل الدخول أولاً لإرسال تقييم'); navigate('/login'); return; }
                                    await ReviewService.postReview(id, { rating: newReviewRating, comment: newReviewComment });
                                    const rv = await ReviewService.fetchReviews(id);
                                    setReviews(rv || []);
                                    setNewReviewComment(''); setNewReviewRating(5);
                                    setNotification('شكراً على تقييمك!');
                                } catch (e) {
                                    // Show server/Service error message when available
                                    const message = e?.message || (e?.status ? `HTTP ${e.status}` : 'خطأ في إرسال المراجعة');
                                    alert(message);
                                    console.error(e);
                                }
                            }}>إرسال التقييم</button>
                        </div>

                        <div className="reviews-list">
                            {reviews.length === 0 && <div>لا توجد تقييمات بعد.</div>}
                            {reviews.map(r => (
                                <div key={r._id} className="review-item">
                                    <div className="review-header"><strong>{r.name}</strong> — <span className="review-stars">{Array.from({length: r.rating}).map((_,i)=>(<FaStar key={i} />))}{Array.from({length: 5-r.rating}).map((_,i)=>(<FaRegStar key={i} />))}</span></div>
                                    {r.comment && <div className="review-comment">{r.comment}</div>}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Similar / Top-rated products (free mode carousel) */}
                <section className="similar-products-box">
                    <h3>منتجات مشابهة وأعلى تقييماً</h3>
                    <div className="similar-products-freemode" id="similar-products-freemode">
                        {similarProducts.length === 0 && <div className="no-similar">لا توجد منتجات مشابهة.</div>}
                        <div className="similar-products-list">
                            {similarProducts.map(p => (
                                <div key={p.id} className="similar-product-card" role="button" tabIndex={0} onClick={() => navigate(`/page/details/${p.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/page/details/${p.id}`); }}>
                                    <img src={p.image} alt={p.name} />
                                    <div className="similar-product-info">
                                        <div className="similar-product-name">{p.name}</div>
                                        <div className="similar-product-price">{p.price ? p.price.toFixed(2) + ' ر.س' : ''}</div>
                                        <div className="similar-product-rating">{p.rating ? p.rating.toFixed(1) + ' ★' : '—'}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Reviews and Newsletter sections are static for now, can be converted later */}
                <section className="reviews-section">
                    {/* ... static review content ... */}
                </section>
                <section className="newsletter-section">
                    {/* ... static newsletter content ... */}
                </section>
            </main>
        </>
    );
}

export default Details;
