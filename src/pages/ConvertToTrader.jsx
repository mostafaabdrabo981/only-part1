
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../components/Nav';
import * as AuthService from '../services/AuthService';
import * as StorageService from '../services/StorageService';
import { request } from '../services/ApiService';
import '../styles/convert.css';
import { FaPaperPlane, FaStore } from 'react-icons/fa';

function StatusMessage({ status, message }) {
    if (!status) return null;
    return <div className={`status-message status-${status}`}>{message}</div>;
}

function ConvertToTrader() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState('none'); // none, pending, approved, rejected
    const [formData, setFormData] = useState({
        companyName: '',
        taxNumber: '',
        phone: '',
        address: '',
        businessType: '',
        description: '',
        website: ''
    });

    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) {
            alert('يجب تسجيل الدخول أولاً');
            navigate('/login');
            return;
        }
        setUser(currentUser);
        setStatus(currentUser.traderStatus || 'none');
    }, [navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // شكل البيانات المتوقع في لوحة الإدارة
        const requestData = {
            userId: user.email,
            userName: user.name,
            storeName: formData.companyName,
            taxNumber: formData.taxNumber,
            businessPhone: formData.phone,
            address: formData.address,
            businessType: formData.businessType,
            businessDescription: formData.description,
            website: formData.website,
            status: 'pending',
            requestDate: new Date().toISOString()
        };

        // use ApiService.request which handles CSRF token and credentials
        request('/trader-requests', { method: 'post', body: requestData })
          .then(() => {
            // update local user state to pending
            const updatedUser = { ...user, traderStatus: 'pending' };
            try { sessionStorage.setItem('onlypart_user', JSON.stringify(updatedUser)); } catch (e) {}
            try { StorageService.set('user', JSON.stringify(updatedUser)); } catch (e) {}
            setUser(updatedUser);
            setStatus('pending');
            alert('تم إرسال طلب التحويل بنجاح وبانتظار مراجعة الإدارة.');
          })
          .catch((err) => {
            console.error('Send convert request error:', err);
            alert('حدث خطأ أثناء إرسال طلب التحويل. حاول لاحقاً.');
          });
    };

    const renderContent = () => {
        switch (status) {
            case 'pending':
                return <StatusMessage status="pending" message="طلب التحويل قيد المراجعة من قبل الإدارة." />;
            case 'approved':
                return <StatusMessage status="approved" message="تم قبول طلب التحويل! يمكنك الآن الوصول إلى لوحة التاجر." />;
            case 'rejected':
            case 'none':
            default:
                return (
                    <form id="convertForm" onSubmit={handleSubmit}>
                        {status === 'rejected' && <StatusMessage status="rejected" message="تم رفض طلب التحويل. يمكنك إرسال طلب جديد." />}
                        <div className="form_group">
                            <label htmlFor="companyName">اسم الشركة/المتجر *</label>
                            <input type="text" id="companyName" name="companyName" value={formData.companyName} onChange={handleChange} required />
                        </div>
                        <div className="form_group">
                            <label htmlFor="taxNumber">الرقم الضريبي</label>
                            <input type="text" id="taxNumber" name="taxNumber" value={formData.taxNumber} onChange={handleChange} />
                        </div>
                        <div className="form_group">
                            <label htmlFor="phone">رقم الهاتف *</label>
                            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
                        </div>
                        <div className="form_group">
                            <label htmlFor="address">عنوان المتجر *</label>
                            <textarea id="address" name="address" rows="3" value={formData.address} onChange={handleChange} required></textarea>
                        </div>
                        <div className="form_group">
                            <label htmlFor="businessType">نوع النشاط التجاري *</label>
                            <select id="businessType" name="businessType" value={formData.businessType} onChange={handleChange} required>
                                <option value="">اختر نوع النشاط</option>
                                <option value="auto-parts">قطع غيار السيارات</option>
                                <option value="electronics">إلكترونيات</option>
                                <option value="clothing">ملابس</option>
                                <option value="home">منزل ومطبخ</option>
                                <option value="sports">رياضة</option>
                                <option value="other">أخرى</option>
                            </select>
                        </div>
                        <div className="form_group">
                            <label htmlFor="description">وصف النشاط التجاري</label>
                            <textarea id="description" name="description" rows="4" placeholder="اشرح نشاطك التجاري والمنتجات التي تريد بيعها..." value={formData.description} onChange={handleChange}></textarea>
                        </div>
                        <div className="form_group">
                            <label htmlFor="website">الموقع الإلكتروني (اختياري)</label>
                            <input type="url" id="website" name="website" placeholder="https://example.com" value={formData.website} onChange={handleChange} />
                        </div>
                        <button type="submit" className="submit-btn">
                            <FaPaperPlane /> إرسال طلب التحويل
                        </button>
                    </form>
                );
        }
    };

    return (
        <>
            <Nav />
            <div className="convert-form">
                <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
                    <FaStore /> تحويل الحساب لتاجر
                </h1>
                {renderContent()}
            </div>
        </>
    );
}

export default ConvertToTrader;
