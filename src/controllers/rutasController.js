const { getConnection } = require('../config/database');

// Obtener todas las rutas
const getAll = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_ruta, codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base FROM Rutas ORDER BY id_ruta'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Obtener una ruta por ID
const getById = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_ruta, codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base FROM Rutas WHERE id_ruta = :1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ruta no encontrada' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Crear nueva ruta
const create = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base } = req.body;
        
        await conn.execute(
            `INSERT INTO Rutas (codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base) 
             VALUES (:1, :2, :3, :4, :5, :6)`,
            [codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base]
        );
        await conn.commit();
        res.json({ success: true, message: 'Ruta creada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Actualizar ruta
const update = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base } = req.body;
        
        const result = await conn.execute(
            `UPDATE Rutas SET codigo_ruta = :1, nombre = :2, origen = :3, destino = :4, 
             distancia_km = :5, tarifa_base = :6 WHERE id_ruta = :7`,
            [codigo_ruta, nombre, origen, destino, distancia_km, tarifa_base, req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Ruta no encontrada' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Ruta actualizada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Eliminar ruta
const remove = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'DELETE FROM Rutas WHERE id_ruta = :1',
            [req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Ruta no encontrada' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Ruta eliminada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

module.exports = { getAll, getById, create, update, remove };
