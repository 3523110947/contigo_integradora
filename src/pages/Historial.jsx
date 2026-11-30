import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import { obtenerIncidentesPorUsuario } from '../services/db'; // Usamos la nueva función
import { obtenerCasosAPI, actualizarEstadoCasoAPI, eliminarCasoAPI } from '../services/api';

export default function Historial() {
  const navigate = useNavigate();
  const [casos, setCasos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarCasos = async () => {
      try {
        // 1. Traemos SOLO los casos que pertenecen al usuario actual (o anónimos)
        const casosLocales = await obtenerIncidentesPorUsuario();
        
        // 2. Si el usuario tiene cuenta, intentamos traer los metadatos del servidor
        const usuarioLogueado = JSON.parse(localStorage.getItem('usuarioContigo'));
        let casosServidor = [];
        
        if (usuarioLogueado) {
          try {
            casosServidor = await obtenerCasosAPI();
          } catch (e) {
            console.log("No hay conexión al servidor, usando solo datos locales.");
          }
        }

        // 3. Mezclamos: Priorizamos los datos locales, y si el servidor tiene el estado, lo usamos
        const casosFinales = casosLocales.map((local) => {
          // Buscamos si el servidor tiene un estado para este caso (asumiendo que el ID coincide)
          const delServidor = casosServidor.find(s => s.id === local.id);
          return {
            ...local,
            estado: delServidor ? delServidor.estado : 'En proceso'
          };
        });

        // 4. Ordenamos por fecha (más reciente primero)
        casosFinales.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        setCasos(casosFinales);
      } catch (error) {
        console.error("Error al cargar casos:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarCasos();
  }, []);

  const handleCambiarEstado = async (id, nuevoEstado) => {
    // Actualizamos visualmente
    setCasos(casos.map(caso => caso.id === id ? { ...caso, estado: nuevoEstado } : caso));
    
    // Si hay servidor, actualizamos allá
    try {
      await actualizarEstadoCasoAPI(id, nuevoEstado);
    } catch (error) {
      console.log("Solo se actualizó localmente (sin conexión).");
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm("¿Estás segura de eliminar este caso? Esta acción no se puede deshacer.")) {
      try {
        // Eliminar del servidor (si se puede)
        try {
          await eliminarCasoAPI(id);
        } catch (e) {
          console.log("No se pudo eliminar del servidor, pero se eliminará localmente.");
        }
        
        // Eliminar de la base de datos local
        const { db } = await import('../services/db');
        await db.incidentes.delete(id);
        
        // Actualizar la interfaz
        setCasos(casos.filter(caso => caso.id !== id));
      } catch (error) {
        alert("Error al eliminar el caso.");
      }
    }
  };

  // Función para ver el PDF y opción de editar
  const handleVerPDF = (caso) => {
    navigate('/pdf-preview', { state: { datos: caso } });
  };

  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/perfil')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Volver al Perfil
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Mis Casos</h1>
            <p className="panic-subtext">Consulta el estado de tus denuncias y gestiona tus documentos.</p>
          </div>

          {cargando ? (
            <p>Cargando historial...</p>
          ) : casos.length === 0 ? (
            <p className="panic-subtext">Aún no has generado ningún documento de denuncia.</p>
          ) : (
            <div className="cases-list">
              {casos.map((caso) => (
                <div key={caso.id} className="case-card">
                  <div className="case-header">
                    <h3>Caso #{caso.id}</h3>
                    <span className={`case-status status-${(caso.estado || 'En proceso').replace(/\s+/g, '-').toLowerCase()}`}>
                      {caso.estado || 'En proceso'}
                    </span>
                  </div>
                  
                  <p><strong>Fecha de creación:</strong> {new Date(caso.fecha).toLocaleDateString()}</p>
                  <p><strong>Plataforma:</strong> {caso.plataforma || 'No especificada'}</p>
                  
                  <div className="case-actions">
                    <select 
                      className="input-field" 
                      style={{ padding: '8px', fontSize: '0.85rem', marginBottom: '10px' }}
                      value={caso.estado || 'En proceso'}
                      onChange={(e) => handleCambiarEstado(caso.id, e.target.value)}
                    >
                      <option value="En proceso">En proceso</option>
                      <option value="Denunciado">Denunciado</option>
                      <option value="Resuelto">Resuelto</option>
                      <option value="Cerrado">Cerrado</option>
                    </select>
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        className="btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                        onClick={() => handleVerPDF(caso)}
                      >
                        📄 Ver / Editar PDF
                      </button>

                      <button className="btn-delete" onClick={() => handleEliminar(caso.id)}>
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}