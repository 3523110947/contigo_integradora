import Dexie from 'dexie';

// Inicializamos la base de datos local (Caché)
export const db = new Dexie('ContigoAppDB');

// Versión 5: Agregamos tablas para el progreso de la Academia y Monedas
db.version(5).stores({
    config: 'key', // Para guardar el saldo de monedas en modo anónimo
    incidentes: '++id, usuarioId, nombre, edad, correo, telefono, plataforma, alias, descripcion, fecha',
    progreso_lecciones: '++id, cursoId, moduloId, leccionId, fecha', // NUEVO
    progreso_examenes: '++id, tipoExamen, referenciaId, puntaje, fecha', // NUEVO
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

export const obtenerIncidenteVerificado = async (id) => {
    try {
        const incidente = await db.incidentes.get(Number(id));
        if (!incidente) return null;

        const sesion = JSON.parse(localStorage.getItem('usuarioContigo'));
        const usuarioActualId = sesion ? (sesion.usuario?.id || sesion.id) : 'anonimo';

        if (String(incidente.usuarioId) !== String(usuarioActualId)) {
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

// ==========================================
// 2. FUNCIONES DE MONEDAS (MODO ANÓNIMO)
// ==========================================
export const obtenerMonedasLocales = async () => {
    const config = await db.config.get('monedas');
    return config ? config.value : 0;
};

export const sumarMonedasLocales = async (cantidad) => {
    const actuales = await obtenerMonedasLocales();
    const nuevoTotal = actuales + cantidad;
    await db.config.put({ key: 'monedas', value: nuevoTotal });
    return nuevoTotal;
};

// ==========================================
// 3. FUNCIONES DE PROGRESO ACADEMIA (MODO ANÓNIMO)
// ==========================================
// Registrar lección leída (Suma 5 monedas)
export const marcarLeccionCompletadaLocal = async (cursoId, moduloId, leccionId) => {
    try {
        // Verificamos si ya la leyó
        const yaCompletada = await db.progreso_lecciones.where({ leccionId }).first();
        if (yaCompletada) return { exito: false, mensaje: 'Ya completada' };

        // Guardamos el progreso
        await db.progreso_lecciones.add({ cursoId, moduloId, leccionId, fecha: new Date().toISOString() });
        
        // Sumamos 5 monedas
        const nuevasMonedas = await sumarMonedasLocales(5);
        return { exito: true, monedas: nuevasMonedas };
    } catch (error) {
        console.error("Error al guardar lección local:", error);
        return { exito: false, mensaje: 'Error interno' };
    }
};

// Registrar examen aprobado (Suma 10, 15 o 50 monedas)
export const guardarExamenLocal = async (tipoExamen, referenciaId, puntaje) => {
    try {
        // Verificamos si ya lo aprobó
        const yaAprobado = await db.progreso_examenes.where({ referenciaId }).first();
        if (yaAprobado) return { exito: false, mensaje: 'Examen ya aprobado' };

        // Definimos las monedas a sumar
        let monedasASumar = 0;
        if (tipoExamen === 'modulo') monedasASumar = 10;
        if (tipoExamen === 'curso') monedasASumar = 15;
        if (tipoExamen === 'final') monedasASumar = 50;

        // Guardamos el examen
        await db.progreso_examenes.add({ tipoExamen, referenciaId, puntaje, fecha: new Date().toISOString() });
        
        // Sumamos las monedas
        const nuevasMonedas = await sumarMonedasLocales(monedasASumar);
        return { exito: true, monedas: nuevasMonedas };
    } catch (error) {
        console.error("Error al guardar examen local:", error);
        return { exito: false, mensaje: 'Error interno' };
    }
};

// Obtener todo el progreso local para pintar la Academia
export const obtenerProgresoLocal = async () => {
    const lecciones = await db.progreso_lecciones.toArray();
    const examenes = await db.progreso_examenes.toArray();
    const monedas = await obtenerMonedasLocales();

    return {
        monedas,
        leccionesCompletadas: lecciones.map(l => l.leccionId),
        examenesAprobados: examenes
    };
};

// ==========================================
// 4. FUNCIONES DE USUARIO (LOCAL)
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