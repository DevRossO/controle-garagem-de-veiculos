const express = require('express');
const { listarVeiculos, salvarVeiculo } = require('../controllers/vehicleController');
const { obterPainel, listarRegistros, registrarEntrada, registrarSaida } = require('../controllers/recordController');

const router = express.Router();

router.get('/painel', obterPainel);
router.get('/veiculos', listarVeiculos);
router.post('/veiculos', salvarVeiculo);
router.get('/registros', listarRegistros);
router.post('/entradas', registrarEntrada);
router.post('/saidas', registrarSaida);
router.post('/saidas/:placa', registrarSaida);

module.exports = router;
