import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './db.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ==========================================
// MIDDLEWARES
// ==========================================
const verificarToken = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Acceso denegado. Falta el token.' });

    try {
        const verificado = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = verificado;
        next();
    } catch (error) {
        res.status(400).json({ error: 'Token inválido o expirado.' });
    }
};

const verificarAdmin = (req, res, next) => {
    verificarToken(req, res, () => {
        if (!req.usuario.es_admin) {
            return res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador.' });
        }
        next();
    });
};

// ==========================================
// AUTENTICACIÓN (USUARIAS)
// ==========================================
app.post('/api/register', async (req, res) => {
    const { nombreCompleto, nombreUsuario, correo, password } = req.body;
    if (!nombreCompleto || !nombreUsuario || !correo || !password) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }
    try {
        const usuarioExiste = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (usuarioExiste.rows.length > 0) {
            return res.status(400).json({ error: 'Este correo ya está registrado.' });
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const nuevoUsuario = await pool.query(
            'INSERT INTO usuarios (nombre_completo, nombre_usuario, correo, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, correo, nombre_usuario, monedas',
            [nombreCompleto, nombreUsuario, correo, passwordHash]
        );
        res.status(201).json({ mensaje: 'Usuario creado con éxito', usuario: nuevoUsuario.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno al registrar.' });
    }
});

app.post('/api/login', async (req, res) => {
    const { correo, password } = req.body;
    try {
        const usuario = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (usuario.rows.length === 0) return res.status(401).json({ error: 'Credenciales incorrectas.' });
        
        const passwordValido = await bcrypt.compare(password, usuario.rows[0].password_hash);
        if (!passwordValido) return res.status(401).json({ error: 'Credenciales incorrectas.' });

        const token = jwt.sign(
            { 
                id: usuario.rows[0].id, 
                correo: usuario.rows[0].correo,
                es_admin: usuario.rows[0].es_admin 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );
        
        res.json({
            token,
            usuario: { 
                id: usuario.rows[0].id, 
                nombre: usuario.rows[0].nombre_completo, 
                usuario: usuario.rows[0].nombre_usuario, 
                correo: usuario.rows[0].correo,
                es_admin: usuario.rows[0].es_admin,
                monedas: usuario.rows[0].monedas // <-- AGREGADO
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno al iniciar sesión.' });
    }
});

// ==========================================
// CASOS (METADATOS) - USUARIAS
// ==========================================
app.post('/api/casos', verificarToken, async (req, res) => {
    const { estado } = req.body;
    try {
        const nuevoCaso = await pool.query(
            'INSERT INTO casos_metadatos (id_usuario, estado) VALUES ($1, $2) RETURNING id, fecha_creacion, estado',
            [req.usuario.id, estado || 'En proceso']
        );
        res.status(201).json({ mensaje: 'Caso registrado', caso: nuevoCaso.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al registrar el caso.' });
    }
});

app.get('/api/casos', verificarToken, async (req, res) => {
    try {
        const casos = await pool.query(
            'SELECT id, fecha_creacion, estado, ultima_actualizacion FROM casos_metadatos WHERE id_usuario = $1 ORDER BY fecha_creacion DESC', 
            [req.usuario.id]
        );
        res.json(casos.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener los casos.' });
    }
});

app.put('/api/casos/:id', verificarToken, async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;
    try {
        const resultado = await pool.query(
            'UPDATE casos_metadatos SET estado = $1, ultima_actualizacion = CURRENT_TIMESTAMP WHERE id = $2 AND id_usuario = $3 RETURNING *',
            [estado, id, req.usuario.id]
        );
        if (resultado.rows.length === 0) return res.status(404).json({ error: 'Caso no encontrado.' });
        res.json({ mensaje: 'Estado actualizado', caso: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar el caso.' });
    }
});

app.delete('/api/casos/:id', verificarToken, async (req, res) => {
    const { id } = req.params;
    try {
        const resultado = await pool.query('DELETE FROM casos_metadatos WHERE id = $1 AND id_usuario = $2 RETURNING *', [id, req.usuario.id]);
        if (resultado.rows.length === 0) return res.status(404).json({ error: 'Caso no encontrado.' });
        res.json({ mensaje: 'Caso eliminado correctamente.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar el caso.' });
    }
});

// ==========================================
// ACADEMIA (PROGRESO Y MONEDAS)
// ==========================================
// 1. Obtener el progreso y las monedas del usuario logueado
app.get('/api/academia/progreso', verificarToken, async (req, res) => {
    try {
        const usuarioId = req.usuario.id;
        
        const userResult = await pool.query('SELECT monedas FROM usuarios WHERE id = $1', [usuarioId]);
        const leccionesResult = await pool.query('SELECT leccion_id FROM progreso_academia WHERE id_usuario = $1', [usuarioId]);
        const examenesResult = await pool.query('SELECT referencia_id, puntaje_obtenido FROM evaluaciones_academia WHERE id_usuario = $1', [usuarioId]);

        res.json({
            monedas: userResult.rows[0].monedas,
            leccionesCompletadas: leccionesResult.rows.map(r => r.leccion_id),
            examenesAprobados: examenesResult.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener el progreso' });
    }
});

// 2. Registrar una lección leída (Suma 5 monedas)
app.post('/api/academia/leccion', verificarToken, async (req, res) => {
    const { cursoId, moduloId, leccionId } = req.body;
    const usuarioId = req.usuario.id;
    
    try {
        const existe = await pool.query('SELECT * FROM progreso_academia WHERE id_usuario = $1 AND leccion_id = $2', [usuarioId, leccionId]);
        if (existe.rows.length > 0) return res.status(400).json({ error: 'Lección ya completada' });

        await pool.query(
            'INSERT INTO progreso_academia (id_usuario, curso_id, modulo_id, leccion_id) VALUES ($1, $2, $3, $4)',
            [usuarioId, cursoId, moduloId, leccionId]
        );

        const result = await pool.query('UPDATE usuarios SET monedas = monedas + 5 WHERE id = $1 RETURNING monedas', [usuarioId]);
        
        res.json({ mensaje: 'Lección completada', monedasNuevas: result.rows[0].monedas });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al guardar la lección' });
    }
});

// 3. Registrar un examen aprobado (Suma monedas según el tipo)
app.post('/api/academia/examen', verificarToken, async (req, res) => {
    const { tipoExamen, referenciaId, puntaje, puntajeMaximo } = req.body; // tipoExamen: 'modulo', 'curso', 'final'
    const usuarioId = req.usuario.id;
    
    // Reglas de monedas
    let monedasASumar = 0;
    if (tipoExamen === 'modulo') monedasASumar = 10;
    if (tipoExamen === 'curso') monedasASumar = 15;
    if (tipoExamen === 'final') monedasASumar = 50;

    try {
        // Verificamos si ya lo había aprobado para evitar duplicados
        const existe = await pool.query('SELECT * FROM evaluaciones_academia WHERE id_usuario = $1 AND referencia_id = $2', [usuarioId, referenciaId]);
        if (existe.rows.length > 0) return res.status(400).json({ error: 'Examen ya aprobado anteriormente' });

        await pool.query(
            'INSERT INTO evaluaciones_academia (id_usuario, tipo_examen, referencia_id, puntaje_obtenido, puntaje_maximo) VALUES ($1, $2, $3, $4, $5)',
            [usuarioId, tipoExamen, referenciaId, puntaje, puntajeMaximo]
        );

        const result = await pool.query('UPDATE usuarios SET monedas = monedas + $1 WHERE id = $2 RETURNING monedas', [monedasASumar, usuarioId]);
        
        res.json({ mensaje: 'Examen aprobado', monedasNuevas: result.rows[0].monedas });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al guardar el examen' });
    }
});

// ==========================================
// RUTAS DE ADMINISTRADOR
// ==========================================
app.get('/api/admin/profesionales', verificarAdmin, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM profesionales ORDER BY id DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener profesionales.' });
    }
});

app.post('/api/admin/profesionales', verificarAdmin, async (req, res) => {
    const { nombre, grado, especialidad, horario, correo, whatsapp } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio.' });
    
    try {
        const result = await pool.query(
            'INSERT INTO profesionales (nombre, grado, especialidad, horario, correo, whatsapp) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [nombre, grado, especialidad, horario, correo, whatsapp]
        );
        res.status(201).json({ mensaje: 'Profesional creado', profesional: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Error al crear profesional.' });
    }
});

app.put('/api/admin/profesionales/:id', verificarAdmin, async (req, res) => {
    const { id } = req.params;
    const { nombre, grado, especialidad, horario, correo, whatsapp, activo } = req.body;
    try {
        const result = await pool.query(
            'UPDATE profesionales SET nombre = $1, grado = $2, especialidad = $3, horario = $4, correo = $5, whatsapp = $6, activo = $7 WHERE id = $8 RETURNING *',
            [nombre, grado, especialidad, horario, correo, whatsapp, activo, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Profesional no encontrado.' });
        res.json({ mensaje: 'Profesional actualizado', profesional: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar profesional.' });
    }
});

app.delete('/api/admin/profesionales/:id', verificarAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM profesionales WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Profesional no encontrado.' });
        res.json({ mensaje: 'Profesional eliminado correctamente.' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar profesional.' });
    }
});

app.get('/api/admin/casos', verificarAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, fecha_creacion, estado, ultima_actualizacion FROM casos_metadatos ORDER BY fecha_creacion DESC'
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener casos.' });
    }
});

app.put('/api/admin/casos/:id/cerrar', verificarAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            "UPDATE casos_metadatos SET estado = 'Cerrado por inactividad', ultima_actualizacion = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id, estado",
            [id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Caso no encontrado.' });
        res.json({ mensaje: 'Caso cerrado por inactividad', caso: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Error al cerrar el caso.' });
    }
});

// INICIAR EL SERVIDOR
app.listen(PORT, () => {
    console.log(`🚀 Servidor de Contigo corriendo en http://localhost:${PORT}`);
});