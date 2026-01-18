const { getConnection } = require('../config/database');

// Obtener todas las unidades
const getAll = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_unidad, numero_unidad, placa, marca, modelo, anio_fabricacion, capacidad_pasajeros FROM Unidades ORDER BY id_unidad'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Obtener una unidad por ID
const getById = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'SELECT id_unidad, numero_unidad, placa, marca, modelo, anio_fabricacion, capacidad_pasajeros FROM Unidades WHERE id_unidad = :1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Unidad no encontrada' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Crear nueva unidad
const create = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { numero_unidad, placa, marca, modelo, anio, capacidad } = req.body;
        
        await conn.execute(
            `INSERT INTO Unidades (numero_unidad, placa, marca, modelo, anio_fabricacion, capacidad_pasajeros) 
             VALUES (:1, :2, :3, :4, :5, :6)`,
            [numero_unidad, placa, marca, modelo, anio, capacidad]
        );
        await conn.commit();
        res.json({ success: true, message: 'Unidad creada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Actualizar unidad
const update = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { numero_unidad, placa, marca, modelo, anio, capacidad } = req.body;
        
        const result = await conn.execute(
            `UPDATE Unidades SET numero_unidad = :1, placa = :2, marca = :3, modelo = :4, 
             anio_fabricacion = :5, capacidad_pasajeros = :6 WHERE id_unidad = :7`,
            [numero_unidad, placa, marca, modelo, anio, capacidad, req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Unidad no encontrada' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Unidad actualizada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Eliminar unidad
const remove = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'DELETE FROM Unidades WHERE id_unidad = :1',
            [req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Unidad no encontrada' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Unidad eliminada exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

module.exports = { getAll, getById, create, update, remove };
