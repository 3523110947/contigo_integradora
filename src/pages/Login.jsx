import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import Toast from '../components/Toast';
import { iniciarSesionAPI } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ correo: '', password: '' });
  const [toast, setToast] = useState(null);
  
  // Estado para el modal de políticas anónimas
  const [mostrarPoliticas, setMostrarPoliticas] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await iniciarSesionAPI(formData.correo, formData.password);
      
      // Guardamos sesión
      localStorage.setItem('usuarioContigo', JSON.stringify(data));
      
      // Mostramos Toast de bienvenida
      const nombreUsuario = data.usuario.nombre || data.usuario.usuario || 'Usuaria';
      setToast({ mensaje: `¡Bienvenida de nuevo, ${nombreUsuario}!`, tipo: "success" });

      // Redirigimos al HOME
      setTimeout(() => {
        navigate('/'); 
      }, 2000);

    } catch (err) {
      setToast({ mensaje: err.message, tipo: "error" });
    }
  };

  // Función que se ejecuta si el usuario acepta las políticas anónimas
  const confirmarModoAnonimo = () => {
    setMostrarPoliticas(false);
    // Limpiamos cualquier sesión previa por si acaso
    localStorage.removeItem('usuarioContigo'); 
    navigate('/');
  };

  return (
    <div className="app-wrapper">
      {toast && <Toast mensaje={toast.mensaje} tipo={toast.tipo} onClose={() => setToast(null)} />}

      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Volver al inicio
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Bienvenida a Contigo</h1>
            <p className="panic-subtext">Inicia sesión para guardar tu progreso.</p>
          </div>

          <form onSubmit={handleSubmit} className="form-container" style={{ maxWidth: '400px' }}>
            <div className="card form-section">
              <div className="input-group">
                <label className="input-label">Correo Electrónico</label>
                <input type="email" name="correo" value={formData.correo} onChange={handleChange} className="input-field" required />
              </div>

              <div className="input-group">
                <label className="input-label">Contraseña</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" required />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '15px' }}>
                Iniciar Sesión
              </button>

              <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-light)' }}>
                ¿No tienes cuenta? <Link to="/registro" style={{ color: 'var(--brand-main)', fontWeight: 'bold', textDecoration: 'none' }}>Regístrate aquí</Link>
              </p>
            </div>
          </form>

          <div className="anonymous-escape" style={{ marginTop: '20px', marginBottom: '40px', width: '100%', maxWidth: '400px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', marginBottom: '10px' }}>
              ¿Solo quieres pedir ayuda o aprender sin registrarte?
            </p>
            <button 
              className="btn-secondary" 
              onClick={() => setMostrarPoliticas(true)} // Abre el modal en lugar de navegar directo
              style={{ borderStyle: 'dashed' }}
            >
              Continuar en modo anónimo
            </button>
          </div>
        </main>

        {/* MODAL DE POLÍTICAS DE MODO ANÓNIMO */}
        {mostrarPoliticas && (
          <div className="modal-overlay" onClick={() => setMostrarPoliticas(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Políticas de Modo Anónimo</h2>
              <div className="modal-body">
                <p><strong>1. Cero rastreo (IP y ubicación):</strong> Al usar el modo anónimo, Contigo <strong>no recopila, no almacena y no registra</strong> tu dirección IP, tu ubicación geográfica ni ningún dato de identificación personal. Tu visita es completamente privada.</p>
                <p><strong>2. Almacenamiento local:</strong> Cualquier expediente que generes en este modo se guardará única y exclusivamente en la memoria de tu navegador (IndexedDB). Nuestro servidor no tiene acceso a esta información.</p>
                <p><strong>3. Sin cookies de terceros:</strong> No utilizamos rastreadores publicitarios ni compartimos tu actividad con empresas externas.</p>
                <p><strong>4. Pérdida de datos:</strong> Ten en cuenta que si borras la caché de tu navegador o los datos del sitio, los expedientes anónimos se perderán de forma irreversible.</p>
                <p><strong>5. Voluntad de registro:</strong> Puedes salir del modo anónimo en cualquier momento creando una cuenta, sin que esto afecte a los archivos que ya tengas guardados en tu dispositivo.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="btn-secondary" onClick={() => setMostrarPoliticas(false)}>
                  Cancelar
                </button>
                <button className="btn-primary" onClick={confirmarModoAnonimo}>
                  Acepto y entro como anónimo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}