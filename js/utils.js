// ============================================
// MINI MERCADO - UTILITÁRIOS
// ============================================

/**
 * Formata valor para moeda brasileira (R$)
 * @param {number} valor - Valor a formatar
 * @returns {string} Valor formatado
 */
function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
}

/**
 * Debounce - limita a frequência de execução de uma função
 * @param {Function} fn - Função a ser executada
 * @param {number} delay - Delay em ms
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle - limita execução a uma vez a cada intervalo
 * @param {Function} fn - Função a ser executada
 * @param {number} limit - Intervalo em ms
 * @returns {Function}
 */
function throttle(fn, limit = 100) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Gera slug a partir de texto
 * @param {string} texto - Texto original
 * @returns {string} Slug formatado
 */
function gerarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Trunca texto com reticências
 * @param {string} texto - Texto original
 * @param {number} maxLength - Comprimento máximo
 * @returns {string} Texto truncado
 */
function truncarTexto(texto, maxLength = 100) {
  if (texto.length <= maxLength) return texto;
  return texto.substring(0, maxLength).trim() + '...';
}

/**
 * Calcula porcentagem de desconto
 * @param {number} precoOriginal - Preço original
 * @param {number} precoPromocional - Preço promocional
 * @returns {number} Porcentagem de desconto
 */
function calcularDesconto(precoOriginal, precoPromocional) {
  if (!precoPromocional || precoPromocional >= precoOriginal) return 0;
  return Math.round(((precoOriginal - precoPromocional) / precoOriginal) * 100);
}

/**
 * Verifica se o mercado está aberto
 * @param {string} horario - String com horários de funcionamento
 * @returns {Object} { aberto: boolean, proximoHorario: string }
 */
function verificarHorarioFuncionamento(horario) {
  const agora = new Date();
  const diaSemana = agora.getDay(); // 0=Dom, 1=Seg, ..., 6=Sab
  const horaAtual = agora.getHours();
  const minutoAtual = agora.getMinutes();
  const tempoAtual = horaAtual * 60 + minutoAtual;

  // Parse do horário (formato: "Segunda a Sábado: 7h às 21h | Domingo: 8h às 14h")
  // Simplificação: considerar padrão comercial
  const horarios = {
    0: { abertura: 8 * 60, fechamento: 14 * 60 },  // Domingo
    1: { abertura: 7 * 60, fechamento: 21 * 60 },  // Segunda
    2: { abertura: 7 * 60, fechamento: 21 * 60 },  // Terça
    3: { abertura: 7 * 60, fechamento: 21 * 60 },  // Quarta
    4: { abertura: 7 * 60, fechamento: 21 * 60 },  // Quinta
    5: { abertura: 7 * 60, fechamento: 21 * 60 },  // Sexta
    6: { abertura: 7 * 60, fechamento: 21 * 60 },  // Sábado
  };

  const hoje = horarios[diaSemana];
  const aberto = tempoAtual >= hoje.abertura && tempoAtual < hoje.fechamento;

  let proximoHorario = '';
  if (aberto) {
    const fechamentoHora = Math.floor(hoje.fechamento / 60);
    const fechamentoMin = hoje.fechamento % 60;
    proximoHorario = `Fecha às ${fechamentoHora}h${fechamentoMin.toString().padStart(2, '0')}`;
  } else if (tempoAtual < hoje.abertura) {
    const aberturaHora = Math.floor(hoje.abertura / 60);
    proximoHorario = `Abre às ${aberturaHora}h`;
  } else {
    const amanha = (diaSemana + 1) % 7;
    const aberturaHora = Math.floor(horarios[amanha].abertura / 60);
    const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    proximoHorario = `Abre ${dias[amanha]} às ${aberturaHora}h`;
  }

  return { aberto, proximoHorario };
}

/**
 * Gera mensagem formatada para WhatsApp
 * @param {Array} itens - Itens do carrinho
 * @param {Object} mercado - Dados do mercado
 * @returns {string} Mensagem formatada
 */
function gerarMensagemWhatsApp(itens, mercado) {
  const data = new Date().toLocaleDateString('pt-BR');
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  let mensagem = `🛒 *NOVO PEDIDO - ${mercado.nome}*\n`;
  mensagem += `📅 Data: ${data} às ${hora}\n\n`;
  mensagem += `*ITENS DO PEDIDO:*\n`;
  mensagem += `━━━━━━━━━━━━━━━━━━━\n`;

  let total = 0;
  itens.forEach((item, index) => {
    const preco = item.precoPromocional || item.preco;
    const subtotal = preco * item.quantidade;
    total += subtotal;
    mensagem += `${index + 1}. ${item.nome}\n`;
    mensagem += `   Qtd: ${item.quantidade}x ${formatarMoeda(preco)} = ${formatarMoeda(subtotal)}\n`;
    if (item.precoPromocional) {
      mensagem += `   ✅ *PROMOÇÃO*\n`;
    }
    mensagem += `\n`;
  });

  mensagem += `━━━━━━━━━━━━━━━━━━━\n`;
  mensagem += `*TOTAL: ${formatarMoeda(total)}*\n\n`;
  mensagem += `💳 Forma de pagamento: A combinar\n`;
  mensagem += `📍 Endereço de entrega: *INFORMAR*\n\n`;
  mensagem += `Aguardo confirmação! Obrigado! 😊`;

  return mensagem;
}

/**
 * Gera link do WhatsApp com mensagem
 * @param {string} telefone - Número com DDD
 * @param {string} mensagem - Mensagem formatada
 * @returns {string} Link do WhatsApp
 */
function gerarLinkWhatsApp(telefone, mensagem) {
  const numero = telefone.replace(/\D/g, '');
  const texto = encodeURIComponent(mensagem);
  return `https://wa.me/${numero}?text=${texto}`;
}

/**
 * Valida formulário
 * @param {HTMLFormElement} form - Formulário
 * @returns {boolean} True se válido
 */
function validarFormulario(form) {
  let valido = true;
  const campos = form.querySelectorAll('[required]');

  campos.forEach(campo => {
    const grupo = campo.closest('.form-group');
    const erroMsg = grupo?.querySelector('.form-error-msg');

    if (!campo.value.trim()) {
      campo.classList.add('form-input-error');
      if (erroMsg) erroMsg.classList.remove('hidden');
      valido = false;
    } else {
      campo.classList.remove('form-input-error');
      if (erroMsg) erroMsg.classList.add('hidden');
    }

    // Validação de email
    if (campo.type === 'email' && campo.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(campo.value)) {
        campo.classList.add('form-input-error');
        valido = false;
      }
    }
  });

  return valido;
}

/**
 * Animação de entrada com Intersection Observer
 * @param {string} selector - Seletor CSS
 * @param {string} animationClass - Classe de animação
 */
function animarAoScroll(selector = '.animate-on-scroll', animationClass = 'animate-fade-in') {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add(animationClass);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(selector).forEach(el => observer.observe(el));
}

/**
 * Mostra toast notification
 * @param {string} mensagem - Mensagem a exibir
 * @param {string} tipo - Tipo: success, error, warning, info
 * @param {number} duracao - Duração em ms
 */
function mostrarToast(mensagem, tipo = 'success', duracao = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icones = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${tipo}`;
  toast.innerHTML = `
    <span>${icones[tipo] || '✅'}</span>
    <span>${mensagem}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, duracao);
}

/**
 * Copia texto para clipboard
 * @param {string} texto - Texto a copiar
 */
async function copiarParaClipboard(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrarToast('Copiado para a área de transferência!', 'success');
  } catch (err) {
    // Fallback para navegadores antigos
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    mostrarToast('Copiado para a área de transferência!', 'success');
  }
}

/**
 * Formata preço para input
 * @param {string} valor - Valor digitado
 * @returns {string} Valor formatado
 */
function formatarPrecoInput(valor) {
  valor = valor.replace(/\D/g, '');
  valor = (parseInt(valor) / 100).toFixed(2);
  return valor.replace('.', ',');
}

/**
 * Converte preço formatado para número
 * @param {string} valor - Valor formatado (ex: "9,99")
 * @returns {number} Valor numérico
 */
function converterPrecoParaNumero(valor) {
  return parseFloat(valor.replace(/\./g, '').replace(',', '.'));
}

// Exporta funções para uso global
window.MiniMercadoUtils = {
  formatarMoeda,
  debounce,
  throttle,
  gerarSlug,
  truncarTexto,
  calcularDesconto,
  verificarHorarioFuncionamento,
  gerarMensagemWhatsApp,
  gerarLinkWhatsApp,
  validarFormulario,
  animarAoScroll,
  mostrarToast,
  copiarParaClipboard,
  formatarPrecoInput,
  converterPrecoParaNumero
};
