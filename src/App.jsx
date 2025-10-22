import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Products from './pages/page/Products';
import Details from './pages/page/Details';
import Client from './pages/Registration/Client';
import Login from './pages/Registration/Login';
import Homelogin from './pages/Registration/Homelogin';
import ConvertToTrader from './pages/ConvertToTrader';
import TraderDashboard from './pages/TraderDashboard';
import Admin from './pages/Admin';
import AdminDashboard from './pages/admin/Dashboard';
import AccountPage from './pages/Account';
import SellerPage from './pages/SellerPage';
import './styles/login.css'
import InProgress from './pages/orders/InProgress';
import TrackOrder from './pages/orders/TrackOrder';
import Delivered from './pages/orders/Delivered';

function App() {
    return (
        <>
  {console.log("🌐 API Base URL =>", import.meta.env.VITE_API_BASE_URL)}

            <Routes>
                <Route path="/" element={<Navigate to="/Homelogin" />} />
                <Route path="/Homelogin" element={<Homelogin />} />
                <Route path="/home" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/page/details/:id" element={<Details />} />
                {/* <Route path="/register/client" element={<ClientRegistration />} /> */}
                <Route path="/login" element={<Login />} />
                <Route path="/Convert-to-trader" element={<ConvertToTrader />} />
                <Route path="/trader-dashboard" element={<TraderDashboard />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/seller/:id" element={<SellerPage />} />
                <Route path="/client" element={<Client/>} />
                <Route path="/orders/in-progress" element={<InProgress />} />
                <Route path="/orders/track" element={<TrackOrder />} />
                <Route path="/orders/delivered" element={<Delivered />} />
                {/* Routes will be added here */}
                {/* Catch-all: redirect unknown routes to /home to prevent 404 on refresh */}
                <Route path="*" element={<Navigate to="/home" />} />
            </Routes>
       
        </>
    );
}
export default App
