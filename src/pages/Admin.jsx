import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../components/Nav'; // Assuming Nav component exists
import { FaCrown, FaSignInAlt } from 'react-icons/fa';
import { login as authLogin } from '../services/AuthService'; // Import the new AuthService login
import * as AuthService from '../services/AuthService';

import '../styles/styleclient.css';
import '../styles/nav.css';
import '../styles/admin-login.css';

function Admin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        // Check if admin is already logged in
        const currentUser = AuthService.getCurrentUser();
        if (currentUser && currentUser.role === 'admin') {
            navigate('/admin/dashboard');
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage(''); // Clear previous errors

        try {
            const response = await authLogin(email, password);
            
            if (response.user.role === 'admin') {
                alert('تم تسجيل دخول الإدارة بنجاح!');
                navigate('/admin/dashboard');
            } else {
                setErrorMessage('غير مصرح لك بالوصول كمسؤول.');
                AuthService.logout(); // Logout non-admin users trying to access admin panel
            }
        } catch (error) {
            console.error('Admin login error:', error);
            setErrorMessage(error.message || 'بيانات الإدارة غير صحيحة');
            setTimeout(() => {
                setErrorMessage('');
            }, 3000);
        }
    };

    return (
        <>

            <div className="admin-login">
                <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
                    <FaCrown /> إدارة الموقع
                </h1>

                <form onSubmit={handleSubmit}>
                    <div className="form_group">
                        <label htmlFor="adminEmail">البريد الإلكتروني</label>
                        <input 
                            type="email" 
                            id="adminEmail" 
                            name="adminEmail" 
                            required 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="form_group">
                        <label htmlFor="adminPassword">كلمة المرور</label>
                        <input 
                            type="password" 
                            id="adminPassword" 
                            name="adminPassword" 
                            required 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="submit-btn">
                        <FaSignInAlt /> دخول الإدارة
                    </button>
                </form>

                {errorMessage && (
                    <div className="error-message" style={{ display: 'block' }}>
                        {errorMessage}
                    </div>
                )}
            </div>
        </>
    );
}

export default Admin;
