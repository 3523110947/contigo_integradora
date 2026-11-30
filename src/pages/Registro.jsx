import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import Toast from '../components/Toast';
import { registrarUsuarioAPI } from '../services/api';

export default function Registro() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    nombreCompleto: '', nombreUsuario: '', correo: '', password: '', confirmPassword: '' 
  });
  const [error, setError] = useState('');
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [toast, setToast] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!aceptaTerminos) {
      setToast({ mensaje: "Debes aceptar los Términos y Condiciones.", tipo: "error" });
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setToast({ mensaje: "Las contraseñas no coinciden.", tipo: "error" });
      return;
    }
    if (formData.password.length < 8) {
      setToast({ mensaje: "La contraseña debe tener al menos 8 caracteres.", tipo: "error" });
      return;
    }

    try {
      await registrarUsuarioAPI({
        nombreCompleto: formData.nombreCompleto,
        nombreUsuario: formData.nombreUsuario,
        correo: formData.correo,
        password: formData.password
      });
      
      setToast({ mensaje: "¡Cuenta creada con éxito! Redirigiendo...", tipo: "success" });
      setTimeout(() => navigate('/login'), 2000); 

    } catch (err) {
      setToast({ mensaje: err.message, tipo: "error" });
    }
  };

  return (
    <div className="app-wrapper">
      {toast && <Toast mensaje={toast.mensaje} tipo={toast.tipo} onClose={() => setToast(null)} />}

      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/login')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Volver
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Crea tu cuenta</h1>
            <p className="panic-subtext">Únete para guardar tu progreso y proteger tus datos.</p>
          </div>

          <form onSubmit={handleSubmit} className="form-container" style={{ maxWidth: '500px' }}>
            <div className="card form-section">
              
              {error && <div className="error-text" style={{ marginBottom: '15px' }}>⚠️ {error}</div>}

              <div className="input-group">
                <label className="input-label">Nombre Completo</label>
                <input type="text" name="nombreCompleto" value={formData.nombreCompleto} onChange={handleChange} className="input-field" required />
              </div>

              <div className="input-group">
                <label className="input-label">Nombre de Usuario</label>
                <input type="text" name="nombreUsuario" value={formData.nombreUsuario} onChange={handleChange} className="input-field" required />
              </div>

              <div className="input-group">
                <label className="input-label">Correo Electrónico</label>
                <input type="email" name="correo" value={formData.correo} onChange={handleChange} className="input-field" required />
              </div>

              <div className="row-inputs">
                <div className="input-group">
                  <label className="input-label">Contraseña</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" required />
                </div>
                <div className="input-group">
                  <label className="input-label">Confirmar Contraseña</label>
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input-field" required />
                </div>
              </div>

              <div className="checkbox-group" style={{ marginTop: '20px', alignItems: 'flex-start' }}>
                <input type="checkbox" id="terminos" checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)} style={{ marginTop: '4px' }} />
                <label htmlFor="terminos" style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: '1.4' }}>
                  Acepto los <button type="button" onClick={() => setMostrarTerminos(true)} style={{ background: 'none', border: 'none', color: 'var(--brand-main)', fontWeight: 'bold', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Términos y Condiciones</button> y el Aviso de Privacidad.
                </label>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '20px' }}>Crear Cuenta</button>

              <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-light)' }}>
                ¿Ya tienes cuenta? <Link to="/login" style={{ color: 'var(--brand-main)', fontWeight: 'bold', textDecoration: 'none' }}>Inicia sesión aquí</Link>
              </p>
            </div>
          </form>
        </main>

        {/* MODAL DE TÉRMINOS Y CONDICIONES FORMALIZADO */}
        {mostrarTerminos && (
          <div className="modal-overlay" onClick={() => setMostrarTerminos(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Términos y Condiciones</h2>
              <div className="modal-body">
                <p><strong>1. Naturaleza del servicio:</strong> Contigo es una Aplicación Web Progresiva (PWA) diseñada como una herramienta de apoyo, orientación y documentación contra el ciberacoso. No sustituye la asesoría legal formal ni la atención psicológica profesional.</p>
                <p><strong>2. Uso opcional de la cuenta:</strong> El registro es <strong>totalmente opcional</strong>. Todas las funciones de emergencia, el llenado del formulario y la generación de PDF están disponibles de forma anónima y gratuita, sin necesidad de proporcionar datos personales.</p>
                <p><strong>3. Tratamiento de datos (LFPDPPP):</strong> En estricto cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, se informa que al crear una cuenta, el servidor recopilará únicamente su nombre, correo electrónico, nombre de usuario y contraseña (esta última encriptada mediante hash).</p>
                <p><strong>4. Privacidad del expediente:</strong> Los datos derivados del formulario de denuncia (nombre del agresor, descripción de los hechos, capturas de pantalla y el PDF generado) son de carácter estrictamente confidencial. Esta información se almacena de forma local en su dispositivo (IndexedDB) y <strong>nunca es transmitida, procesada ni guardada en nuestros servidores</strong>.</p>
                <p><strong>5. Registro de actividad:</strong> Contigo no recopila direcciones IP, datos de geolocalización, ni utiliza cookies de rastreo de terceros con fines publicitarios.</p>
                <p><strong>6. Eliminación de datos:</strong> Usted conserva el derecho de eliminar su cuenta en cualquier momento. Al hacerlo, los metadatos (correo y progreso) serán borrados de nuestro servidor. Los expedientes locales deberán ser eliminados directamente por usted desde el dispositivo para evitar accesos no autorizados.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="btn-secondary" onClick={() => setMostrarTerminos(false)}>Cerrar</button>
                <button className="btn-primary" onClick={() => { setMostrarTerminos(false); setAceptaTerminos(true); }}>Aceptar</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}