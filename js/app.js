// ============================================
// MINI MERCADO - APP PRINCIPAL
// Inicialização e comportamentos globais
// ============================================

// Estado global da aplicação
const AppState = {
  dados: null,
  carrinho: [],
  paginaAtual: 'home',
  filtros: {
    categorias: [],
    precoMin: 0,
    precoMax: Infinity,
    busca: '',
    ordenar: 'nome'
  }
};

/**
 * Inicializa a aplicação
 */
async function inicializarApp() {
  console.log('🛒 Mini Mercado - Inicializando...');

  // Carrega dados
  AppState.dados = await MiniMercadoStorage.carregarDados();
  if (!AppState.dados) {
    console.error('❌ Falha ao carregar dados');
    return;
  }

  // Carrega carrinho
  AppState.carrinho = MiniMercadoStorage.carregarCarrinho();

  // Identifica página atual
  identificarPagina();

  // Inicializa componentes comuns
  inicializarHeader();
  inicializarMenuMobile();
  inicializarCarrinhoSidebar();
  inicializarScrollHeader();

  // Inicializa página específica
  switch (AppState.paginaAtual) {
    case 'home':
      inicializarPaginaHome();
      break;
    case 'produtos':
      inicializarPaginaProdutos();
      break;
    case 'ofertas':
      inicializarPaginaOfertas();
      break;
    case 'contato':
      inicializarPaginaContato();
      break;
    case 'admin':
      inicializarPaginaAdmin();
      break;
  }

  // Animações de scroll
  MiniMercadoUtils.animarAoScroll();

  console.log('✅ Mini Mercado inicializado!');
}

/**
 * Identifica a página atual pelo body class
 */
function identificarPagina() {
  const body = document.body;
  if (body.classList.contains('page-home')) AppState.paginaAtual = 'home';
  else if (body.classList.contains('page-produtos')) AppState.paginaAtual = 'produtos';
  else if (body.classList.contains('page-ofertas')) AppState.paginaAtual = 'ofertas';
  else if (body.classList.contains('page-contato')) AppState.paginaAtual = 'contato';
  else if (body.classList.contains('page-admin')) AppState.paginaAtual = 'admin';
}

/**
 * Inicializa comportamentos do header
 */
function inicializarHeader() {
  // Barra de busca
  const searchInput = document.querySelector('.search-input');
  if (searchInput) {
    searchInput.addEventListener('input', MiniMercadoUtils.debounce((e) => {
      const termo = e.target.value.trim();
      if (termo.length > 2) {
        window.location.href = `produtos.html?busca=${encodeURIComponent(termo)}`;
      }
    }, 500));
  }

  // Botão de carrinho no header
  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      abrirCarrinhoSidebar();
    });
  }

  // Atualiza contador do carrinho
  atualizarContadorCarrinho();
}

/**
 * Inicializa menu mobile
 */
function inicializarMenuMobile() {
  const menuToggle = document.querySelector('.menu-toggle');
  const navMobile = document.querySelector('.nav-mobile');

  if (menuToggle && navMobile) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMobile.classList.toggle('active');
      document.body.style.overflow = navMobile.classList.contains('active') ? 'hidden' : '';
    });

    // Fecha menu ao clicar em link
    navMobile.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMobile.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }
}

/**
 * Efeito de scroll no header
 */
function inicializarScrollHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', MiniMercadoUtils.throttle(() => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, 100));
}

/**
 * Inicializa sidebar do carrinho
 */
function inicializarCarrinhoSidebar() {
  // Cria overlay se não existir
  let overlay = document.querySelector('.cart-sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'cart-sidebar-overlay';
    overlay.addEventListener('click', fecharCarrinhoSidebar);
    document.body.appendChild(overlay);
  }

  // Botão fechar
  const closeBtn = document.querySelector('.cart-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', fecharCarrinhoSidebar);
  }
}

/**
 * Abre sidebar do carrinho
 */
function abrirCarrinhoSidebar() {
  const sidebar = document.querySelector('.cart-sidebar');
  const overlay = document.querySelector('.cart-sidebar-overlay');

  if (sidebar && overlay) {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderizarCarrinhoSidebar();
  }
}

/**
 * Fecha sidebar do carrinho
 */
function fecharCarrinhoSidebar() {
  const sidebar = document.querySelector('.cart-sidebar');
  const overlay = document.querySelector('.cart-sidebar-overlay');

  if (sidebar && overlay) {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * Renderiza itens no sidebar do carrinho
 */
function renderizarCarrinhoSidebar() {
  const container = document.querySelector('.cart-items');
  if (!container) return;

  const carrinho = MiniMercadoStorage.carregarCarrinho();

  if (carrinho.length === 0) {
    container.innerHTML = `
      <div class="cart-vazio">
        <div class="cart-vazio-icone">🛒</div>
        <h4>Seu carrinho está vazio</h4>
        <p>Adicione produtos para fazer seu pedido</p>
      </div>
    `;
  } else {
    container.innerHTML = carrinho.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.imagem}" alt="${item.nome}" class="cart-item-imagem" 
             onerror="this.src='https://via.placeholder.com/80x80/2d7a3e/ffffff?text=${encodeURIComponent(item.nome.charAt(0))}'">
        <div class="cart-item-info">
          <div class="cart-item-nome">${item.nome}</div>
          <div class="cart-item-preco">${MiniMercadoUtils.formatarMoeda(item.precoPromocional || item.preco)}</div>
          <div class="cart-item-acoes">
            <button class="cart-item-qtd-btn" onclick="diminuirQtd(${item.id})">−</button>
            <span class="cart-item-qtd">${item.quantidade}</span>
            <button class="cart-item-qtd-btn" onclick="aumentarQtd(${item.id})">+</button>
            <button class="cart-item-remover" onclick="removerItemCarrinho(${item.id})">Remover</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Atualiza total
  const total = MiniMercadoStorage.calcularTotalCarrinho();
  const totalEl = document.querySelector('.cart-total-valor');
  if (totalEl) {
    totalEl.textContent = MiniMercadoUtils.formatarMoeda(total.total);
  }
}

/**
 * Aumenta quantidade no carrinho
 */
function aumentarQtd(produtoId) {
  MiniMercadoStorage.atualizarQuantidadeCarrinho(produtoId, 
    MiniMercadoStorage.carregarCarrinho().find(i => i.id === produtoId).quantidade + 1
  );
  renderizarCarrinhoSidebar();
  atualizarContadorCarrinho();
}

/**
 * Diminui quantidade no carrinho
 */
function diminuirQtd(produtoId) {
  const item = MiniMercadoStorage.carregarCarrinho().find(i => i.id === produtoId);
  if (item && item.quantidade > 1) {
    MiniMercadoStorage.atualizarQuantidadeCarrinho(produtoId, item.quantidade - 1);
  } else {
    MiniMercadoStorage.removerDoCarrinho(produtoId);
  }
  renderizarCarrinhoSidebar();
  atualizarContadorCarrinho();
}

/**
 * Remove item do carrinho
 */
function removerItemCarrinho(produtoId) {
  MiniMercadoStorage.removerDoCarrinho(produtoId);
  renderizarCarrinhoSidebar();
  atualizarContadorCarrinho();
  MiniMercadoUtils.mostrarToast('Item removido do carrinho', 'info');
}

/**
 * Atualiza contador do carrinho no header
 */
function atualizarContadorCarrinho() {
  const total = MiniMercadoStorage.calcularTotalCarrinho();
  const contador = document.querySelector('.cart-count');
  if (contador) {
    contador.textContent = total.quantidade;
    contador.style.display = total.quantidade > 0 ? 'flex' : 'none';
  }
}

/**
 * Envia pedido via WhatsApp
 */
function enviarPedidoWhatsApp() {
  const carrinho = MiniMercadoStorage.carregarCarrinho();
  if (carrinho.length === 0) {
    MiniMercadoUtils.mostrarToast('Adicione itens ao carrinho primeiro!', 'warning');
    return;
  }

  const dados = AppState.dados || { mercado: { nome: 'Mercado', whatsapp: '' } };
  const mensagem = MiniMercadoUtils.gerarMensagemWhatsApp(carrinho, dados.mercado);
  const link = MiniMercadoUtils.gerarLinkWhatsApp(dados.mercado.whatsapp, mensagem);

  window.open(link, '_blank');
  fecharCarrinhoSidebar();
}

/**
 * Cria HTML de um card de produto
 */
function criarCardProduto(produto) {
  const precoAtual = produto.precoPromocional || produto.preco;
  const temDesconto = produto.precoPromocional && produto.precoPromocional < produto.preco;
  const desconto = temDesconto ? MiniMercadoUtils.calcularDesconto(produto.preco, produto.precoPromocional) : 0;

  const categoria = AppState.dados?.categorias.find(c => c.id === produto.categoria);

  return `
    <div class="card-produto animate-on-scroll" data-id="${produto.id}">
      <div class="card-produto-imagem">
        <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy"
             onerror="this.src='https://via.placeholder.com/300x300/${(categoria?.cor || '#2d7a3e').replace('#', '')}/ffffff?text=${encodeURIComponent(produto.nome.substring(0, 15))}'">
        ${temDesconto ? `<span class="card-produto-badge-off">-${desconto}%</span>` : ''}
        ${produto.destaque && !temDesconto ? `<div class="card-produto-badges"><span class="badge badge-novo">⭐ Destaque</span></div>` : ''}
      </div>
      <div class="card-produto-conteudo">
        <span class="card-produto-categoria">${categoria?.nome || produto.categoria}</span>
        <h3 class="card-produto-nome">${produto.nome}</h3>
        <p class="card-produto-descricao">${produto.descricao}</p>
        <div class="card-produto-precos">
          ${temDesconto ? `<span class="card-produto-preco-original">${MiniMercadoUtils.formatarMoeda(produto.preco)}</span>` : ''}
          <div class="card-produto-preco${temDesconto ? '-promocional' : ''}">${MiniMercadoUtils.formatarMoeda(precoAtual)}</div>
        </div>
        <div class="card-produto-acoes">
          <button class="card-produto-btn card-produto-btn-primary" onclick="adicionarProdutoCarrinho(${produto.id})">
            <span>🛒</span> Adicionar
          </button>
          <button class="card-produto-btn card-produto-btn-whatsapp" onclick="pedirProdutoWhatsApp(${produto.id})" title="Pedir pelo WhatsApp">
            <span>💬</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Adiciona produto ao carrinho
 */
function adicionarProdutoCarrinho(produtoId) {
  const produto = AppState.dados?.produtos.find(p => p.id === produtoId);
  if (!produto) return;

  MiniMercadoStorage.adicionarAoCarrinho(produto, 1);
  atualizarContadorCarrinho();
  MiniMercadoUtils.mostrarToast(`${produto.nome} adicionado ao carrinho!`, 'success');
}

/**
 * Pede produto direto pelo WhatsApp
 */
function pedirProdutoWhatsApp(produtoId) {
  const produto = AppState.dados?.produtos.find(p => p.id === produtoId);
  if (!produto) return;

  const dados = AppState.dados || { mercado: { nome: 'Mercado', whatsapp: '' } };
  const preco = produto.precoPromocional || produto.preco;

  const mensagem = `Olá! Gostaria de pedir:\n\n🛒 *${produto.nome}*\n💰 ${MiniMercadoUtils.formatarMoeda(preco)}\n\nPoderia confirmar a disponibilidade? Obrigado!`;
  const link = MiniMercadoUtils.gerarLinkWhatsApp(dados.mercado.whatsapp, mensagem);

  window.open(link, '_blank');
}

// Inicializa quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', inicializarApp);

// Exporta funções globais
window.adicionarProdutoCarrinho = adicionarProdutoCarrinho;
window.pedirProdutoWhatsApp = pedirProdutoWhatsApp;
window.aumentarQtd = aumentarQtd;
window.diminuirQtd = diminuirQtd;
window.removerItemCarrinho = removerItemCarrinho;
window.enviarPedidoWhatsApp = enviarPedidoWhatsApp;
window.abrirCarrinhoSidebar = abrirCarrinhoSidebar;
window.fecharCarrinhoSidebar = fecharCarrinhoSidebar;
