import React, { useState, useEffect, useRef } from 'react';
import { loginAdmin } from '../utils/api';
import './AdminLoginModal.css';

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [pinInput, setPinInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  // Enfocar input al abrir
  useEffect(() => {
    if (isOpen) {
      setPinInput('');
      setErrorMsg('');
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 100);
    }
  }, [isOpen]);

  // Manejar tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clave = pinInput;
    if (!clave.trim()) {
      setErrorMsg('Ingresá la clave del taller.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    const result = await loginAdmin(clave);
    setIsLoading(false);

    if (result.ok) {
      onLoginSuccess();
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div
      className="admin-modal-overlay animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div
        className="admin-modal-window animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón cerrar X */}
        <button
          type="button"
          className="admin-modal-close-btn"
          onClick={onClose}
          aria-label="Cerrar modal"
        >
          <span className="material-symbols-rounded">close</span>
        </button>

        {/* Encabezado con estética litúrgica */}
        <div className="admin-modal-header-block">
          <div className="admin-modal-shepherd-emblem">
            <img
              src="/logo-medallion-navy.png"
              alt="Sello Sagrado El Buen Pastor"
              className="admin-modal-emblem-img"
            />
          </div>
          <span className="admin-modal-kicker">VELAS BUEN PASTOR</span>
          <h2 id="admin-modal-title" className="admin-modal-title">
            Panel de Administración
          </h2>
          <p className="admin-modal-desc">
            Acceso exclusivo para el control de catálogo sagrado, inventario y gestión de pedidos.
          </p>
        </div>

        {/* Formulario de PIN / Clave */}
        <form onSubmit={handleSubmit} className="admin-modal-form">
          <div className="admin-modal-input-group">
            <label htmlFor="modal-admin-pin" className="admin-modal-label">
              Clave de administrador:
            </label>
            <div className="admin-modal-field-wrap">
              <span className="material-symbols-rounded field-leading-icon">key</span>
              <input
                ref={inputRef}
                id="modal-admin-pin"
                type={showPassword ? 'text' : 'password'}
                placeholder="Clave del taller"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="admin-modal-input"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="toggle-password-visibility-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                title={showPassword ? 'Ocultar clave' : 'Mostrar clave'}
                aria-label={showPassword ? 'Ocultar clave' : 'Mostrar clave'}
                tabIndex={-1}
              >
                <span className="material-symbols-rounded">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Mensaje de error si la clave es inválida */}
          {errorMsg && (
            <div className="admin-modal-error-box animate-fade-in" role="alert">
              <span className="material-symbols-rounded error-box-icon">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Botones de acción */}
          <div className="admin-modal-actions-row">
            <button
              type="button"
              className="admin-modal-cancel-btn"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-modal-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="admin-spinner" />
                  <span>Verificando...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-rounded">login</span>
                  <span>Ingresar al Panel</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
