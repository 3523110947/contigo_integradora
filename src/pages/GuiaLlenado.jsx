import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';

export default function GuiaLlenado() {
  const navigate = useNavigate();

  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/guia-general')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>
            Volver
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Instrucciones para el Formulario</h1>
            <p className="panic-subtext">Para garantizar la validez de tu documento, te explicamos qué información es requerida y cómo resguardarla.</p>
          </div>

          <div className="steps-container">
            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </div>
              <div className="guide-text">
                <h3>Datos imprescindibles</h3>
                <p>Necesitamos tu nombre completo, la plataforma donde ocurrió el incidente, una descripción cronológica de los hechos y la fecha de inicio.</p>
              </div>
            </div>

            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </div>
              <div className="guide-text">
                <h3>Información opcional</h3>
                <p>En caso de desconocer la identidad real del agresor, no hay problema. El alias o nombre de usuario es suficiente para iniciar el proceso.</p>
              </div>
            </div>

            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
              </div>
              <div className="guide-text">
                <h3>Gestión de evidencias</h3>
                <p>Al finalizar, podrás adjuntar capturas. El sistema solicitará acceso a tu galería exclusivamente al momento de guardar las pruebas, garantizando tu privacidad.</p>
              </div>
            </div>
          </div>

          <div className="guide-actions">
            <button className="btn-primary" onClick={() => navigate('/formulario')}>Comenzar llenado del formulario</button>
          </div>
        </main>
      </div>
    </div>
  );
}