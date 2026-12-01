import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import { cursosData } from '../services/cursosData';
import { obtenerProgresoAPI } from '../services/api';
import { obtenerProgresoLocal } from '../services/db';

export default function CursoDetalle() {
  const navigate = useNavigate();
  const { id } = useParams(); // Obtenemos el ID del curso de la URL
  
  const [progreso, setProgreso] = useState({
    leccionesCompletadas: [],
    examenesAprobados: []
  });
  const [cargando, setCargando] = useState(true);

  // Buscamos el curso en los datos
  const curso = cursosData.find(c => c.id === id);

  useEffect(() => {
    const cargarProgreso = async () => {
      try {
        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        
        if (sesion) {
          const data = await obtenerProgresoAPI();
          setProgreso(data);
        } else {
          const data = await obtenerProgresoLocal();
          setProgreso(data);
        }
      } catch (error) {
        console.error("Error al cargar progreso:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarProgreso();
  }, []);

  if (cargando) return <div className="app-wrapper"><p style={{margin: 'auto'}}>Cargando curso...</p></div>;
  if (!curso) return <div className="app-wrapper"><p style={{margin: 'auto'}}>Curso no encontrado.</p></div>;

  // Verifica si el usuario ya aprobó el examen de un módulo específico
  const haAprobadoExamenModulo = (moduloId) => {
    return progreso.examenesAprobados.some(ex => ex.referencia_id === moduloId || ex.referenciaId === moduloId);
  };

  // Verifica si todas las lecciones de un módulo están completas
  const moduloCompleto = (modulo) => {
    return modulo.lecciones.every(lec => progreso.leccionesCompletadas.includes(lec.id));
  };

  // Verifica si todos los módulos del curso están aprobados
  const cursoCompleto = curso.modulos.every(mod => haAprobadoExamenModulo(mod.id));

  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/academia')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Volver a Academia
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <span className="badge">{curso.nivel}</span>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{curso.titulo}</h1>
            <p className="panic-subtext">{curso.descripcion}</p>
          </div>

          <div className="steps-container">
            {curso.modulos.map((modulo, index) => {
              const completo = moduloCompleto(modulo);
              const aprobado = haAprobadoExamenModulo(modulo.id);

              return (
                <div key={modulo.id} className="course-card" style={{ cursor: 'default' }}>
                  <div className="course-header" style={{ marginBottom: '15px' }}>
                    <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Módulo {index + 1}: {modulo.titulo}</h3>
                    {aprobado ? (
                      <span className="case-status status-resuelto">Aprobado ✔️</span>
                    ) : (
                      <span className="case-status status-en-proceso">{modulo.lecciones.length} Lecciones</span>
                    )}
                  </div>

                  {/* Lista de Lecciones */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                    {modulo.lecciones.map((leccion) => {
                      const leida = progreso.leccionesCompletadas.includes(leccion.id);
                      return (
                        <div 
                          key={leccion.id}
                          onClick={() => navigate(`/academia/leccion/${curso.id}/${modulo.id}/${leccion.id}`)}
                          style={{ 
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '12px 15px', background: leida ? 'rgba(16, 185, 129, 0.05)' : '#F8F6FC',
                            borderRadius: '10px', cursor: 'pointer', border: leida ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid transparent'
                          }}
                        >
                          <span style={{ fontWeight: 600, color: leida ? '#047857' : 'var(--text-main)' }}>
                            {leccion.titulo}
                          </span>
                          <span>{leida ? '✔️' : '📖'}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Botón del Quiz del Módulo */}
                  <button 
                    className="btn-primary" 
                    disabled={!completo || aprobado}
                    onClick={() => navigate(`/academia/quiz/modulo/${modulo.id}`)}
                    style={{ 
                      background: (completo && !aprobado) ? 'var(--brand-main)' : '#CBD5E0',
                      cursor: (completo && !aprobado) ? 'pointer' : 'not-allowed'
                    }}
                  >
                    {aprobado ? 'Módulo Completado' : completo ? 'Hacer Quiz del Módulo (10 🪙)' : '🔒 Completa las lecciones para desbloquear'}
                  </button>
                </div>
              );
            })}

            {/* Botón del Examen Final del Curso */}
            <div className="form-section" style={{ textAlign: 'center', marginTop: '20px' }}>
              <h3 style={{ marginBottom: '10px', color: 'var(--brand-dark)' }}>Examen Final del Curso</h3>
              <p className="panic-subtext" style={{ marginBottom: '20px' }}>Demuestra lo que aprendiste y gana 15 monedas.</p>
              <button 
                className="btn-primary" 
                disabled={!cursoCompleto}
                onClick={() => navigate(`/academia/quiz/curso/${curso.id}`)}
                style={{ 
                  background: cursoCompleto ? 'var(--brand-main)' : '#CBD5E0',
                  cursor: cursoCompleto ? 'pointer' : 'not-allowed'
                }}
              >
                {cursoCompleto ? 'Iniciar Examen Final (15 🪙)' : '🔒 Aprueba todos los módulos para desbloquear'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}