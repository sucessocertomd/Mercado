# 🛒 Mini Mercado - Site Completo

Site profissional para mini mercado, desenvolvido com HTML5, CSS3 e JavaScript vanilla.

## 📁 Estrutura do Projeto

```
mini-mercado/
├── index.html              # Página Inicial
├── produtos.html           # Catálogo de Produtos
├── ofertas.html            # Ofertas da Semana
├── contato.html            # Contato e Localização
├── admin.html              # Painel Administrativo
├── css/
│   ├── variables.css       # Variáveis de Design
│   ├── reset.css           # Reset CSS
│   ├── base.css            # Estilos Base
│   ├── layout.css          # Layout e Grid
│   ├── components.css      # Componentes
│   └── pages.css           # Estilos de Páginas
├── js/
│   ├── utils.js            # Utilitários
│   ├── storage.js          # Gerenciamento de Dados
│   ├── app.js              # App Principal
│   ├── produtos.js         # Lógica do Catálogo
│   ├── ofertas.js          # Lógica de Ofertas
│   ├── contato.js          # Lógica de Contato
│   └── admin.js            # Painel Admin
├── data/
│   └── produtos.json       # Banco de Dados
└── assets/
    ├── images/             # Imagens dos Produtos
    └── icons/              # Ícones SVG
```

## 🚀 Como Usar

### 1. Abrir o Site
Basta abrir o arquivo `index.html` em qualquer navegador moderno.

### 2. Personalizar Dados
Edite o arquivo `data/produtos.json` para:
- Alterar nome do mercado
- Adicionar/remover produtos
- Modificar preços
- Atualizar informações de contato

### 3. Painel Administrativo
Acesse `admin.html` para gerenciar produtos via interface:
- **Senha padrão:** `admin123`
- Adicionar, editar e excluir produtos
- Exportar/importar backup de dados

## ✨ Funcionalidades

### Páginas
- **🏠 Início** - Hero, categorias, ofertas em destaque, sobre o mercado
- **📦 Produtos** - Catálogo completo com busca, filtros e ordenação
- **🔥 Ofertas** - Página dedicada às promoções
- **📍 Contato** - Mapa, formulário, horário de funcionamento
- **🔐 Admin** - Painel de gerenciamento de produtos

### Recursos
- ✅ Design responsivo (mobile-first)
- ✅ Carrinho de compras com pedido via WhatsApp
- ✅ Busca em tempo real
- ✅ Filtros por categoria e faixa de preço
- ✅ Animações suaves
- ✅ Modo offline (dados em localStorage)
- ✅ SEO otimizado (Schema.org)
- ✅ Acessibilidade (ARIA, navegação por teclado)

## 🎨 Personalização

### Cores
Edite `css/variables.css`:
```css
--cor-primaria: #2d7a3e;    /* Verde principal */
--cor-secundaria: #f4a261;   /* Laranja */
--cor-destaque: #e63946;     /* Vermelho ofertas */
```

### Produtos
Adicione produtos em `data/produtos.json`:
```json
{
  "id": 25,
  "nome": "Novo Produto",
  "categoria": "mercearia",
  "preco": 9.99,
  "precoPromocional": 7.99,
  "emOferta": true,
  "imagem": "assets/images/produtos/mercearia/novo.jpg",
  "descricao": "Descrição do produto",
  "disponivel": true
}
```

## 📱 Compatibilidade

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Android Browser
- iOS Safari

## 📄 Licença

Projeto livre para uso comercial e pessoal.

---

**Desenvolvido com ❤️ para mini mercados**
