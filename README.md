# 🛒 Interface de Compras + Dashboard Financeiro (React)

Este projeto foi desenvolvido como parte do **MVP de Back-End Avançado da PUC-Rio**.
Ele implementa a **Interface Front-End** do cenário 1, com integração ao **backend FastAPI**.

A aplicação combina uma **loja online** com autenticação, carrinho, pedidos e um **dashboard financeiro**.

---

## 🚀 Funcionalidades Principais

* 🛍️ **Loja Online** integrada à **Fake Store API** e/ou ao backend (`/external/products`).
* 🔑 **Autenticação JWT** (login e registro de usuários).
* 🛒 **Carrinho de Compras** com fluxo completo de adicionar, atualizar e remover itens.
* 📦 **Gestão de Pedidos** (POST/GET/PUT/DELETE).
* 📊 **Dashboard Financeiro** para análise de pedidos e gastos.

---

## 🏗️ Arquitetura

A solução está estruturada em dois componentes principais:

1. **Backend (FastAPI)**

   * Responsável pela autenticação, persistência de dados e rotas de pedidos/produtos.
   * Documentação automática disponível em `/docs` (Swagger UI).

2. **Frontend (React + Vite + Tailwind)**

   * Interface moderna e responsiva.
   * Comunicação com a API via `VITE_API_URL`.

---

## ⚙️ Como Rodar o Projeto

### 🔹 Com Docker (recomendado)

Na raiz de `project/`:

```bash
docker compose up --build
```

* **Frontend:** [http://localhost:5173](http://localhost:5173)
* **API:** [http://localhost:8000/docs](http://localhost:8000/docs)

> Obs: O `docker-compose.yml` já define a variável `VITE_API_URL` apontando para a API.

---

### 🔹 Sem Docker

1. **Rodar a API**

   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Rodar o Frontend**

   ```bash
   cd ..
   npm ci
   npm run dev
   ```

---

## 🌐 API Externa Utilizada

* **[Fake Store API](https://fakestoreapi.com)** — pública e gratuita (sem cadastro).
  Rotas utilizadas:

  * `/products`
  * `/products/categories`
  * `/products/{id}`

---

## 📂 Estrutura de Pastas (Frontend)

```
interface-frontend/
├── public/                     # Arquivos públicos acessíveis diretamente
│   ├── favicon.ico
│   └── robots.txt
│
├── src/                        # Código-fonte principal da aplicação
│   ├── assets/                 # Imagens de ilustração e banners
│   │   ├── cart-illustration.jpg
│   │   └── hero-banner.jpg
│   │
│   ├── components/             # Componentes reutilizáveis
│   │   ├── ui/                 # Biblioteca de UI (shadcn/ui)
│   │   ├── CartSheet.tsx
│   │   ├── CategoryFilter.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Header.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── LoginModal.tsx
│   │   ├── OrderHistory.tsx
│   │   ├── OrdersPage.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductCardSkeleton.tsx
│   │   ├── ProductDetailModal.tsx
│   │   ├── ProductGrid.tsx
│   │   └── RegisterModal.tsx
│   │
│   ├── context/                # Context API (estado global)
│   │   └── CartContext.tsx
│   │
│   ├── hooks/                  # Hooks personalizados
│   │   ├── use-mobile.tsx
│   │   ├── use-toast.ts
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   └── useProducts.ts
│   │
│   ├── images/                 # Imagens usadas no projeto
│   │   ├── fluxo.png
│   │   └── rialstore.png
│   │
│   ├── lib/                    # Funções utilitárias e API
│   │   ├── api.ts
│   │   └── utils.ts
│   │
│   ├── pages/                  # Páginas principais da aplicação
│   │   ├── Finance.tsx
│   │   ├── Index.tsx
│   │   ├── NotFound.tsx
│   │   └── Orders.tsx
│   │
│   ├── types/                  # Tipos TypeScript
│   │   └── assets.d.ts
│   │
│   ├── App.tsx                 # Componente raiz
│   ├── index.css               # Estilos globais
│   ├── main.tsx                # Ponto de entrada React
│   └── vite-env.d.ts           # Tipagens do Vite
│
├── bun.lockb                   # Lockfile Bun
├── components.json              # Configuração shadcn/ui
├── Dockerfile                  # Configuração para Docker
├── eslint.config.js            # Config ESLint
├── index.html                  # HTML principal
├── INSTALACAO.md               # Instruções adicionais
├── package-lock.json           # Lockfile NPM
├── package.json                # Dependências do projeto
├── postcss.config.js           # Configuração PostCSS
├── README.md                   # Documentação do projeto
├── tailwind.config.ts          # Configuração Tailwind
├── tsconfig.app.json           # Configuração TypeScript (app)
├── tsconfig.json               # Configuração TypeScript raiz
├── tsconfig.node.json          # Configuração TS para Node
└── vite.config.ts              # Configuração Vite

```

---

## 🛠️ Tecnologias Utilizadas

* **Frontend:** React, Vite, TypeScript, TailwindCSS, Shadcn UI
* **Infraestrutura:** Docker, Docker Compose
* **API Externa:** Fake Store API

## 👉 Fluxograma do Projeto
![Logo RialStore](src/images/fluxo.png)
