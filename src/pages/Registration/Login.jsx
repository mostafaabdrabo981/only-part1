import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './../../styles/login.css';
import { login as authLogin } from '../../services/AuthService';
import { useCsrf } from '../../context/CsrfProvider'; // Import the useCsrf hook

function Login() {
    const { csrfToken, loading: csrfLoading } = useCsrf(); // Get CSRF state

    useEffect(() => {
        document.body.className = 'login-body';
        return () => {
            document.body.className = '';
        };
    }, []);

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authLogin(formData.email, formData.password);
            alert('تم تسجيل الدخول بنجاح');
            navigate('/home');
        } catch (err) {
            console.error('Login error:', err);
            const message = (err && err.message) ? err.message : 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
            alert(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login_container">
                <h1>تسجيل الدخول</h1>
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form_group">
                        <label htmlFor="email">البريد الإلكتروني:</label>
                        <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
                    </div>
                    <div className="form_group">
                        <label htmlFor="password">كلمة المرور:</label>
                        <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required />
                    </div>
                    <button type="submit" disabled={csrfLoading || loading}>
                        {csrfLoading ? 'جاري التحميل...' : (loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول')}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;
