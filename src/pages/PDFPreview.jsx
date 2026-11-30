import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generarPDF } from '../services/pdfGenerator';
import { db } from '../services/db';
import HomeButton from '../components/HomeButton';

export default function PDFPreview() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Recibimos el ID que nos manda el formulario o el historial
  const casoId = location.state?.id;

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [descargando, setDescargando] = useState(false);

  // 1. Cargar los datos desde IndexedDB usando el ID
  useEffect(() => {
    const cargarCaso = async () => {
      if (!casoId) {
        setError("No se encontró el ID del expediente.");
        setCargando(false);
        return;
      }

      try {
        const incidente = await db.incidentes.get(Number(casoId));
        
        if (!incidente) {
          setError("El expediente no existe.");
          setCargando(false);
          return;
        }

        // Verificación de seguridad: ¿El expediente pertenece a este usuario?
        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        const usuarioActualId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';

        if (incidente.usuarioId !== usuarioActualId) {
          setError("No tienes permiso para ver este expediente.");
          setCargando(false);
          return;
        }

        setDatos(incidente);
      } catch (err) {
        console.error("Error al cargar:", err);
        setError("Error al cargar el expediente.");
      } finally {
        setCargando(false);
      }
    };

    cargarCaso();
  }, [casoId]);

  // 2. Función para descargar el PDF
  const handleDescargar = () => {
    setDescargando(true);
    try {
      generarPDF(datos);
    } catch (err) {
      alert("Error al generar el PDF.");
    } finally {
      setTimeout(() => setDescargando(false), 1000);
    }
  };

  // 3. Función para editar
  const handleEditar = () => {
    navigate('/formulario', { state: { datosAEditar: datos } });
  };

  // 4. Pantalla de carga o error
  if (cargando) {
    return (
      <div className="app-wrapper">
        <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
        <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <p className="hero-title" style={{ fontSize: '1.5rem' }}>Cargando expediente...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-wrapper">
        <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
        <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '20px' }}>⚠️ {error}</h1>
          <button className="btn-primary" onClick={() => navigate('/historial')} style={{ maxWidth: '300px' }}>
            Volver al historial
          </button>
        </div>
      </div>
    );
  }

  // 5. Renderizado principal con los datos reales
  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={handleEditar}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Editar datos
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px', textAlign: 'center' }}>Vista Previa del Documento</h1>
          <p className="panic-subtext" style={{ textAlign: 'center', marginBottom: '30px' }}>Revisa que la información sea correcta antes de descargar.</p>

          <div className="pdf-paper">
            <div className="pdf-header">
              <h2>Formato de Denuncia por Ciberacoso</h2>
              <p>Contigo · Documento de apoyo para presentar una denuncia</p>
              <p><strong>Folio:</strong> ______________ (lo asigna la autoridad)</p>
              <p><strong>Fecha de elaboración:</strong> {new Date(datos.fecha).toLocaleDateString()}</p>
            </div>

            <div className="pdf-section">
              <h3>1. Datos de quien presenta la denuncia</h3>
              <p><strong>Nombre completo:</strong> {datos.nombre}</p>
              <p><strong>Edad:</strong> {datos.edad || 'No especificada'}</p>
              <p><strong>Teléfono:</strong> {datos.telefono || 'No especificado'}</p>
              <p><strong>Correo:</strong> {datos.correo || 'No especificado'}</p>
              <p><strong>Estado y Municipio:</strong> {datos.estadoMunicipio || 'No especificado'}</p>
            </div>

            <div className="pdf-section">
              <h3>2. Datos de la persona denunciada</h3>
              <p><strong>Plataforma:</strong> {datos.plataforma}</p>
              <p><strong>Usuario o Alias:</strong> {datos.alias || 'No especificado'}</p>
              <p><strong>Enlace al perfil:</strong> {datos.enlacePerfil || 'No especificado'}</p>
              <p><strong>Relación:</strong> {datos.relacion || 'No especificada'}</p>
            </div>

            <div className="pdf-section">
              <h3>3. Hechos</h3>
              <p><strong>Fecha de inicio:</strong> {datos.fechaInicio}</p>
              <p><strong>Frecuencia:</strong> {datos.frecuencia || 'No especificada'}</p>
              <p><strong>Tipo de conducta:</strong> {datos.tipoConducta?.join(', ') || 'No especificado'}</p>
              <p style={{ marginTop: '10px' }}><strong>Descripción:</strong></p>
              <p style={{ textAlign: 'justify' }}>{datos.descripcion}</p>
            </div>

            {/* Sección de Evidencias (si las hay) */}
            {datos.evidencias && datos.evidencias.length > 0 && (
              <div className="pdf-section">
                <h3>4. Evidencias</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                  {datos.evidencias.map((img, index) => (
                    <img key={index} src={img} alt={`Evidencia ${index+1}`} style={{ width: '150px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  ))}
                </div>
              </div>
            )}

            <div className="pdf-signature">
              <p>Declaro bajo protesta de decir verdad que la información presentada es verdadera.</p>
              <br/>
              <p>_________________________________________________</p>
              <p>Nombre y firma de quien presenta la denuncia</p>
            </div>
          </div>

          <div style={{ marginTop: '20px', marginBottom: '40px', width: '100%', maxWidth: '800px' }}>
            <button 
              className="btn-primary" 
              onClick={handleDescargar} 
              disabled={descargando} 
              style={{ background: descargando ? '#A78BFA' : 'var(--brand-main)' }}
            >
              {descargando ? 'Generando PDF...' : '📥 Descargar Documento PDF'}
            </button>
            
            <button 
              className="btn-secondary" 
              style={{ marginTop: '15px' }} 
              onClick={() => navigate('/contacto')}
            >
              Continuar con el contacto de abogados
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}