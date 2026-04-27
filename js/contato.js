// ============================================
// MINI MERCADO - PÁGINA DE CONTATO
// ============================================

/**
 * Inicializa página de contato
 */
function inicializarPaginaContato() {
  renderizarInfoContato();
  renderizarHorarioFuncionamento();
  inicializarMapa();
  inicializarFormularioContato();
}

/**
 * Renderiza informações de contato
 */
function renderizarInfoContato() {
  if (!AppState.dados) return;
  const { mercado } = AppState.dados;

  // Preenche dados nos cards
  const telefoneEl = document.querySelector('.contato-telefone');
  if (telefoneEl) telefoneEl.textContent = mercado.telefone;

  const enderecoEl = document.querySelector('.contato-endereco');
  if (enderecoEl) enderecoEl.textContent = `${mercado.endereco}, ${mercado.cidade}`;

  const emailEl = document.querySelector('.contato-email');
  if (emailEl) emailEl.textContent = mercado.email;
}

/**
 * Renderiza horário de funcionamento
 */
function renderizarHorarioFuncionamento() {
  const container = document.querySelector('.horario-funcionamento-lista');
  const statusEl = document.querySelector('.horario-status');
  if (!container || !AppState.dados) return;

  const { aberto, proximoHorario } = MiniMercadoUtils.verificarHorarioFuncionamento();

  if (statusEl) {
    statusEl.className = `horario-status ${aberto ? 'aberto' : 'fechado'}`;
    statusEl.innerHTML = `
      <span class="animate-pulse" style="width: 8px; height: 8px; border-radius: 50%; background: currentColor;"></span>
      ${aberto ? 'Aberto agora' : 'Fechado'} - ${proximoHorario}
    `;
  }

  const diasSemana = [
    { dia: 'Domingo', abertura: '8:00', fechamento: '14:00' },
    { dia: 'Segunda-feira', abertura: '7:00', fechamento: '21:00' },
    { dia: 'Terça-feira', abertura: '7:00', fechamento: '21:00' },
    { dia: 'Quarta-feira', abertura: '7:00', fechamento: '21:00' },
    { dia: 'Quinta-feira', abertura: '7:00', fechamento: '21:00' },
    { dia: 'Sexta-feira', abertura: '7:00', fechamento: '21:00' },
    { dia: 'Sábado', abertura: '7:00', fechamento: '21:00' }
  ];

  const hoje = new Date().getDay();

  container.innerHTML = diasSemana.map((d, index) => `
    <div class="horario-item ${index === hoje ? 'dia-atual' : ''}">
      <span>${d.dia}</span>
      <span>${d.abertura} - ${d.fechamento}</span>
    </div>
  `).join('');
}

/**
 * Inicializa mapa com Leaflet
 */
function inicializarMapa() {
  const mapContainer = document.querySelector('#mapa');
  if (!mapContainer || !AppState.dados) return;

  const { coordenadas, endereco, nome } = AppState.dados.mercado;

  // Verifica se Leaflet está disponível
  if (typeof L === 'undefined') {
    // Fallback: mostra imagem estática do mapa
    mapContainer.innerHTML = `
      <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--cor-fundo); border-radius: var(--raio-xl);">
        <div style="text-align: center;">
          <div style="font-size: var(--texto-4xl); margin-bottom: var(--espaco-4);">📍</div>
          <p><strong>${nome}</strong></p>
          <p>${endereco}</p>
          <a href="https://www.google.com/maps/search/?api=1&query=${coordenadas[0]},${coordenadas[1]}" 
             target="_blank" class="btn btn-primary mt-4">
             🗺️ Abrir no Google Maps
          </a>
        </div>
      </div>
    `;
    return;
  }

  const map = L.map('mapa').setView(coordenadas, 16);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  const marker = L.marker(coordenadas).addTo(map);
  marker.bindPopup(`<b>${nome}</b><br>${endereco}`).openPopup();
}

/**
 * Inicializa formulário de contato
 */
function inicializarFormularioContato() {
  const form = document.querySelector('.form-contato');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (MiniMercadoUtils.validarFormulario(form)) {
      // Simula envio
      const btn = form.querySelector('button[type="submit"]');
      const textoOriginal = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '⏳ Enviando...';

      setTimeout(() => {
        MiniMercadoUtils.mostrarToast('Mensagem enviada com sucesso! Responderemos em breve.', 'success');
        form.reset();
        btn.disabled = false;
        btn.innerHTML = textoOriginal;
      }, 1500);
    }
  });
}

// Exporta
window.inicializarPaginaContato = inicializarPaginaContato;
