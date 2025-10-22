import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../components/Nav';
import '../styles/styleclient.css';
import frameImage from '../assets/img/frame.png';
import settingsIcon from '../assets/img/icon/Settings.png';
import categoryIcon from '../assets/img/icon/Category Icon.png';
import categoryIcon2 from '../assets/img/icon/Category Icon2.png';
import speedIcon from '../assets/img/icon/speed Icon.png';
import categoryIcon3 from '../assets/img/icon/Category Icon3.png';
import oilIcon from '../assets/img/icon/oil Icon.png';
import { Swiper, SwiperSlide } from "swiper/react";
import 'swiper/css';
// استيراد React Icons
import { FaTruck, FaPhone, FaSearch } from 'react-icons/fa';

function Home() {
    useEffect(() => {
        document.body.className = 'home-body';
        return () => {
            document.body.className = '';
        };
    }, []);
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        navigate(`/products?q=${searchQuery}`);
    };

    useEffect(() => {
        const carouselElement = document.querySelector('#carouselExampleInterval');
        if (window.bootstrap && carouselElement) {
            const carousel = new window.bootstrap.Carousel(carouselElement, {
                interval: 10000,
                ride: 'carousel',
            });
        }
    }, []);

    return (
        <>
            <Nav />
            <main className='home-main'>
                <header>
                    <div className="content_header">
                        <h1>ابحث عن قطع الغيار المناسبة لسيارتك</h1>
                        <h4>أكثر من 50,000 قطعة غيار أصلية ومتوافقة لجميع أنواع السيارات</h4>
                    </div>
                    <div className="search-container">
                        <div><h2>البحث المتقدم</h2></div>
                        <form className="advanced-search-form" onSubmit={handleSearchSubmit}>
                            <div className="search-grid">
                                {/* Search group: input + adjacent button */}
                                <div className="search-group">
                                    <div className="input-with-icon">
                                        <FaSearch className="search-icon" />
                                        <input
                                            type="text"
                                            placeholder="ابحث عن قطعة، الماركة أو الرقم..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') handleSearchSubmit(e); }}
                                        />
                                    </div>
                                    <button type="submit" className="search-btn">بحث</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </header>


                <section id="section2" className="section2">
                    <h2>تسوق حسب الفئة</h2>
                    <h4>اختر الفئة المناسبة لسيارتك</h4>
                    <div className="card_section">
                        <div className="card card1">
                            <img src={settingsIcon} alt="" />
                            <div>
                                <h4>قطع المحرك</h4>
                                <p>فلاتر، زيوت، شمعات</p>
                                <p>890+ قطعة</p>
                            </div>
                        </div>
                        <div className="card card2">
                            <img src={categoryIcon} alt="" />
                            <div>
                                <h4>نظام الفرامل</h4>
                                <p>أقراص، تيل، سوائل</p>
                                <p>890+ قطعة</p>
                            </div>
                        </div>
                        <div className="card card3">
                            <img src={categoryIcon2} alt="" />
                            <div>
                                <h4>النظام الكهربائي</h4>
                                <p>بطاريات، مولدات</p>
                                <p>650+ قطعة</p>
                            </div>
                        </div>
                        <div className="card card4">
                            <img src={speedIcon} alt="" />
                            <div>
                                <h4>قطع التعليق</h4>
                                <p>مساعدات، سوست</p>
                                <p>420+ قطعة</p>
                            </div>
                        </div>
                        <div className="card card5">
                            <img src={categoryIcon3} alt="" />
                            <div>
                                <h4>الإطارات والجنوط</h4>
                                <p>إطارات، جنوط</p>
                                <p>320+ قطعة</p>
                            </div>
                        </div>
                        <div className="card card6">
                            <img src={oilIcon} alt="" />
                            <div>
                                <h4>السوائل والزيوت</h4>
                                <p>زيوت، مبردات</p>
                                <p>180+ قطعة</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="section1">
                 <Swiper
                    className="mySwiper"
                    slidesPerView={1}
                    loop={true}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false,
                    }}
                 >
        <SwiperSlide><img src={frameImage} alt=""/></SwiperSlide>
        <SwiperSlide><img src={frameImage} alt=""/></SwiperSlide>
        <SwiperSlide><img src={frameImage} alt=""/></SwiperSlide>
      </Swiper>

                    <div className="button_section1">
                        <h5>روابط سريعة</h5>
                        <div className="button__section1">
                            <button>
                                <FaTruck /> تتبع الطلب
                            </button>
                            <button>
                                <FaPhone /> خدمة العملاء
                            </button>
                        </div>
                    </div>
                </section>

                
            </main>
        </>
    );
}

export default Home;
