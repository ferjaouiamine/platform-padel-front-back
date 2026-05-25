const express = require('express');
const router = express.Router();
const ctrl = require('../Controllers/StatistiqueController');
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.post);
router.put('/:id', ctrl.put);
router.delete('/:id', ctrl.delete);
module.exports = router;