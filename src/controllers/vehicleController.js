const prisma = require('../db/prisma');
const { normalizarPlaca } = require('../services/parkingService');

async function listarVeiculos(request, response) {
  const veiculos = await prisma.veiculo.findMany({ orderBy: { id: 'desc' } });
  response.json(veiculos);
}

async function salvarVeiculo(request, response) {
  const placa = normalizarPlaca(request.body.placa);
  const modelo = String(request.body.modelo || '').trim();
  const cor = String(request.body.cor || '').trim();

  if (!placa || !modelo || !cor) {
    return response.status(400).json({ message: 'Placa, modelo e cor são obrigatórios.' });
  }

  const veiculo = await prisma.veiculo.upsert({
    where: { placa },
    update: { modelo, cor },
    create: { placa, modelo, cor },
  });

  response.status(201).json(veiculo);
}

module.exports = {
  listarVeiculos,
  salvarVeiculo,
};
