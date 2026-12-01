import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import HomeButton from '../components/HomeButton';
import { cursosData } from '../services/cursosData';
import { guardarLeccionAPI, obtenerProgresoAPI } from '../services/api';
import { marcarLeccionCompletadaLocal, verificarLeccion } from '../services/db';
import Toast from '../components/Toast';

export default function Leccion() {
  const navigate = useNavigate();
  const { cursoId, moduloId, leccionId } = useParams(); // Obtenemos los IDs de la URL
  
  const [leccion, setLeccion] = useState(null);
  const [leida, setLeida] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // 1. Buscar la lección en los datos
  useEffect(() => {
    const curso = cursosData.find(c => c.id === cursoId);
    const modulo = curso?.modulos.find(m => m.id === moduloId);
    const lec = modulo?.lecciones.find(l => l.id === leccionId);
    
    if (lec) setLeccion(lec);
    setCargando(false);
  }, [cursoId, moduloId, leccionId]);

  // 2. Verificar si ya estaba leída previamente
  useEffect(() => {
    const checkEstado = async () => {
      const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
      
      if (sesion) {
        // Si está logueado, verificamos en la API
        try {
          const data = await obtenerProgresoAPI();
          setLeida(data.leccionesCompletadas.includes(leccionId));
        } catch (error) {
          console.error("Error al verificar:", error);
        }
      } else {
        // Si es anónimo, verificamos en Dexie
        const yaLeida = await verificarLeccion(leccionId);
        setLeida(yaLeida);
      }
    };
    checkEstado();
  }, [leccionId]);

  // 3. Función para completar la lección y ganar monedas
  const handleCompletar = async () => {
    if (leida) {
      // Si ya estaba leída, solo regresamos
      navigate(`/academia/curso/${cursoId}`);
      return;
    }

    setGuardando(true);
    const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));

    try {
      if (sesion) {
        // Logueado: Guardar en API
        const res = await guardarLeccionAPI(cursoId, moduloId, leccionId);
        if (res) {
          setToast({ mensaje: '¡Lección completada! Has ganado 5 monedas.', tipo: 'success' });
        }
      } else {
        // Anónimo: Guardar en Dexie
        const res = await marcarLeccionCompletadaLocal(cursoId, moduloId, leccionId);
        if (res.exito) {
          setToast({ mensaje: '¡Lección completada! Has ganado 5 monedas.', tipo: 'success' });
        }
      }
      
      setLeida(true);
      
      // Esperamos un momento para que se vea el Toast y regresamos al curso
      setTimeout(() => {
        navigate(`/academia/curso/${cursoId}`);
      }, 2000);

    } catch (error) {
      console.error("Error al guardar:", error);
      setToast({ mensaje: 'Error al guardar el progreso.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <div className="app-wrapper"><p style={{margin: 'auto'}}>Cargando...</p></div>;
  if (!leccion) return <div className="app-wrapper"><p style={{margin: 'auto'}}>Lección no encontrada.</p></div>;

  return (
    <div className="app-wrapper">
      {toast && <Toast mensaje={toast.mensaje} tipo={toast.tipo} onClose={() => setToast(null)} />}
      
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container">
        
        <header className="inner-header">
          <button className="btn-back" onClick={() => navigate(`/academia/curso/${cursoId}`)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width: '18px'}}>
              <path d="M19 12H5M12 19l-7-7 7-7"></path>
            </svg>
            Volver al curso
          </button>
          <HomeButton />
        </header>

        <main className="guide-content">
          
          <div className="card form-section" style={{ width: '100%', maxWidth: '800px', textAlign: 'left', padding: '40px' }}>
            
            <span className="badge" style={{ marginBottom: '15px' }}>Lectura</span>
            <h1 className="hero-title" style={{ fontSize: '1.8rem', marginBottom: '25px', color: 'var(--brand-dark)', textAlign: 'left' }}>
              {leccion.titulo}
            </h1>
            
            {/* Contenido de la lección */}
            <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-main)', marginBottom: '30px', textAlign: 'justify' }}>
              {leccion.contenido}
            </p>

            {/* Botón de completar */}
            <div style={{ marginTop: '40px' }}>
              <button 
                className="btn-primary" 
                onClick={handleCompletar}
                disabled={guardando}
                style={{ 
                  background: leida ? '#10B981' : 'var(--brand-main)',
                  cursor: guardando ? 'wait' : 'pointer'
                }}
              >
                {guardando 
                  ? 'Guardando...' 
                  : leida 
                    ? '✔️ Lección ya completada (Volver)' 
                    : 'Completar Lección y Ganar 5 🪙'}
              </button>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}