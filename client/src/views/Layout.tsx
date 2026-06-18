import React, { useEffect, useState, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { API } from "../services/api";
import './Layout.css';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);

  // Проверка авторизации
  const checkAuth = async () => {
  try {
    const response = await API.auth.check();

    if (response.authenticated && response.user) {
      setUser(response.user);
      setIsLoggedIn(true);
    } else {
      setUser(null);
      setIsLoggedIn(false);
    }
  } catch (error) {
    setUser(null);
    setIsLoggedIn(false);
    console.log('Не авторизован');
  } finally {
    setLoading(false);
  }
};

// Проверка авторизации при открытии приложения
useEffect(() => {
  checkAuth();
}, []);

// Повторная проверка после входа/выхода без обновления страницы
useEffect(() => {
  const handleAuthChanged = () => {
    checkAuth();
  };

  window.addEventListener('authChanged', handleAuthChanged);

  return () => {
    window.removeEventListener('authChanged', handleAuthChanged);
  };
}, []);
  // Закрытие dropdown при клике вне
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await API.auth.logout();
setIsLoggedIn(false);
setUser(null);
setIsDropdownOpen(false);

window.dispatchEvent(new Event('authChanged'));

navigate('/');
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  if (loading) {
    return (
      <div className="app-dark">
        <nav className="nav-dark">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              <div className="logo-container">
                <div className="logo-icon">
                  <div className="logo-plane">✈</div>
                  <div className="logo-pulse"></div>
                </div>
                <div className="logo-text">
                  <span className="logo-title">АВИАНОРД</span>
                  <span className="logo-subtitle">грузоперевозки</span>
                </div>
              </div>
            </Link>
          </div>
        </nav>
        <div className="loading-spinner">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="app-dark">
      <nav className="nav-dark">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <div className="logo-container">
              <div className="logo-icon">
                <div className="logo-plane">✈</div>
                <div className="logo-pulse"></div>
              </div>
              <div className="logo-text">
                <span className="logo-title">АВИАНОРД</span>
                <span className="logo-subtitle">грузоперевозки</span>
              </div>
            </div>
          </Link>
          
          <ul className="nav-menu">
            <li className="nav-item">
              <Link 
                to="/" 
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
              >
                🏠 Главная
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to="/calculator" 
                className={`nav-link ${location.pathname === '/calculator' ? 'active' : ''}`}
              >
                📊 Калькулятор
              </Link>
            </li>
            
            {isLoggedIn && (
              <>
                <li className="nav-item">
  <Link 
    to="/orders" 
    className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}
  >
    {user?.role === 'admin' ? '📦 Все заказы' : '📦 Мои заказы'}
  </Link>
</li>
                <li className="nav-item">
                  <Link 
                    to="/create-order" 
                    className={`nav-link ${location.pathname === '/create-order' ? 'active' : ''}`}
                  >
                    🚀 Создать заказ
                  </Link>
                </li>
              </>
            )}
            
            {!isLoggedIn && (
              <>
                <li className="nav-item">
                  <Link 
                    to="/registration" 
                    className={`nav-link ${location.pathname === '/registration' ? 'active' : ''}`}
                  >
                    👤 Регистрация
                  </Link>
                </li>
                <li className="nav-item">
                  <Link 
                    to="/login" 
                    className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                  >
                    🔐 Вход
                  </Link>
                </li>
              </>
            )}
            
            {isLoggedIn && user && (
              <li className="nav-item user-menu" ref={dropdownRef}>
                <div className="user-profile" onClick={toggleDropdown}>
                  <span className="user-avatar">👤</span>
                  <span className="user-name">{user.login}</span>
                  <span className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}>▼</span>
                </div>
                {isDropdownOpen && (
                  <div className="dropdown-content show">
                    <div className="dropdown-header">
                      <span className="dropdown-avatar">👤</span>
                      <div>
                        <div className="dropdown-name">{user.login}</div>
                        <div className="dropdown-role">
                          {user.role === 'admin' ? 'Администратор' : 'Клиент'}
                        </div>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    {user.full_name && (
                      <div className="dropdown-item">
                        <span className="dropdown-icon">📝</span>
                        <span>{user.full_name}</span>
                      </div>
                    )}
                    {user.company_name && (
                      <div className="dropdown-item">
                        <span className="dropdown-icon">🏢</span>
                        <span>{user.company_name}</span>
                      </div>
                    )}
                    {user.phone && (
                      <div className="dropdown-item">
                        <span className="dropdown-icon">📞</span>
                        <span>{user.phone}</span>
                      </div>
                    )}
                    {user.email && (
                      <div className="dropdown-item">
                        <span className="dropdown-icon">✉️</span>
                        <span>{user.email}</span>
                      </div>
                    )}
                    <div className="dropdown-divider"></div>
                    <button onClick={handleLogout} className="logout-btn">
                      🚪 Выйти из аккаунта
                    </button>
                  </div>
                )}
              </li>
            )}
          </ul>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer-dark">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-logo">
              <div className="logo-container">
                <div className="logo-icon">
                  <div className="logo-plane">✈</div>
                </div>
                <div className="logo-text">
                  <span className="logo-title">АВИАНОРД</span>
                  <span className="logo-subtitle">грузоперевозки</span>
                </div>
              </div>
            </div>
            <p>© 2026 ООО Авианорд. Система управления грузоперевозками</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;