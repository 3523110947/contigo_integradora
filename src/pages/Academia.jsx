import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import { cursosData } from '../services/cursosData';
import { obtenerProgresoAPI } from '../services/api';
import { obtenerProgresoLocal } from '../services/db';

export default function Academia() {
  const navigate = useNavigate();
  const [progreso, setProgreso] = useState({
    monedas: 0,
    leccionesCompletadas: [],
    examenesAprobados: []
  });
  const [cargando, setCargando] = useState(true);

  // 1. Cargar el progreso al entrar a la pantalla
  useEffect(() => {
    const cargarProgreso = async () => {
      try {
        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        
        if (sesion) {
          // Si hay cuenta, pedimos al servidor
          const data = await obtenerProgresoAPI();
          setProgreso(data);
        } else {
          // Si es anónimo, pedimos a Dexie
          const data = await obtenerProgresoLocal();
          setProgreso(data);
        }
      } catch (error) {
        console.error("Error al cargar progreso:", error);
        // Fallback: Intentar cargar local si falla el servidor
        const data = await obtenerProgresoLocal();
        setProgreso(data);
      } finally {
        setCargando(false);
      }
    };

    cargarProgreso();
  }, []);

  // 2. Función auxiliar para calcular el % de avance de un curso
  const calcularProgresoCurso = (curso) => {
    // Contamos cuántas lecciones tiene el curso en total
    let totalLecciones = 0;
    curso.modulos.forEach(mod => {
      totalLecciones += mod.lecciones.length;
    });

    if (totalLecciones === 0) return 0;

    // Contamos cuántas de esas lecciones están en el array de completadas
    let completadas = 0;
    curso.modulos.forEach(mod => {
      mod.lecciones.forEach(lec => {
        if (progreso.leccionesCompletadas.includes(lec.id)) {
          completadas++;
        }
      });
    });

    return Math.round((completadas / totalLecciones) * 100);
  };

  // 3. Lógica para bloquear/desbloquear cursos
  const estaCursoDesbloqueado = (indexCurso) => {
    if (indexCurso === 0) return true; // El Curso 1 siempre está abierto
    
    // Para abrir el Curso 2, el Curso 1 debe estar al 100%
    const cursoAnterior = cursosData[indexCurso - 1];
    return calcularProgresoCurso(cursoAnterior) === 100;
  };

  if (cargando) return <div className="app-wrapper"><p style={{margin: 'auto'}}>Cargando Academia...</p></div>;

  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate('/')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Inicio
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          <div className="text-center" style={{ marginBottom: '30px' }}>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Tu Camino de Aprendizaje</h1>
            <p className="panic-subtext">Completa los cursos para desbloquear recompensas y protegerte mejor.</p>
          </div>

          <div className="courses-container">
            {cursosData.map((curso, index) => {
              const avance = calcularProgresoCurso(curso);
              const desbloqueado = estaCursoDesbloqueado(index);

              return (
                <div 
                  key={curso.id} 
                  className={`course-card ${!desbloqueado ? 'locked-course' : ''}`}
                  onClick={() => desbloqueado && navigate(`/academia/curso/${curso.id}`)}
                  style={{ opacity: desbloqueado ? 1 : 0.6, cursor: desbloqueado ? 'pointer' : 'not-allowed' }}
                >
                  <div className="course-header">
                    <span className="course-level">{curso.nivel}</span>
                    <span className="course-progress">
                      {desbloqueado ? `Progreso: ${avance}%` : '🔒 Bloqueado'}
                    </span>
                  </div>
                  <h3>{curso.titulo}</h3>
                  <p>{curso.descripcion}</p>
                  <div className="progress-track">
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${avance}%`,
                        background: desbloqueado ? 'var(--brand-main)' : '#CBD5E0' 
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}