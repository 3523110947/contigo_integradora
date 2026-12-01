import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [estaLogueado, setEstaLogueado] = useState(false);

  useEffect(() => {
    const sesion = localStorage.getItem('usuarioContigo');
    setEstaLogueado(!!sesion); 
  }, [location.pathname]);

  return (
    <footer className="bottom-dock">
      {/* ACADEMIA */}
      <button 
        className={`dock-item ${location.pathname === '/academia' ? 'active' : ''}`} 
        onClick={() => navigate('/academia')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
        <span>Academia</span>
      </button>
      
      {/* BROTE (Reemplazado el emoji por SVG de planta) */}
      <button 
        className={`dock-item ${location.pathname === '/brote' ? 'active' : ''}`} 
        onClick={() => navigate('/brote')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22V10"></path>
          <path d="M12 10c-2.5 0-4.5-2-4.5-4.5C7.5 3 9.5 1 12 1s4.5 2 4.5 4.5C16.5 8 14.5 10 12 10z"></path>
          <path d="M12 14c2.5 0 4.5-2 4.5-4.5"></path>
        </svg>
        <span>Brote</span>
      </button>

      {/* PERFIL / INGRESAR */}
      <button 
        className={`dock-item ${(location.pathname === '/perfil' || location.pathname === '/login') ? 'active' : ''}`} 
        onClick={() => navigate(estaLogueado ? '/perfil' : '/login')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <span>{estaLogueado ? 'Perfil' : 'Ingresar'}</span>
      </button>
    </footer>
  );
}