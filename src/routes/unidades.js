const express = require('express');
const router = express.Router();
const unidadesController = require('../controllers/unidadesController');

// GET    /api/unidades      - Obtener todas las unidades
// GET    /api/unidades/:id  - Obtener unidad por ID
// POST   /api/unidades      - Crear nueva unidad
// PUT    /api/unidades/:id  - Actualizar unidad
// DELETE /api/unidades/:id  - Eliminar unidad

router.get('/', unidadesController.getAll);
router.get('/:id', unidadesController.getById);
router.post('/', unidadesController.create);
router.put('/:id', unidadesController.update);
router.delete('/:id', unidadesController.remove);

module.exports = router;
