const { getConnection } = require('../config/database');

// Obtener todos los tipos de pasaje
const getAll = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_tipo_pasaje, nombre, descripcion, porcentaje_descuento FROM Tipos_Pasaje ORDER BY id_tipo_pasaje'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Obtener un tipo de pasaje por ID
const getById = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_tipo_pasaje, nombre, descripcion, porcentaje_descuento FROM Tipos_Pasaje WHERE id_tipo_pasaje = :1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tipo de pasaje no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Crear nuevo tipo de pasaje
const create = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { nombre, descripcion, descuento } = req.body;
        
        await conn.execute(
            `INSERT INTO Tipos_Pasaje (nombre, descripcion, porcentaje_descuento) VALUES (:1, :2, :3)`,
            [nombre, descripcion, descuento]
        );
        await conn.commit();
        res.json({ success: true, message: 'Tipo de pasaje creado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Actualizar tipo de pasaje
const update = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { nombre, descripcion, descuento } = req.body;
        
        const result = await conn.execute(
            `UPDATE Tipos_Pasaje SET nombre = :1, descripcion = :2, porcentaje_descuento = :3 
             WHERE id_tipo_pasaje = :4`,
            [nombre, descripcion, descuento, req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Tipo de pasaje no encontrado' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Tipo de pasaje actualizado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Eliminar tipo de pasaje
const remove = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'DELETE FROM Tipos_Pasaje WHERE id_tipo_pasaje = :1',
            [req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Tipo de pasaje no encontrado' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Tipo de pasaje eliminado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

module.exports = { getAll, getById, create, update, remove };
