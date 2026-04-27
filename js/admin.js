// ============================================
// MINI MERCADO - PAINEL ADMINISTRATIVO
// ============================================

let produtoEditando = null;

/**
 * Inicializa página de admin
 */
function inicializarPaginaAdmin() {
  // Verifica login
  if (!MiniMercadoStorage.isAdminLogado()) {
    mostrarLogin();
    return;
  }

  mostrarPainel();
  inicializarNavegacaoAdmin();
  renderizarProdutosAdmin();
  renderizarEstatisticas();
  inicializarFormularioProduto();
}

/**
 * Mostra modal de login
 */
function mostrarLogin() {
  const loginSection = document.querySelector('.admin-login');
  const painelSection = document.querySelector('.admin-painel');

  if (loginSection) loginSection.classList.remove('hidden');
  if (painelSection) painelSection.classList.add('hidden');

  const form = document.querySelector('.form-login');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const senha = form.querySelector('input[name="senha"]').value;

      if (MiniMercadoStorage.loginAdmin(senha)) {
        MiniMercadoUtils.mostrarToast('Login realizado com sucesso!', 'success');
        mostrarPainel();
        inicializarPaginaAdmin();
      } else {
        MiniMercadoUtils.mostrarToast('Senha incorreta!', 'error');
      }
    });
  }
}

/**
 * Mostra painel administrativo
 */
function mostrarPainel() {
  const loginSection = document.querySelector('.admin-login');
  const painelSection = document.querySelector('.admin-painel');

  if (loginSection) loginSection.classList.add('hidden');
  if (painelSection) painelSection.classList.remove('hidden');
}

/**
 * Faz logout
 */
function logout() {
  MiniMercadoStorage.logoutAdmin();
  window.location.reload();
}

/**
 * Inicializa navegação do admin
 */
function inicializarNavegacaoAdmin() {
  const navBtns = document.querySelectorAll('.admin-nav-btn');
  const sections = document.querySelectorAll('.admin-section');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.section;

      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      sections.forEach(s => {
        s.classList.toggle('active', s.id === `admin-${target}`);
      });
    });
  });
}

/**
 * Renderiza tabela de produtos no admin
 */
function renderizarProdutosAdmin() {
  const tbody = document.querySelector('.admin-produtos-tbody');
  if (!tbody || !AppState.dados) return;

  const { produtos, categorias } = AppState.dados;

  tbody.innerHTML = produtos.map(produto => {
    const categoria = categorias.find(c => c.id === produto.categoria);
    const precoAtual = produto.precoPromocional || produto.preco;

    return `
      <tr>
        <td><img src="${produto.imagem}" alt="${produto.nome}" onerror="this.src='https://via.placeholder.com/48x48/cccccc/666666?text=?'"></td>
        <td><strong>${produto.nome}</strong></td>
        <td>${categoria?.nome || produto.categoria}</td>
        <td>${MiniMercadoUtils.formatarMoeda(produto.preco)}</td>
        <td>${produto.precoPromocional ? MiniMercadoUtils.formatarMoeda(produto.precoPromocional) : '-'}</td>
        <td>
          <span class="badge ${produto.disponivel ? 'badge-success' : 'badge-warning'}">
            ${produto.disponivel ? '✓ Ativo' : '✗ Inativo'}
          </span>
        </td>
        <td>
          <span class="badge ${produto.emOferta ? 'badge-oferta' : 'badge-ghost'}">
            ${produto.emOferta ? '🔥 Em oferta' : 'Normal'}
          </span>
        </td>
        <td class="acoes">
          <button class="acao-btn acao-editar" onclick="editarProduto(${produto.id})" title="Editar">
            ✏️
          </button>
          <button class="acao-btn acao-excluir" onclick="excluirProduto(${produto.id})" title="Excluir">
            🗑️
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Renderiza estatísticas
 */
function renderizarEstatisticas() {
  if (!AppState.dados) return;

  const { produtos } = AppState.dados;

  const stats = {
    total: produtos.length,
    ativos: produtos.filter(p => p.disponivel).length,
    ofertas: produtos.filter(p => p.emOferta).length,
    categorias: new Set(produtos.map(p => p.categoria)).size
  };

  const updateStat = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };

  updateStat('.stat-total', stats.total);
  updateStat('.stat-ativos', stats.ativos);
  updateStat('.stat-ofertas', stats.ofertas);
  updateStat('.stat-categorias', stats.categorias);
}

/**
 * Inicializa formulário de produto
 */
function inicializarFormularioProduto() {
  const form = document.querySelector('.form-produto');
  if (!form) return;

  // Preenche select de categorias
  const selectCategoria = form.querySelector('select[name="categoria"]');
  if (selectCategoria && AppState.dados) {
    selectCategoria.innerHTML = AppState.dados.categorias.map(c => 
      `<option value="${c.id}">${c.icone} ${c.nome}</option>`
    ).join('');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    salvarProduto(form);
  });

  // Botão cancelar
  const cancelBtn = form.querySelector('.btn-cancelar');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      form.reset();
      produtoEditando = null;
      document.querySelector('.modal-overlay')?.classList.remove('active');
    });
  }
}

/**
 * Abre modal para adicionar produto
 */
function abrirModalProduto() {
  produtoEditando = null;
  const form = document.querySelector('.form-produto');
  if (form) {
    form.reset();
    form.querySelector('h3').textContent = '➕ Novo Produto';
  }
  document.querySelector('.modal-overlay')?.classList.add('active');
}

/**
 * Edita produto existente
 */
function editarProduto(id) {
  const produto = AppState.dados?.produtos.find(p => p.id === id);
  if (!produto) return;

  produtoEditando = produto;
  const form = document.querySelector('.form-produto');
  if (!form) return;

  form.querySelector('h3').textContent = '✏️ Editar Produto';
  form.querySelector('input[name="nome"]').value = produto.nome;
  form.querySelector('select[name="categoria"]').value = produto.categoria;
  form.querySelector('input[name="preco"]').value = produto.preco.toFixed(2).replace('.', ',');
  form.querySelector('input[name="precoPromocional"]').value = produto.precoPromocional ? produto.precoPromocional.toFixed(2).replace('.', ',') : '';
  form.querySelector('textarea[name="descricao"]').value = produto.descricao;
  form.querySelector('input[name="disponivel"]').checked = produto.disponivel;
  form.querySelector('input[name="emOferta"]').checked = produto.emOferta;
  form.querySelector('input[name="destaque"]').checked = produto.destaque;

  document.querySelector('.modal-overlay')?.classList.add('active');
}

/**
 * Salva produto (novo ou edição)
 */
function salvarProduto(form) {
  const formData = new FormData(form);

  const produto = {
    id: produtoEditando ? produtoEditando.id : gerarNovoId(),
    nome: formData.get('nome'),
    categoria: formData.get('categoria'),
    preco: MiniMercadoUtils.converterPrecoParaNumero(formData.get('preco')),
    precoPromocional: formData.get('precoPromocional') 
      ? MiniMercadoUtils.converterPrecoParaNumero(formData.get('precoPromocional')) 
      : null,
    descricao: formData.get('descricao'),
    disponivel: formData.get('disponivel') === 'on',
    emOferta: formData.get('emOferta') === 'on',
    destaque: formData.get('destaque') === 'on',
    imagem: produtoEditando ? produtoEditando.imagem : `assets/images/produtos/${formData.get('categoria')}/produto-${Date.now()}.jpg`
  };

  if (produtoEditando) {
    // Atualiza produto existente
    const index = AppState.dados.produtos.findIndex(p => p.id === produtoEditando.id);
    if (index > -1) {
      AppState.dados.produtos[index] = produto;
    }
  } else {
    // Adiciona novo produto
    AppState.dados.produtos.push(produto);
  }

  // Salva dados
  MiniMercadoStorage.salvarDados(AppState.dados);

  // Atualiza UI
  renderizarProdutosAdmin();
  renderizarEstatisticas();

  // Fecha modal
  document.querySelector('.modal-overlay')?.classList.remove('active');
  form.reset();
  produtoEditando = null;

  MiniMercadoUtils.mostrarToast(
    produtoEditando ? 'Produto atualizado com sucesso!' : 'Produto adicionado com sucesso!', 
    'success'
  );
}

/**
 * Gera novo ID para produto
 */
function gerarNovoId() {
  const ids = AppState.dados?.produtos.map(p => p.id) || [];
  return Math.max(...ids, 0) + 1;
}

/**
 * Exclui produto
 */
function excluirProduto(id) {
  if (!confirm('Tem certeza que deseja excluir este produto?')) return;

  AppState.dados.produtos = AppState.dados.produtos.filter(p => p.id !== id);
  MiniMercadoStorage.salvarDados(AppState.dados);

  renderizarProdutosAdmin();
  renderizarEstatisticas();

  MiniMercadoUtils.mostrarToast('Produto excluído com sucesso!', 'info');
}

/**
 * Exporta dados para backup
 */
function exportarDadosAdmin() {
  const dados = MiniMercadoStorage.exportarDados();
  const blob = new Blob([dados], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-mini-mercado-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  MiniMercadoUtils.mostrarToast('Backup exportado com sucesso!', 'success');
}

/**
 * Importa dados de backup
 */
function importarDadosAdmin() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';

  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (MiniMercadoStorage.importarDados(event.target.result)) {
        AppState.dados = JSON.parse(event.target.result);
        renderizarProdutosAdmin();
        renderizarEstatisticas();
        MiniMercadoUtils.mostrarToast('Dados importados com sucesso!', 'success');
      } else {
        MiniMercadoUtils.mostrarToast('Erro ao importar dados!', 'error');
      }
    };
    reader.readAsText(file);
  };

  input.click();
}

// Exporta funções
window.inicializarPaginaAdmin = inicializarPaginaAdmin;
window.logout = logout;
window.abrirModalProduto = abrirModalProduto;
window.editarProduto = editarProduto;
window.excluirProduto = excluirProduto;
window.exportarDadosAdmin = exportarDadosAdmin;
window.importarDadosAdmin = importarDadosAdmin;
