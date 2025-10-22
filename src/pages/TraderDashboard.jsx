
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../components/Nav';
import * as AuthService from '../services/AuthService';
import * as ProductService from '../services/ProductService';
import { 
    FaStore, 
    FaPlus, 
    FaEdit, 
    FaTrash, 
    FaBox, 
    FaShoppingCart,
    FaSave,
    FaTimes
} from 'react-icons/fa';
import '../styles/trader-dashboard.css';
import { request } from '../services/ApiService'; // Corrected import path

// Helper function to convert file to Base64
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
};

// Helper for category text
const getCategoryText = (category) => {
    const categoryMap = {
        'auto-parts': 'قطع غيار السيارات',
        'electronics': 'إلكترونيات',
        'clothing': 'ملابس',
        'home': 'منزل ومطبخ',
        'sports': 'رياضة',
        'other': 'أخرى'
    };
    return categoryMap[category] || category;
};

// Helper for order status text (assuming orders data structure)
const getOrderStatusText = (status) => {
    const statusMap = {
        'pending': 'في الانتظار',
        'processing': 'قيد المعالجة',
        'shipped': 'تم الشحن',
        'completed': 'مكتمل',
        'cancelled': 'ملغي'
    };
    return statusMap[status] || status;
};

function TraderDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]); // Assuming orders data will be available
    const [dashboardStats, setDashboardStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
    });

    const [addProductForm, setAddProductForm] = useState({
        name: '',
        price: '',
        category: '',
        description: '',
        image: null,
        imagePreview: null,
    });

    const [editProductForm, setEditProductForm] = useState({
        id: null,
        name: '',
        price: '',
        category: '',
        description: '',
        image: null,
        imagePreview: null,
        currentImage: null,
    });

    const [isEditing, setIsEditing] = useState(false);

    // Auth and Data Loading
    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        // Allow access if the user has traderStatus === 'approved'
        if (!currentUser || currentUser.traderStatus !== 'approved') {
            alert('يجب أن تكون تاجر معتمد للوصول إلى لوحة التاجر');
            navigate('/login'); // Redirect to login page
            return;
        }
        setUser(currentUser);
        loadDashboardData(currentUser);
        loadTraderProducts(currentUser);
        // loadTraderOrders(currentUser); // Uncomment when orders service is ready
    }, [navigate]);

    // Helper function to fetch products (now uses API)
    const fetchProductsFromApi = async (traderId) => {
        try {
            const response = await request(`/products?traderId=${traderId}`);
            if (response.success && Array.isArray(response.data.products)) {
                return response.data.products.map(p => {
                    // traderId may be populated object or just an id string
                    let traderName = '';
                    try {
                        if (p.traderId && typeof p.traderId === 'object') {
                            traderName = p.traderId.name || p.traderId.email || '';
                        } else if (p.traderId && typeof p.traderId === 'string') {
                            traderName = p.traderId; // fallback to id string
                        }
                    } catch (err) {
                        traderName = '';
                    }

                    return {
                        id: p._id,
                        traderId: p.traderId,
                        traderName,
                        name: p.name,
                        price: p.price,
                        category: p.category,
                        description: p.description,
                        image: p.mainImage || (p.images && p.images[0]) || null,
                        createdAt: p.createdAt,
                        status: p.status
                    };
                });
            }
            return [];
        } catch (error) {
            console.error('Error fetching products from API:', error);
            return [];
        }
    };

    const loadDashboardData = async (currentUser) => {
        // Fetch products for the current trader — compute trader id safely to avoid "undefined"
        const tid = currentUser && (currentUser.userId || currentUser._id) ? (currentUser.userId || currentUser._id) : null;
        const traderProducts = tid ? await fetchProductsFromApi(tid) : [];

        // TODO: Fetch real orders data from backend once Orders API is ready
        // For now, continue with dummy orders from localStorage
        const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const traderOrders = allOrders.filter(o => o.traderId === currentUser.email);

        const totalRevenue = traderOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + order.total, 0);

        setDashboardStats({
            totalProducts: traderProducts.length,
            totalOrders: traderOrders.length,
            totalRevenue: totalRevenue.toFixed(2),
            pendingOrders: traderOrders.filter(o => o.status === 'pending').length,
        });
        setOrders(traderOrders.slice(0, 5)); // Show only recent 5 orders
    };

    const loadTraderProducts = async (currentUser) => {
        const tid = currentUser && (currentUser.userId || currentUser._id) ? (currentUser.userId || currentUser._id) : null;
        const traderProducts = tid ? await fetchProductsFromApi(tid) : [];
        setProducts(traderProducts);
    };

    // Add Product Form Handlers
    const handleAddProductChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            setAddProductForm(prev => ({ ...prev, image: files[0] }));
            fileToBase64(files[0]).then(base64 => {
                setAddProductForm(prev => ({ ...prev, imagePreview: base64 }));
            });
        } else {
            setAddProductForm(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleAddProductSubmit = async (e) => {
        e.preventDefault();
        if (!user) return;

        const imageData = await fileToBase64(addProductForm.image);

        const newProductData = {
            name: addProductForm.name,
            price: parseFloat(addProductForm.price),
            category: addProductForm.category,
            description: addProductForm.description,
            mainImage: imageData, // Assuming backend expects mainImage
            traderId: user.userId, // Send actual userId
            status: 'active', // Default status
            stock: 1 // Default stock, should be a form field later
        };

        try {
            const response = await request('/products', {
                method: 'POST',
                body: newProductData
            });

            if (response.success) {
                alert('تم إضافة المنتج بنجاح!');
                setAddProductForm({
                    name: '',
                    price: '',
                    category: '',
                    description: '',
                    image: null,
                    imagePreview: null,
                });
                loadDashboardData(user);
                loadTraderProducts(user);
            } else {
                alert(`فشل إضافة المنتج: ${response.message || 'خطأ غير معروف'}`);
            }
        } catch (error) {
            console.error('Error adding product:', error);
            alert('حدث خطأ أثناء إضافة المنتج.');
        }
    };

    // Edit Product Handlers
    const editProduct = (productId) => {
        const productToEdit = products.find(p => p.id === productId);
        if (productToEdit) {
            setEditProductForm({
                id: productToEdit.id,
                name: productToEdit.name,
                price: productToEdit.price,
                category: productToEdit.category,
                description: productToEdit.description || '',
                image: null, // File input is reset
                imagePreview: null, // Preview for new image
                currentImage: productToEdit.image, // Display current image
            });
            setIsEditing(true);
        }
    };

    const handleEditProductChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            setEditProductForm(prev => ({ ...prev, image: files[0] }));
            fileToBase64(files[0]).then(base64 => {
                setEditProductForm(prev => ({ ...prev, imagePreview: base64 }));
            });
        } else {
            setEditProductForm(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleEditProductSubmit = async (e) => {
        e.preventDefault();
        if (!user || !editProductForm.id) return;

        const imageData = editProductForm.image ? await fileToBase64(editProductForm.image) : editProductForm.currentImage;

        const updatedProductData = {
            name: editProductForm.name,
            price: parseFloat(editProductForm.price),
            category: editProductForm.category,
            description: editProductForm.description,
            mainImage: imageData,
            updatedAt: new Date().toISOString()
        };

        try {
            const response = await request(`/products/${editProductForm.id}`, {
                method: 'PUT',
                body: updatedProductData
            });

            if (response.success) {
                alert('تم تحديث المنتج بنجاح!');
                cancelEdit();
                loadDashboardData(user);
                loadTraderProducts(user);
            } else {
                alert(`فشل تحديث المنتج: ${response.message || 'خطأ غير معروف'}`);
            }
        } catch (error) {
            console.error('Error updating product:', error);
            alert('حدث خطأ أثناء تحديث المنتج.');
        }
    };

    const cancelEdit = () => {
        setIsEditing(false);
        setEditProductForm({
            id: null,
            name: '',
            price: '',
            category: '',
            description: '',
            image: null,
            imagePreview: null,
            currentImage: null,
        });
    };

    const deleteProduct = async (productId) => {
        if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
            try {
                const response = await request(`/products/${productId}`, {
                    method: 'DELETE'
                });

                if (response.success) {
                    alert('تم حذف المنتج بنجاح!');
                    loadDashboardData(user);
                    loadTraderProducts(user);
                } else {
                    alert(`فشل حذف المنتج: ${response.message || 'خطأ غير معروف'}`);
                }
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('حدث خطأ أثناء حذف المنتج.');
            }
        }
    };

    if (!user) {
        return <div>Loading user data...</div>; // Or a redirect to login
    }

    return (
        <>
            <Nav />
            <div className="trader-dashboard">
                <div className="dashboard-header">
                    <h1><FaStore /> لوحة التاجر</h1>
                    <p>مرحباً بك في لوحة إدارة متجرك</p>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-number" id="totalProducts">{dashboardStats.totalProducts}</div>
                        <div className="stat-label">إجمالي المنتجات</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-number" id="totalOrders">{dashboardStats.totalOrders}</div>
                        <div className="stat-label">إجمالي الطلبات</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-number" id="totalRevenue">{dashboardStats.totalRevenue}</div>
                        <div className="stat-label">إجمالي الإيرادات</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-number" id="pendingOrders">{dashboardStats.pendingOrders}</div>
                        <div className="stat-label">طلبات في الانتظار</div>
                    </div>
                </div>

                {!isEditing ? (
                    <div className="add-product-form">
                        <h2><FaPlus /> إضافة منتج جديد</h2>
                        <form onSubmit={handleAddProductSubmit}>
                            <div className="form_group">
                                <label htmlFor="productName">اسم المنتج *</label>
                                <input type="text" id="productName" name="name" value={addProductForm.name} onChange={handleAddProductChange} required />
                            </div>
                            <div className="form_group">
                                <label htmlFor="productPrice">السعر *</label>
                                <input type="number" id="productPrice" name="price" step="0.01" value={addProductForm.price} onChange={handleAddProductChange} required />
                            </div>
                            <div className="form_group">
                                <label htmlFor="productCategory">التصنيف *</label>
                                <select id="productCategory" name="category" value={addProductForm.category} onChange={handleAddProductChange} required>
                                    <option value="">اختر التصنيف</option>
                                    <option value="auto-parts">قطع غيار السيارات</option>
                                    <option value="electronics">إلكترونيات</option>
                                    <option value="clothing">ملابس</option>
                                    <option value="home">منزل ومطبخ</option>
                                    <option value="sports">رياضة</option>
                                    <option value="other">أخرى</option>
                                </select>
                            </div>
                            <div className="form_group">
                                <label htmlFor="productDescription">وصف المنتج</label>
                                <textarea id="productDescription" name="description" rows="4" value={addProductForm.description} onChange={handleAddProductChange}></textarea>
                            </div>
                            <div className="form_group">
                                <label htmlFor="productImage">صورة المنتج</label>
                                <input type="file" id="productImage" name="image" accept="image/*" onChange={handleAddProductChange} />
                                {addProductForm.imagePreview && (
                                    <div style={{ marginTop: '10px' }}>
                                        <img src={addProductForm.imagePreview} alt="Preview" style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px' }} />
                                    </div>
                                )}
                            </div>
                            <button type="submit" className="submit-btn">
                                <FaPlus /> إضافة المنتج
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="add-product-form" id="editProductSection">
                        <h2><FaEdit /> تعديل المنتج</h2>
                        <form onSubmit={handleEditProductSubmit}>
                            <div className="form_group">
                                <label htmlFor="editProductName">اسم المنتج</label>
                                <input type="text" id="editProductName" name="name" value={editProductForm.name} onChange={handleEditProductChange} required />
                            </div>
                            <div className="form_group">
                                <label htmlFor="editProductPrice">السعر (ريال)</label>
                                <input type="number" id="editProductPrice" name="price" step="0.01" value={editProductForm.price} onChange={handleEditProductChange} required />
                            </div>
                            <div className="form_group">
                                <label htmlFor="editProductCategory">التصنيف</label>
                                <select id="editProductCategory" name="category" value={editProductForm.category} onChange={handleEditProductChange} required>
                                    <option value="">اختر التصنيف</option>
                                    <option value="auto-parts">قطع غيار السيارات</option>
                                    <option value="electronics">إلكترونيات</option>
                                    <option value="clothing">ملابس</option>
                                    <option value="home">منزل ومطبخ</option>
                                    <option value="sports">رياضة</option>
                                    <option value="other">أخرى</option>
                                </select>
                            </div>
                            <div className="form_group">
                                <label htmlFor="editProductDescription">وصف المنتج</label>
                                <textarea id="editProductDescription" name="description" rows="4" value={editProductForm.description} onChange={handleEditProductChange}></textarea>
                            </div>
                            <div className="form_group">
                                <label htmlFor="editProductImage">صورة المنتج (اختياري - اتركه فارغاً للاحتفاظ بالصورة الحالية)</label>
                                <input type="file" id="editProductImage" name="image" accept="image/*" onChange={handleEditProductChange} />
                                {(editProductForm.imagePreview || editProductForm.currentImage) && (
                                    <div style={{ marginTop: '10px' }}>
                                        <img src={editProductForm.imagePreview || editProductForm.currentImage} alt="Preview" style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px' }} />
                                    </div>
                                )}
                            </div>
                            <div className="form-actions">
                                                            <button type="submit" className="submit-btn">
                                <FaSave /> حفظ التعديلات
                            </button>
                            <button type="button" className="cancel-btn" onClick={cancelEdit}>
                                <FaTimes /> إلغاء
                            </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="dashboard-sections">
                    <div className="section">
                        <h2><FaBox /> منتجاتي</h2>
                        <div id="productsContainer">
                            {products.length === 0 ? (
                                <div className="no-products">لا توجد منتجات حالياً</div>
                            ) : (
                                products.map(product => (
                                    <div className="product-card" key={product.id}>
                                        <div className="product-header">
                                            <div className="product-name">{product.name}</div>
                                            <div className="product-price">{product.price} ريال</div>
                                        </div>
                                        {product.image && (
                                            <div style={{ margin: '10px 0' }}>
                                                <img src={product.image} alt={product.name} style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '8px', objectFit: 'cover' }} />
                                            </div>
                                        )}
                                        <p><strong>التصنيف:</strong> {getCategoryText(product.category)}</p>
                                        {product.description && <p><strong>الوصف:</strong> {product.description}</p>}
                                        <div className="product-actions">
                                            <button className="btn-edit" onClick={() => editProduct(product.id)}>
                                                <FaEdit /> تعديل
                                            </button>
                                            <button className="btn-delete" onClick={() => deleteProduct(product.id)}>
                                                <FaTrash /> حذف
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                    <div className="section">
                        <h2><FaShoppingCart /> طلباتي الأخيرة</h2>
                        <div id="ordersContainer">
                            {orders.length === 0 ? (
                                <div className="no-products">لا توجد طلبات حالياً</div>
                            ) : (
                                orders.map(order => (
                                    <div className="product-card" key={order.id}>
                                        <div className="product-header">
                                            <div className="product-name">طلب #{order.id}</div>
                                            <div className="product-price">{order.total} ريال</div>
                                        </div>
                                        <p><strong>العميل:</strong> {order.customerName}</p>
                                        <p><strong>التاريخ:</strong> {new Date(order.createdAt).toLocaleDateString('ar-SA')}</p>
                                        <p><strong>الحالة:</strong> {getOrderStatusText(order.status)}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default TraderDashboard;
