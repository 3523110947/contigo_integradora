import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';

import Home from './pages/Home';
import GuiaGeneral from './pages/GuiaGeneral';
import GuiaLlenado from './pages/GuiaLlenado';
import Formulario from './pages/Formulario';
import PDFPreview from './pages/PDFPreview';
import Contacto from './pages/Contacto';
import Academia from './pages/Academia';
import CursoDetalle from './pages/CursoDetalle'; // Aún por crear
import Leccion from './pages/Leccion'; // Aún por crear
import Quiz from './pages/Quiz'; // Aún por crear

import Login from './pages/Login';
import Registro from './pages/Registro';
import Perfil from './pages/Perfil';
import Historial from './pages/Historial';

const EnConstruccion = ({ nombre }) => {
  const navigate = useNavigate();
  return (
    <div className="app-wrapper">
      <div className="aura-bg"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <h1 className="hero-title" style={{ fontSize: '2rem', marginBottom: '20px' }}>🚧 {nombre}</h1>
        <p className="panic-subtext">Esta pantalla estará lista muy pronto.</p>
        <button className="btn-primary" style={{ marginTop: '30px', maxWidth: '300px' }} onClick={() => navigate(-1)}>Volver atrás</button>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/guia-general" element={<GuiaGeneral />} />
        <Route path="/guia-llenado" element={<GuiaLlenado />} />
        <Route path="/formulario" element={<Formulario />} />
        <Route path="/pdf-preview" element={<PDFPreview />} />
        <Route path="/contacto" element={<Contacto />} />

        {/* RUTAS DE LA ACADEMIA */}
        <Route path="/academia" element={<Academia />} />
        <Route path="/academia/curso/:id" element={<CursoDetalle />} />
        <Route path="/academia/leccion/:cursoId/:moduloId/:leccionId" element={<Leccion />} />
        <Route path="/academia/quiz/:tipoExamen/:referenciaId" element={<Quiz />} />

        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/historial" element={<Historial />} />

        <Route path="/brote" element={<EnConstruccion nombre="Brote (Mascota)" />} />
        <Route path="/ajustes" element={<EnConstruccion nombre="Ajustes" />} />

        <Route path="*" element={<EnConstruccion nombre="Página no encontrada" />} />
      </Routes>
    </Router>
  );
}

export default App;