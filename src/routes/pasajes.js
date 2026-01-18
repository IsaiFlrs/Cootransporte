const express = require('express');
const router = express.Router();
const pasajesController = require('../controllers/pasajesController');

// GET    /api/pasajes           - Obtener todos los pasajes (con filtros opcionales)
// GET    /api/pasajes/:id       - Obtener pasaje por ID
// POST   /api/pasajes           - Crear nuevo pasaje
// PUT    /api/pasajes/:id       - Actualizar pasaje
// DELETE /api/pasajes/:id       - Eliminar pasaje
// GET    /api/pasajes/exportar/csv - Exportar pasajes a CSV

router.get('/exportar/csv', pasajesController.exportCSV);
router.get('/', pasajesController.getAll);
router.get('/:id', pasajesController.getById);
router.post('/', pasajesController.create);
router.put('/:id', pasajesController.update);
router.delete('/:id', pasajesController.remove);

module.exports = router;
