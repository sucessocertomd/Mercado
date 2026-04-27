// ============================================
// MINI MERCADO - STORAGE
// Gerenciamento de dados local e JSON
// ============================================

const STORAGE_KEYS = {
  PRODUTOS: 'mini_mercado_produtos',
  CARRINHO: 'mini_mercado_carrinho',
  CONFIG: 'mini_mercado_config',
  ADMIN_LOGADO: 'mini_mercado_admin'
};

/**
 * Carrega dados do JSON ou localStorage
 * @returns {Promise<Object>} Dados do mercado
 */
async function carregarDados() {
  try {
    // Tenta carregar do localStorage primeiro (dados atualizados pelo admin)
    const dadosLocal = localStorage.getItem(STORAGE_KEYS.PRODUTOS);
    if (dadosLocal) {
      return JSON.parse(dadosLocal);
    }

    // Se não houver dados no localStorage, carrega do JSON
    const response = await fetch('data/produtos.json');
    if (!response.ok) throw new Error('Erro ao carregar dados');
    const dados = await response.json();

    // Salva no localStorage para uso futuro
    salvarDados(dados);
    return dados;
  } catch (erro) {
    console.error('Erro ao carregar dados:', erro);
    return null;
  }
}

/**
 * Salva dados no localStorage
 * @param {Object} dados - Dados a salvar
 */
function salvarDados(dados) {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUTOS, JSON.stringify(dados));
  } catch (erro) {
    console.error('Erro ao salvar dados:', erro);
  }
}

/**
 * Carrega carrinho do localStorage
 * @returns {Array} Itens do carrinho
 */
function carregarCarrinho() {
  try {
    const carrinho = localStorage.getItem(STORAGE_KEYS.CARRINHO);
    return carrinho ? JSON.parse(carrinho) : [];
  } catch (erro) {
    console.error('Erro ao carregar carrinho:', erro);
    return [];
  }
}

/**
 * Salva carrinho no localStorage
 * @param {Array} carrinho - Itens do carrinho
 */
function salvarCarrinho(carrinho) {
  try {
    localStorage.setItem(STORAGE_KEYS.CARRINHO, JSON.stringify(carrinho));
  } catch (erro) {
    console.error('Erro ao salvar carrinho:', erro);
  }
}

/**
 * Adiciona item ao carrinho
 * @param {Object} produto - Produto a adicionar
 * @param {number} quantidade - Quantidade
 */
function adicionarAoCarrinho(produto, quantidade = 1) {
  const carrinho = carregarCarrinho();
  const itemExistente = carrinho.find(item => item.id === produto.id);

  if (itemExistente) {
    itemExistente.quantidade += quantidade;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      precoPromocional: produto.precoPromocional,
      imagem: produto.imagem,
      quantidade: quantidade
    });
  }

  salvarCarrinho(carrinho);
  return carrinho;
}

/**
 * Remove item do carrinho
 * @param {number} produtoId - ID do produto
 */
function removerDoCarrinho(produtoId) {
  const carrinho = carregarCarrinho().filter(item => item.id !== produtoId);
  salvarCarrinho(carrinho);
  return carrinho;
}

/**
 * Atualiza quantidade de um item
 * @param {number} produtoId - ID do produto
 * @param {number} quantidade - Nova quantidade
 */
function atualizarQuantidadeCarrinho(produtoId, quantidade) {
  const carrinho = carregarCarrinho();
  const item = carrinho.find(item => item.id === produtoId);

  if (item) {
    if (quantidade <= 0) {
      return removerDoCarrinho(produtoId);
    }
    item.quantidade = quantidade;
    salvarCarrinho(carrinho);
  }

  return carrinho;
}

/**
 * Limpa todo o carrinho
 */
function limparCarrinho() {
  localStorage.removeItem(STORAGE_KEYS.CARRINHO);
}

/**
 * Calcula total do carrinho
 * @returns {Object} { total: number, quantidade: number }
 */
function calcularTotalCarrinho() {
  const carrinho = carregarCarrinho();
  return carrinho.reduce((acc, item) => {
    const preco = item.precoPromocional || item.preco;
    acc.total += preco * item.quantidade;
    acc.quantidade += item.quantidade;
    return acc;
  }, { total: 0, quantidade: 0 });
}

/**
 * Verifica se admin está logado
 * @returns {boolean}
 */
function isAdminLogado() {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_LOGADO) === 'true';
}

/**
 * Faz login do admin
 * @param {string} senha - Senha digitada
 * @returns {boolean}
 */
function loginAdmin(senha) {
  // Senha padrão: "admin123" (em produção, usar hash)
  if (senha === 'admin123') {
    localStorage.setItem(STORAGE_KEYS.ADMIN_LOGADO, 'true');
    return true;
  }
  return false;
}

/**
 * Faz logout do admin
 */
function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEYS.ADMIN_LOGADO);
}

/**
 * Exporta dados para JSON (backup)
 * @returns {string} JSON string
 */
function exportarDados() {
  const dados = localStorage.getItem(STORAGE_KEYS.PRODUTOS);
  return dados || '{}';
}

/**
 * Importa dados de JSON
 * @param {string} jsonString - String JSON
 * @returns {boolean}
 */
function importarDados(jsonString) {
  try {
    const dados = JSON.parse(jsonString);
    salvarDados(dados);
    return true;
  } catch (erro) {
    console.error('Erro ao importar dados:', erro);
    return false;
  }
}

// Exporta funções
window.MiniMercadoStorage = {
  STORAGE_KEYS,
  carregarDados,
  salvarDados,
  carregarCarrinho,
  salvarCarrinho,
  adicionarAoCarrinho,
  removerDoCarrinho,
  atualizarQuantidadeCarrinho,
  limparCarrinho,
  calcularTotalCarrinho,
  isAdminLogado,
  loginAdmin,
  logoutAdmin,
  exportarDados,
  importarDados
};
