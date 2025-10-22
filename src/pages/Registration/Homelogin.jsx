import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './../../styles/login.css'; 

function Homelogin() {
  useEffect(() => {
          document.body.className = 'login-body'; // اسم الكلاس اللي هنعرفه في CSS
          return () => {
              document.body.className = ''; // تنظيف عند مغادرة الصفحة
          };
      }, []);
  return (
    <div className="home-buttons login_container"  dir="rtl">
      <Link to="/client">
        <button>تسجيل جديد</button>
      </Link>

      <Link to="/login">
        <button>تسجيل دخول</button>
      </Link>

      <Link to="/admin">
        <button>admin</button>
      </Link>

      {/* لو حابب ترجع المنتجات */}
      {/* <Link to="/products">
        <button>المنتجات</button>
      </Link> */}
    </div>
  );
}

export default Homelogin;
