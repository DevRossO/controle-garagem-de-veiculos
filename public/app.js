const formularioEntrada = document.getElementById('formularioEntrada');
const formularioSaida = document.getElementById('formularioSaida');
const tabelaVeiculos = document.getElementById('tabelaVeiculos');
const tabelaRegistros = document.getElementById('tabelaRegistros');
const veiculosAtivos = document.getElementById('veiculosAtivos');
const mensagemStatus = document.getElementById('mensagemStatus');
const contadorVeiculos = document.getElementById('contadorVeiculos');
const contadorRegistros = document.getElementById('contadorRegistros');
const valorCapacidade = document.getElementById('valorCapacidade');
const valorOcupadas = document.getElementById('valorOcupadas');
const valorDisponiveis = document.getElementById('valorDisponiveis');
const previsaoCobranca = document.getElementById('previsaoCobranca');

function formatarDataHora(valor) {
  if (!valor) {
    return 'Em aberto';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(valor));
}

function formatarMoeda(valor) {
  if (valor === null || valor === undefined) {
    return '-';
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(valor);
}

function definirStatus(mensagem, tipo = 'info') {
  const cores = {
    info: 'border-slate-800 bg-slate-950/70 text-slate-300',
    success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    error: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
  };

  mensagemStatus.className = `rounded-2xl border p-4 text-sm ${cores[tipo]}`;
  mensagemStatus.textContent = mensagem;
}

function renderizarVeiculos(veiculos = []) {
  contadorVeiculos.textContent = `${veiculos.length} veículo${veiculos.length === 1 ? '' : 's'}`;

  if (!veiculos.length) {
    tabelaVeiculos.innerHTML = '<tr><td colspan="3" class="px-4 py-5 text-slate-400">Nenhum veículo cadastrado.</td></tr>';
    return;
  }

  tabelaVeiculos.innerHTML = veiculos
    .map(
      (veiculo) => `
        <tr>
          <td class="px-4 py-3 font-semibold text-white">${veiculo.placa}</td>
          <td class="px-4 py-3">${veiculo.modelo}</td>
          <td class="px-4 py-3">${veiculo.cor}</td>
        </tr>
      `,
    )
    .join('');
}

function renderizarRegistros(registros = []) {
  contadorRegistros.textContent = `${registros.length} registro${registros.length === 1 ? '' : 's'}`;

  if (!registros.length) {
    tabelaRegistros.innerHTML = '<tr><td colspan="5" class="px-4 py-5 text-slate-400">Nenhum registro disponível.</td></tr>';
    return;
  }

  tabelaRegistros.innerHTML = registros
    .map((registro) => {
      const estaAtivo = registro.ativo;
      const statusLabel = estaAtivo ? 'Ativo' : 'Finalizado';
      const statusDot = estaAtivo ? 'bg-emerald-400' : 'bg-slate-500';

      return `
        <tr>
          <td class="px-4 py-3 font-semibold text-white">${registro.placa}</td>
          <td class="px-4 py-3">${formatarDataHora(registro.entrada)}</td>
          <td class="px-4 py-3">${formatarDataHora(registro.saida)}</td>
          <td class="px-4 py-3">${formatarMoeda(registro.valorPago)}</td>
          <td class="px-4 py-3">
            <span class="inline-flex items-center rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs font-semibold text-slate-200">
              <span class="ponto-estado ${statusDot}"></span>${statusLabel}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderizarVeiculosAtivos(registros = []) {
  veiculosAtivos.innerHTML = registros.length
    ? registros
        .map(
          (registro) => `
            <div class="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div>
                <p class="text-lg font-bold text-white">${registro.placa}</p>
                <p class="text-xs uppercase tracking-[0.25em] text-slate-500">Entrada ${formatarDataHora(registro.entrada)}</p>
              </div>
              <span class="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">Ativo</span>
            </div>
          `,
        )
        .join('')
    : '<p class="text-slate-400">Nenhum veículo com entrada ativa.</p>';
}

async function carregarPainel() {
  const [painelResponse, veiculosResponse, registrosResponse] = await Promise.all([
    fetch('/api/painel'),
    fetch('/api/veiculos'),
    fetch('/api/registros'),
  ]);

  const painel = await painelResponse.json();
  const veiculos = await veiculosResponse.json();
  const registros = await registrosResponse.json();

  valorCapacidade.textContent = painel.capacidade ?? 30;
  valorOcupadas.textContent = painel.ocupadas ?? 0;
  valorDisponiveis.textContent = painel.disponiveis ?? 30;

  renderizarVeiculos(veiculos);
  renderizarRegistros(registros);
  renderizarVeiculosAtivos(painel.registrosAtivos || []);
}

async function enviarEntrada(evento) {
  evento.preventDefault();
  const dadosFormulario = new FormData(formularioEntrada);
  const payload = Object.fromEntries(dadosFormulario.entries());

  const response = await fetch('/api/entradas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Não foi possível registrar a entrada.');
  }

  formularioEntrada.reset();
  definirStatus(data.message, 'success');
  await carregarPainel();
}

async function enviarSaida(evento) {
  evento.preventDefault();
  const dadosFormulario = new FormData(formularioSaida);
  const payload = Object.fromEntries(dadosFormulario.entries());

  const response = await fetch('/api/saidas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Não foi possível registrar a saída.');
  }

  formularioSaida.reset();
  previsaoCobranca.textContent = `Cobrança final: ${formatarMoeda(data.cobranca.total)} | Frações: ${data.cobranca.fracoes} | Tempo: ${data.cobranca.minutosDecorridos} min`;
  definirStatus(data.message, 'success');
  await carregarPainel();
}

formularioEntrada.addEventListener('submit', async (evento) => {
  try {
    await enviarEntrada(evento);
  } catch (error) {
    definirStatus(error.message, 'error');
  }
});

formularioSaida.addEventListener('submit', async (evento) => {
  try {
    await enviarSaida(evento);
  } catch (error) {
    definirStatus(error.message, 'error');
  }
});

carregarPainel().catch((error) => definirStatus(error.message, 'error'));
