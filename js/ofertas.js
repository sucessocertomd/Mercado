// ============================================
// MINI MERCADO - PÁGINA DE OFERTAS
// ============================================

/**
 * Inicializa página de ofertas
 */
function inicializarPaginaOfertas() {
  renderizarOfertasDestaque();
  renderizarOfertasGrid();
}

/**
 * Renderiza oferta em destaque (primeiro produto em oferta)
 */
function renderizarOfertasDestaque() {
  const container = document.querySelector('.oferta-destaque-container');
  if (!container || !AppState.dados) return;

  const ofertas = AppState.dados.produtos.filter(p => p.emOferta && p.disponivel);

  if (ofertas.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: var(--espaco-8);">Nenhuma oferta no momento. Volte em breve!</p>';
    return;
  }

  const destaque = ofertas[0];
  const desconto = MiniMercadoUtils.calcularDesconto(destaque.preco, destaque.precoPromocional);

  container.innerHTML = `
    <div class="card-oferta-destaque">
      <div class="card-oferta-destaque-conteudo">
        <span class="badge badge-oferta">🔥 OFERTA DO DIA</span>
        <h2 class="card-oferta-destaque-titulo">${destaque.nome}</h2>
        <p class="card-oferta-destaque-descricao">${destaque.descricao}</p>
        <div class="card-oferta-destaque-preco">
          <span class="card-oferta-destaque-preco-original">${MiniMercadoUtils.formatarMoeda(destaque.preco)}</span>
          <span class="card-oferta-destaque-preco-atual">${MiniMercadoUtils.formatarMoeda(destaque.precoPromocional)}</span>
        </div>
        <div style="display: flex; gap: var(--espaco-4); flex-wrap: wrap;">
          <button class="btn btn-lg" style="background: white; color: var(--cor-destaque); font-weight: bold;" onclick="adicionarProdutoCarrinho(${destaque.id})">
            🛒 Adicionar ao Carrinho
          </button>
          <button class="btn btn-lg btn-whatsapp" onclick="pedirProdutoWhatsApp(${destaque.id})">
            💬 Pedir pelo WhatsApp
          </button>
        </div>
        <p style="margin-top: var(--espaco-4); font-size: var(--texto-sm); opacity: 0.8;">
          ⏰ Oferta por tempo limitado. Aproveite!
        </p>
      </div>
      <img src="${destaque.imagem}" alt="${destaque.nome}" class="card-oferta-destaque-imagem"
           onerror="this.src='https://via.placeholder.com/200x200/e63946/ffffff?text=${encodeURIComponent(destaque.nome.substring(0, 10))}'">
    </div>
  `;
}

/**
 * Renderiza grid de ofertas
 */
function renderizarOfertasGrid() {
  const container = document.querySelector('.ofertas-grid');
  if (!container || !AppState.dados) return;

  const ofertas = AppState.dados.produtos.filter(p => p.emOferta && p.disponivel);

  if (ofertas.length === 0) {
    container.innerHTML = '';
    return;
  }

  // Pula o primeiro (já mostrado no destaque)
  const ofertasGrid = ofertas.slice(1);

  container.innerHTML = ofertasGrid.map(produto => criarCardProduto(produto)).join('');

  setTimeout(() => MiniMercadoUtils.animarAoScroll(), 100);
}

// Exporta
window.inicializarPaginaOfertas = inicializarPaginaOfertas;
