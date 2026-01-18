const express = require('express');
const router = express.Router();
const tiposController = require('../controllers/tiposController');

// GET    /api/tipos      - Obtener todos los tipos de pasaje
// GET    /api/tipos/:id  - Obtener tipo por ID
// POST   /api/tipos      - Crear nuevo tipo
// PUT    /api/tipos/:id  - Actualizar tipo
// DELETE /api/tipos/:id  - Eliminar tipo

router.get('/', tiposController.getAll);
router.get('/:id', tiposController.getById);
router.post('/', tiposController.create);
router.put('/:id', tiposController.update);
router.delete('/:id', tiposController.remove);

module.exports = router;
