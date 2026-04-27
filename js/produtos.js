// ============================================
// MINI MERCADO - PÁGINA DE PRODUTOS
// Catálogo, filtros e busca
// ============================================

/**
 * Inicializa página de produtos
 */
function inicializarPaginaProdutos() {
  // Verifica parâmetros da URL
  const params = new URLSearchParams(window.location.search);
  const buscaURL = params.get('busca');
  const categoriaURL = params.get('categoria');

  if (buscaURL) {
    AppState.filtros.busca = buscaURL;
    const searchInput = document.querySelector('.search-input');
    if (searchInput) searchInput.value = buscaURL;
  }

  if (categoriaURL) {
    AppState.filtros.categorias = [categoriaURL];
  }

  // Inicializa componentes
  renderizarFiltrosCategorias();
  renderizarProdutos();
  inicializarEventosFiltros();
  inicializarOrdenacao();
  inicializarFiltrosMobile();
}

/**
 * Renderiza filtros de categorias
 */
function renderizarFiltrosCategorias() {
  const container = document.querySelector('.filtro-categorias');
  if (!container || !AppState.dados) return;

  const { categorias, produtos } = AppState.dados;

  container.innerHTML = categorias.map(cat => {
    const count = produtos.filter(p => p.categoria === cat.id && p.disponivel).length;
    const checked = AppState.filtros.categorias.includes(cat.id) ? 'checked' : '';

    return `
      <label class="filtro-opcao">
        <input type="checkbox" value="${cat.id}" ${checked} onchange="toggleCategoria('${cat.id}')">
        <span>${cat.icone} ${cat.nome}</span>
        <span class="filtro-opcao-contagem">${count}</span>
      </label>
    `;
  }).join('');
}

/**
 * Toggle categoria no filtro
 */
function toggleCategoria(categoriaId) {
  const index = AppState.filtros.categorias.indexOf(categoriaId);
  if (index > -1) {
    AppState.filtros.categorias.splice(index, 1);
  } else {
    AppState.filtros.categorias.push(categoriaId);
  }
  renderizarProdutos();
}

/**
 * Inicializa eventos dos filtros
 */
function inicializarEventosFiltros() {
  // Busca
  const buscaInput = document.querySelector('.filtro-busca');
  if (buscaInput) {
    buscaInput.addEventListener('input', MiniMercadoUtils.debounce((e) => {
      AppState.filtros.busca = e.target.value.trim().toLowerCase();
      renderizarProdutos();
    }, 300));
  }

  // Preço mínimo
  const precoMin = document.querySelector('.filtro-preco-min');
  if (precoMin) {
    precoMin.addEventListener('input', MiniMercadoUtils.debounce((e) => {
      AppState.filtros.precoMin = parseFloat(e.target.value) || 0;
      renderizarProdutos();
    }, 300));
  }

  // Preço máximo
  const precoMax = document.querySelector('.filtro-preco-max');
  if (precoMax) {
    precoMax.addEventListener('input', MiniMercadoUtils.debounce((e) => {
      AppState.filtros.precoMax = parseFloat(e.target.value) || Infinity;
      renderizarProdutos();
    }, 300));
  }

  // Limpar filtros
  const limparBtn = document.querySelector('.filtros-limpar');
  if (limparBtn) {
    limparBtn.addEventListener('click', limparFiltros);
  }
}

/**
 * Inicializa ordenação
 */
function inicializarOrdenacao() {
  const select = document.querySelector('.produtos-ordenar-select');
  if (select) {
    select.addEventListener('change', (e) => {
      AppState.filtros.ordenar = e.target.value;
      renderizarProdutos();
    });
  }
}

/**
 * Inicializa filtros mobile
 */
function inicializarFiltrosMobile() {
  const toggle = document.querySelector('.filtros-toggle');
  const filtros = document.querySelector('.filtros');

  if (toggle && filtros) {
    toggle.addEventListener('click', () => {
      filtros.classList.toggle('active');
      toggle.innerHTML = filtros.classList.contains('active') 
        ? '🔼 Ocultar Filtros' 
        : '🔽 Mostrar Filtros';
    });
  }
}

/**
 * Filtra e ordena produtos
 */
function filtrarProdutos() {
  if (!AppState.dados) return [];

  let produtos = AppState.dados.produtos.filter(p => p.disponivel);

  // Filtro por categoria
  if (AppState.filtros.categorias.length > 0) {
    produtos = produtos.filter(p => AppState.filtros.categorias.includes(p.categoria));
  }

  // Filtro por busca
  if (AppState.filtros.busca) {
    const termo = AppState.filtros.busca.toLowerCase();
    produtos = produtos.filter(p => 
      p.nome.toLowerCase().includes(termo) ||
      p.descricao.toLowerCase().includes(termo) ||
      p.categoria.toLowerCase().includes(termo)
    );
  }

  // Filtro por preço
  produtos = produtos.filter(p => {
    const preco = p.precoPromocional || p.preco;
    return preco >= AppState.filtros.precoMin && preco <= AppState.filtros.precoMax;
  });

  // Ordenação
  switch (AppState.filtros.ordenar) {
    case 'nome':
      produtos.sort((a, b) => a.nome.localeCompare(b.nome));
      break;
    case 'preco-menor':
      produtos.sort((a, b) => (a.precoPromocional || a.preco) - (b.precoPromocional || b.preco));
      break;
    case 'preco-maior':
      produtos.sort((a, b) => (b.precoPromocional || b.preco) - (a.precoPromocional || a.preco));
      break;
    case 'destaque':
      produtos.sort((a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0));
      break;
  }

  return produtos;
}

/**
 * Renderiza grid de produtos
 */
function renderizarProdutos() {
  const container = document.querySelector('.produtos-grid');
  const contagemEl = document.querySelector('.produtos-contagem');
  if (!container) return;

  const produtos = filtrarProdutos();

  // Atualiza contagem
  if (contagemEl) {
    contagemEl.innerHTML = `Mostrando <strong>${produtos.length}</strong> produto${produtos.length !== 1 ? 's' : ''}`;
  }

  // Renderiza produtos
  if (produtos.length === 0) {
    container.innerHTML = `
      <div class="produtos-vazio" style="grid-column: 1 / -1; text-align: center; padding: var(--espaco-16) 0;">
        <div style="font-size: var(--texto-5xl); margin-bottom: var(--espaco-4);">🔍</div>
        <h3 style="margin-bottom: var(--espaco-2);">Nenhum produto encontrado</h3>
        <p>Tente ajustar os filtros ou buscar por outro termo.</p>
        <button class="btn btn-primary mt-4" onclick="limparFiltros()">Limpar Filtros</button>
      </div>
    `;
  } else {
    container.innerHTML = produtos.map(produto => criarCardProduto(produto)).join('');

    // Re-inicializa animações
    setTimeout(() => MiniMercadoUtils.animarAoScroll(), 100);
  }
}

/**
 * Limpa todos os filtros
 */
function limparFiltros() {
  AppState.filtros = {
    categorias: [],
    precoMin: 0,
    precoMax: Infinity,
    busca: '',
    ordenar: 'nome'
  };

  // Limpa inputs
  document.querySelectorAll('.filtro-opcao input[type="checkbox"]').forEach(cb => cb.checked = false);
  const buscaInput = document.querySelector('.filtro-busca');
  if (buscaInput) buscaInput.value = '';
  const precoMin = document.querySelector('.filtro-preco-min');
  if (precoMin) precoMin.value = '';
  const precoMax = document.querySelector('.filtro-preco-max');
  if (precoMax) precoMax.value = '';

  // Remove parâmetros da URL
  window.history.replaceState({}, '', window.location.pathname);

  renderizarProdutos();
  renderizarFiltrosCategorias();
}

// Exporta funções
window.inicializarPaginaProdutos = inicializarPaginaProdutos;
window.toggleCategoria = toggleCategoria;
window.limparFiltros = limparFiltros;
