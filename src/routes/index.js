const express = require('express');
const router = express.Router();

const rutasRoutes = require('./rutas');
const unidadesRoutes = require('./unidades');
const tiposRoutes = require('./tipos');
const pasajesRoutes = require('./pasajes');

// Registrar todas las rutas
router.use('/rutas', rutasRoutes);
router.use('/unidades', unidadesRoutes);
router.use('/tipos', tiposRoutes);
router.use('/pasajes', pasajesRoutes);

module.exports = router;
