import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';

export default function GuiaGeneral() {
  const navigate = useNavigate();

  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>
            Volver
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '2rem', marginBottom: '10px' }}>Protocolo de Actuación Inmediata</h1>
            <p className="panic-subtext">Si estás experimentando acoso digital, respira. Estamos contigo. Sigue estas directrices para proteger tu integridad y recabar la información necesaria.</p>
          </div>

          <div className="steps-container">
            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12"></path>
                </svg>
              </div>
              <div className="guide-text">
                <h3>1. Interrumpe la comunicación</h3>
                <p>No respondas a las provocaciones ni elimines los mensajes. Mantener el silencio evita que el agresor obtenga la reacción que busca.</p>
              </div>
            </div>
            
            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
              <div className="guide-text">
                <h3>2. Documenta las evidencias</h3>
                <p>Captura la pantalla donde se aprecie el perfil del agresor, la fecha y el contenido. Estos registros serán fundamentales para cualquier acción legal posterior.</p>
              </div>
            </div>

            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M4.93 4.93l14.14 14.14"></path>
                </svg>
              </div>
              <div className="guide-text">
                <h3>3. Restringe el acceso</h3>
                <p>Utiliza las herramientas de la plataforma para bloquear la cuenta y reportar el perfil. Esto limita el contacto y deja un antecedente en la red social.</p>
              </div>
            </div>

            <div className="guide-card">
              <div className="guide-number">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <div className="guide-text">
                <h3>4. Formaliza tu expediente</h3>
                <p>Registra los hechos en nuestra plataforma. Generaremos un documento estructurado que podrás presentar ante las autoridades correspondientes.</p>
              </div>
            </div>
          </div>

          <div className="guide-actions">
            <button className="btn-primary" onClick={() => navigate('/guia-llenado')}>Continuar con el registro</button>
            <button className="btn-secondary" onClick={() => navigate('/formulario')}>Proceder directamente al formulario</button>
          </div>
        </main>
      </div>
    </div>
  );
}