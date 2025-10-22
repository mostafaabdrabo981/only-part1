import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/login.css';
import * as StorageService from '../../services/StorageService';
import { register as apiRegister } from '../../services/AuthService';

function Client() {
    useEffect(() => {
              document.body.className = 'login-body'; // اسم الكلاس اللي هنعرفه في CSS
              return () => {
                  document.body.className = ''; // تنظيف عند مغادرة الصفحة
              };
          }, []);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        address: '',
        car: ''
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert('كلمة المرور غير متطابقة');
            return;
        }

        const userData = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            address: formData.address,
            car: formData.car,
        };

        try {
            // Call backend to register
            await apiRegister(userData);
            // Registration successful, navigate to login
            navigate('/login');
        } catch (err) {
            console.error('Registration error:', err);
            const message = (err && err.message) ? err.message : 'فشل التسجيل';
            alert(message);
        }
    };

    return (
        <div className="login_container">
            <h5>أدخل بياناتك لإنشاء حساب عميل</h5>
            <form onSubmit={handleSubmit} className="registration-form">
                <div className="form_group">
                    <label htmlFor="name">الاسم الكامل:</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="email">البريد الإلكتروني:</label>
                    <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="phone">رقم الهاتف:</label>
                    <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="password">كلمة المرور:</label>
                    <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="confirm-password">تأكيد كلمة المرور:</label>
                    <input type="password" id="confirm-password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="address">العنوان:</label>
                    <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} required />
                </div>
                <div className="form_group">
                    <label htmlFor="car">نوع السيارة:</label>
                    <input type="text" id="car" name="car" value={formData.car} onChange={handleChange} required />
                </div>
                <button type="submit">إنشاء حساب</button>
            </form>
            <p>لديك حساب بالفعل؟<Link to="/login">تسجيل الدخول</Link></p>
        </div>
    );
}

export default Client;