const { getConnection } = require('../config/database');

const QUERY_PASAJES = `
    SELECT p.id_pasaje, r.nombre, u.numero_unidad, tp.nombre, p.numero_boleto,
           TO_CHAR(p.fecha_viaje,'YYYY-MM-DD'), TO_CHAR(p.hora_viaje,'HH24:MI'), p.valor_final,
           p.id_ruta, p.id_unidad, p.id_tipo_pasaje
    FROM Pasajes p 
    JOIN Rutas r ON p.id_ruta = r.id_ruta 
    JOIN Unidades u ON p.id_unidad = u.id_unidad
    JOIN Tipos_Pasaje tp ON p.id_tipo_pasaje = tp.id_tipo_pasaje`;

// Obtener todos los pasajes con filtros opcionales
const getAll = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { id_ruta, fecha_inicio, fecha_fin } = req.query;
        
        let query = QUERY_PASAJES + ' WHERE 1=1';
        let params = [];
        
        if (id_ruta) {
            query += ' AND p.id_ruta = :1';
            params.push(id_ruta);
        }
        if (fecha_inicio) {
            query += ` AND p.fecha_viaje >= TO_DATE(:${params.length + 1}, 'YYYY-MM-DD')`;
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            query += ` AND p.fecha_viaje <= TO_DATE(:${params.length + 1}, 'YYYY-MM-DD')`;
            params.push(fecha_fin);
        }
        
        const result = await conn.execute(query + ' ORDER BY p.id_pasaje DESC', params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Obtener un pasaje por ID
const getById = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            QUERY_PASAJES + ' WHERE p.id_pasaje = :1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Pasaje no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Calcular valor del pasaje
const calcularValor = async (conn, id_ruta, id_tipo_pasaje) => {
    const ruta = await conn.execute('SELECT tarifa_base FROM Rutas WHERE id_ruta = :id', [id_ruta]);
    const tipo = await conn.execute('SELECT porcentaje_descuento FROM Tipos_Pasaje WHERE id_tipo_pasaje = :id', [id_tipo_pasaje]);
    
    const tarifa = ruta.rows[0][0];
    const descuento = tipo.rows[0][0];
    const descuentoAplicado = tarifa * (descuento / 100);
    const valorFinal = tarifa - descuentoAplicado;
    
    return { tarifa, descuentoAplicado, valorFinal };
};

// Crear nuevo pasaje
const create = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { id_ruta, id_unidad, id_tipo_pasaje, fecha_viaje, hora_viaje } = req.body;
        
        const { tarifa, descuentoAplicado, valorFinal } = await calcularValor(conn, id_ruta, id_tipo_pasaje);
        const numeroBoleto = 'BOL-' + Date.now();
        
        await conn.execute(
            `INSERT INTO Pasajes (id_ruta, id_unidad, id_tipo_pasaje, numero_boleto, fecha_viaje, hora_viaje, tarifa_base, descuento_aplicado, valor_final)
             VALUES (:1, :2, :3, :4, TO_DATE(:5, 'YYYY-MM-DD'), TO_TIMESTAMP(:6, 'HH24:MI'), :7, :8, :9)`,
            [id_ruta, id_unidad, id_tipo_pasaje, numeroBoleto, fecha_viaje, hora_viaje, tarifa, descuentoAplicado, valorFinal]
        );
        await conn.commit();
        res.json({ success: true, message: 'Pasaje creado exitosamente', numero_boleto: numeroBoleto });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Actualizar pasaje
const update = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const { id_ruta, id_unidad, id_tipo_pasaje, fecha_viaje, hora_viaje } = req.body;
        
        const { tarifa, descuentoAplicado, valorFinal } = await calcularValor(conn, id_ruta, id_tipo_pasaje);
        
        const result = await conn.execute(
            `UPDATE Pasajes SET id_ruta = :1, id_unidad = :2, id_tipo_pasaje = :3, 
             fecha_viaje = TO_DATE(:4, 'YYYY-MM-DD'), hora_viaje = TO_TIMESTAMP(:5, 'HH24:MI'),
             tarifa_base = :6, descuento_aplicado = :7, valor_final = :8
             WHERE id_pasaje = :9`,
            [id_ruta, id_unidad, id_tipo_pasaje, fecha_viaje, hora_viaje, tarifa, descuentoAplicado, valorFinal, req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Pasaje no encontrado' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Pasaje actualizado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Eliminar pasaje
const remove = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            'DELETE FROM Pasajes WHERE id_pasaje = :1',
            [req.params.id]
        );
        
        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Pasaje no encontrado' });
        }
        
        await conn.commit();
        res.json({ success: true, message: 'Pasaje eliminado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

// Exportar a CSV
const exportCSV = async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(`
            SELECT p.numero_boleto, r.nombre AS ruta, u.numero_unidad AS unidad,
                   tp.nombre AS tipo_pasaje, TO_CHAR(p.fecha_viaje,'YYYY-MM-DD') AS fecha,
                   TO_CHAR(p.hora_viaje,'HH24:MI') AS hora, p.valor_final
            FROM Pasajes p
            JOIN Rutas r ON p.id_ruta = r.id_ruta
            JOIN Unidades u ON p.id_unidad = u.id_unidad
            JOIN Tipos_Pasaje tp ON p.id_tipo_pasaje = tp.id_tipo_pasaje
            ORDER BY p.fecha_viaje DESC, p.hora_viaje DESC
        `);
        
        let csv = 'N_BOLETO,RUTA,UNIDAD,TIPO,FECHA,HORA,VALOR\n';
        result.rows.forEach(row => {
            csv += `${row[0]},${row[1]},${row[2]},${row[3]},${row[4]},${row[5]},$${row[6]?.toFixed(2) || '0.00'}\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=pasajes_export.csv');
        res.send(csv);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
};

module.exports = { getAll, getById, create, update, remove, exportCSV };
