import React, { useState, useEffect, useRef } from 'react';
import { WHATSAPP_CONFIG } from '../utils/whatsappHelper';
import './Header.css';

const NAV_ITEMS = [
  { id: 'productos', label: 'Productos' },
  { id: 'quienes-somos', label: 'Quiénes somos' },
  { id: 'contacto', label: 'Contacto' },
  { id: 'historial', label: 'Seguimiento' },
];

export default function Header({
  activeSection,
  onNavigate,
  cartCount = 0,
  onOpenCart,
  isAdminAuthenticated = false,
  onAdminLogout,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Cerrar el menú de administrador al hacer clic fuera
  useEffect(() => {
    if (!isUserMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  // Cerrar el menú móvil con Escape y bloquear el scroll de fondo mientras está abierto
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const goTo = (id) => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* ── Barra de aviso (se desplaza con la página) ── */}
      <div className="announce-bar">
        <div className="container announce-inner">
          <p className="announce-text">
            <span className="material-symbols-rounded" aria-hidden="true">church</span>
            <span>
              ¿Comprás para reventa o para tu parroquia? Tenemos precios especiales.{' '}
              <button type="button" className="announce-link" onClick={() => goTo('contacto')}>
                Pedí tu lista de precios
              </button>
            </span>
          </p>
          <div className="announce-meta">
            <span>
              <span className="material-symbols-rounded" aria-hidden="true">local_shipping</span>
              Envíos a todo el país
            </span>
            <a href={`https://wa.me/${WHATSAPP_CONFIG.PHONE_NUMBER}`} target="_blank" rel="noopener noreferrer">
              <span className="material-symbols-rounded" aria-hidden="true">call</span>
              {WHATSAPP_CONFIG.DISPLAY_PHONE}
            </a>
          </div>
        </div>
      </div>

      {/* ── Barra principal fija (altura constante: sin saltos al scrollear) ── */}
      <header className="site-header">
        <div className="container header-inner">
          <button
            type="button"
            className="header-menu-toggle"
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
          >
            <span className="material-symbols-rounded">{isMenuOpen ? 'close' : 'menu'}</span>
          </button>

          <a
            href="#"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              goTo('productos');
            }}
            aria-label="Velas Buen Pastor, ir al inicio"
          >
            <span className="brand-medallion">
              <img src="/logo-medallion-navy.png" alt="" width="48" height="48" />
            </span>
            <span className="brand-text">
              <span className="brand-name">Velas Buen Pastor</span>
              <span className="brand-tagline">Ilumina tu fe con la luz del Buen Pastor</span>
            </span>
          </a>

          <nav className="header-nav" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`header-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                aria-current={activeSection === item.id ? 'page' : undefined}
                onClick={() => goTo(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            {isAdminAuthenticated && (
              <div className="header-admin" ref={userMenuRef}>
                <button
                  type="button"
                  className="header-admin-btn"
                  onClick={() => setIsUserMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={isUserMenuOpen}
                  title="Menú de administrador"
                >
                  <span className="material-symbols-rounded">admin_panel_settings</span>
                  <span className="header-admin-label">Admin</span>
                </button>
                {isUserMenuOpen && (
                  <div className="header-admin-menu" role="menu">
                    <div className="header-admin-menu-head">
                      <strong>Superusuario</strong>
                      <small>Taller El Buen Pastor</small>
                    </div>
                    <button type="button" role="menuitem" onClick={() => goTo('admin')}>
                      <span className="material-symbols-rounded">dashboard</span>
                      Panel de control
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="is-danger"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        if (onAdminLogout) onAdminLogout();
                      }}
                    >
                      <span className="material-symbols-rounded">logout</span>
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              className="header-cart-btn"
              onClick={onOpenCart}
              aria-label={`Abrir pedido (${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'})`}
            >
              <span className="material-symbols-rounded">shopping_bag</span>
              <span className="header-cart-label">Mi pedido</span>
              {cartCount > 0 && <span className="header-cart-badge">{cartCount}</span>}
            </button>
          </div>
        </div>

        {/* ── Menú desplegable móvil ── */}
        <div
          id="mobile-nav"
          className={`mobile-nav ${isMenuOpen ? 'is-open' : ''}`}
          aria-hidden={!isMenuOpen}
        >
          <nav aria-label="Navegación móvil">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                tabIndex={isMenuOpen ? 0 : -1}
                className={`mobile-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                onClick={() => goTo(item.id)}
              >
                {item.label}
                <span className="material-symbols-rounded" aria-hidden="true">chevron_right</span>
              </button>
            ))}
            {isAdminAuthenticated && (
              <button
                type="button"
                tabIndex={isMenuOpen ? 0 : -1}
                className={`mobile-nav-link ${activeSection === 'admin' ? 'is-active' : ''}`}
                onClick={() => goTo('admin')}
              >
                Panel de control
                <span className="material-symbols-rounded" aria-hidden="true">dashboard</span>
              </button>
            )}
          </nav>
          <a
            className="mobile-nav-whatsapp"
            tabIndex={isMenuOpen ? 0 : -1}
            href={`https://wa.me/${WHATSAPP_CONFIG.PHONE_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="material-symbols-rounded" aria-hidden="true">chat</span>
            Escribinos por WhatsApp: {WHATSAPP_CONFIG.DISPLAY_PHONE}
          </a>
        </div>
        {isMenuOpen && <div className="mobile-nav-backdrop" onClick={() => setIsMenuOpen(false)} aria-hidden="true" />}
      </header>
    </>
  );
}
