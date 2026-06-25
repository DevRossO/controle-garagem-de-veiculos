const PARKING_CONFIG = require('../config/parking');

function normalizarPlaca(placa) {
  return String(placa || '').trim().toUpperCase();
}

function calcularValorEstacionamento(dataEntrada, dataSaida) {
  const entrada = new Date(dataEntrada);
  const saida = new Date(dataSaida);
  const minutosDecorridos = Math.max(0, Math.ceil((saida.getTime() - entrada.getTime()) / 60000));
  const janelaCobranca = PARKING_CONFIG.minutosPorFracao + PARKING_CONFIG.toleranciaMinutos;
  const fracoes = Math.max(1, Math.ceil(minutosDecorridos / janelaCobranca));

  return {
    minutosDecorridos,
    janelaCobranca,
    fracoes,
    total: fracoes * PARKING_CONFIG.valorPorFracao,
  };
}

function obterResumoEstacionamento(quantidadeRegistrosAtivos) {
  const ocupadas = Math.min(PARKING_CONFIG.totalVagas, quantidadeRegistrosAtivos);
  const disponiveis = Math.max(0, PARKING_CONFIG.totalVagas - ocupadas);

  return {
    capacidade: PARKING_CONFIG.totalVagas,
    ocupadas,
    disponiveis,
  };
}

module.exports = {
  normalizarPlaca,
  calcularValorEstacionamento,
  obterResumoEstacionamento,
};
