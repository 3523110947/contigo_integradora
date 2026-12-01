import Dexie from 'dexie';

// Inicializamos la base de datos local (Caché)
export const db = new Dexie('ContigoAppDB');

// Versión 4: Agregamos el campo 'usuarioId' a la tabla de incidentes
db.version(4).stores({
    config: 'key', 
    incidentes: '++id, usuarioId, nombre, edad, correo, telefono, plataforma, alias, descripcion, fecha',
    progreso: '++id, cursoId, moduloId, leccionId, completado',
    usuarios: '++id, correo, nombreUsuario, nombreCompleto, password'
});

// ==========================================
// 1. FUNCIONES DEL EXPEDIENTE
// ==========================================
export const guardarIncidente = async (datos) => {
    try {
        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        const usuarioId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';

        const datosConFecha = {
            ...datos,
            usuarioId: usuarioId,
            fecha: datos.fecha || new Date().toISOString()
        };
        
        const id = await db.incidentes.add(datosConFecha);
        return id;
    } catch (error) {
        console.error("Error al guardar en la base de datos:", error);
        throw error;
    }
};

// NUEVA FUNCIÓN: Obtiene un incidente validando que pertenezca al usuario actual
export const obtenerIncidenteVerificado = async (id) => {
    try {
        // 1. Buscamos el incidente por ID
        const incidente = await db.incidentes.get(Number(id));
        
        if (!incidente) return null;

        // 2. Obtenemos el ID del usuario actual
        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        const usuarioActualId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';

        // 3. VALIDACIÓN DE SEGURIDAD: Si el dueño no coincide, no lo devolvemos
        if (String(incidente.usuarioId) !== String(usuarioActualId)) {
            console.warn("Intento de acceso a un expediente ajeno bloqueado.");
            return null;
        }

        return incidente;
    } catch (error) {
        console.error("Error al obtener el incidente:", error);
        return null;
    }
};

export const obtenerIncidentesPorUsuario = async () => {
    const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
    const usuarioId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';
    
    return await db.incidentes.where({ usuarioId }).toArray();
};

export const eliminarIncidentesUsuario = async () => {
    const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
    const usuarioId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';
    return await db.incidentes.where({ usuarioId }).delete();
};

// ==========================================
// 2. FUNCIONES DE USUARIO
// ==========================================
export const registrarUsuario = async (usuario) => {
    try {
        const existe = await db.usuarios.where({ correo: usuario.correo }).first();
        if (existe) throw new Error("Este correo ya está registrado.");
        const id = await db.usuarios.add(usuario);
        return id;
    } catch (error) {
        throw error;
    }
};

export const iniciarSesion = async (correo, password) => {
    try {
        const usuario = await db.usuarios.where({ correo }).first();
        if (!usuario) throw new Error("Correo o contraseña incorrectos.");
        if (usuario.password !== password) throw new Error("Correo o contraseña incorrectos.");
        return usuario;
    } catch (error) {
        throw error;
    }
};

// ==========================================
// 3. FUNCIONES DE MONEDAS Y PROGRESO
// ==========================================
export const obtenerMonedas = async () => {
    const config = await db.config.get('monedas');
    return config ? config.value : 0;
};

export const sumarMonedas = async (cantidad) => {
    const actuales = await obtenerMonedas();
    const nuevoTotal = actuales + cantidad;
    await db.config.put({ key: 'monedas', value: nuevoTotal });
    return nuevoTotal;
};

export const marcarLeccionCompletada = async (cursoId, moduloId, leccionId) => {
    try {
        const yaCompletada = await db.progreso.where({ leccionId }).first();
        if (!yaCompletada) {
            await db.progreso.add({ cursoId, moduloId, leccionId, completado: true });
            await sumarMonedas(5);
            return true; 
        }
        return false; 
    } catch (error) {
        console.error("Error al guardar el progreso:", error);
        return false;
    }
};

export const verificarLeccion = async (leccionId) => {
    const leccion = await db.progreso.where({ leccionId }).first();
    return !!leccion; 
};