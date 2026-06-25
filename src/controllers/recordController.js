const prisma = require('../db/prisma');
const { calcularValorEstacionamento, obterResumoEstacionamento, normalizarPlaca } = require('../services/parkingService');

async function listarRegistros(request, response) {
  const registros = await prisma.registro.findMany({ orderBy: { id: 'desc' } });
  response.json(registros);
}

async function obterPainel(request, response) {
  const [registrosAtivos, registrosRecentes] = await Promise.all([
    prisma.registro.findMany({ where: { ativo: true }, orderBy: { entrada: 'desc' } }),
    prisma.registro.findMany({ orderBy: { id: 'desc' }, take: 10 }),
  ]);

  const resumo = obterResumoEstacionamento(registrosAtivos.length);

  response.json({
    ...resumo,
    registrosAtivos,
    registrosRecentes,
  });
}

async function registrarEntrada(request, response) {
  const placa = normalizarPlaca(request.body.placa);
  const modelo = String(request.body.modelo || '').trim();
  const cor = String(request.body.cor || '').trim();

  if (!placa || !modelo || !cor) {
    return response.status(400).json({ message: 'Placa, modelo e cor são obrigatórios.' });
  }

  const registroAtivo = await prisma.registro.findFirst({
    where: { placa, ativo: true },
  });

  if (registroAtivo) {
    return response.status(409).json({ message: 'Este veículo já está com entrada ativa.' });
  }

  const quantidadeAtivos = await prisma.registro.count({ where: { ativo: true } });

  if (quantidadeAtivos >= 30) {
    return response.status(409).json({ message: 'Não há vagas disponíveis no momento.' });
  }

  const veiculo = await prisma.veiculo.upsert({
    where: { placa },
    update: { modelo, cor },
    create: { placa, modelo, cor },
  });

  const registro = await prisma.registro.create({
    data: {
      placa: veiculo.placa,
    },
  });

  response.status(201).json({
    message: 'Entrada registrada com sucesso.',
    registro,
    veiculo,
  });
}

async function registrarSaida(request, response) {
  const placa = normalizarPlaca(request.body.placa || request.params.placa);

  if (!placa) {
    return response.status(400).json({ message: 'A placa é obrigatória.' });
  }

  const registroAtivo = await prisma.registro.findFirst({
    where: { placa, ativo: true },
  });

  if (!registroAtivo) {
    return response.status(404).json({ message: 'Nenhuma entrada ativa encontrada para esta placa.' });
  }

  const dataSaida = new Date();
  const cobranca = calcularValorEstacionamento(registroAtivo.entrada, dataSaida);

  const registroAtualizado = await prisma.registro.update({
    where: { id: registroAtivo.id },
    data: {
      saida: dataSaida,
      valorPago: cobranca.total,
      ativo: false,
    },
  });

  response.json({
    message: 'Saída registrada com sucesso.',
    registro: registroAtualizado,
    cobranca,
  });
}

module.exports = {
  listarRegistros,
  obterPainel,
  registrarEntrada,
  registrarSaida,
};
