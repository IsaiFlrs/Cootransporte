const express = require('express');
const router = express.Router();
const rutasController = require('../controllers/rutasController');

// GET    /api/rutas      - Obtener todas las rutas
// GET    /api/rutas/:id  - Obtener ruta por ID
// POST   /api/rutas      - Crear nueva ruta
// PUT    /api/rutas/:id  - Actualizar ruta
// DELETE /api/rutas/:id  - Eliminar ruta

router.get('/', rutasController.getAll);
router.get('/:id', rutasController.getById);
router.post('/', rutasController.create);
router.put('/:id', rutasController.update);
router.delete('/:id', rutasController.remove);

module.exports = router;
