# 🚀 ShopElegance - Sistema de E-commerce Completo

Sistema de vendas online com interface moderna React + API FastAPI integradas.

## 📁 Estrutura do Projeto

```
projeto/
├── backend/           # API FastAPI
│   ├── main.py       # Servidor principal
│   ├── requirements.txt
│   ├── start.sh      # Script de inicialização
│   └── README.md
├── src/              # Frontend React
│   ├── components/   # Componentes da interface
│   ├── hooks/        # Hooks personalizados
│   ├── lib/          # Cliente da API
│   └── pages/        # Páginas
└── .env.example      # Variáveis de ambiente
```

## 🔧 Instalação e Configuração

### 1. Backend (API FastAPI)

```bash
# Entrar na pasta do backend
cd backend

# Dar permissão ao script (Linux/Mac)
chmod +x start.sh

# Executar o script de instalação
./start.sh
```

**Ou instalação manual:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend (React)

```bash
# Criar arquivo de configuração
cp .env.example .env

# Instalar dependências (se necessário)
npm install

# Iniciar desenvolvimento
npm run dev
```

## 🌐 URLs de Acesso

- **Frontend**: http://localhost:5173
- **API Backend**: http://localhost:8000
- **Documentação da API**: http://localhost:8000/docs

## 🎯 Funcionalidades Implementadas

### ✅ Frontend React
- 🎨 Interface moderna com Tailwind CSS
- 🛒 Carrinho de compras com persistência
- 🔐 Sistema de login/registro
- 📱 Design responsivo
- 🎪 Modais de produto com detalhes
- 📦 Histórico de pedidos
- 🌈 Tema com cores vibrantes
- ⚡ Animações suaves

### ✅ Backend FastAPI
- 🔒 Autenticação JWT
- 👤 Cadastro e login de usuários
- 📊 CRUD completo de pedidos
- 🗄️ Banco SQLite
- 🔐 Senhas criptografadas
- 📝 Documentação automática (Swagger)
- 🌐 CORS habilitado

## 🔑 Endpoints da API

### Autenticação
- `POST /auth/register` - Criar conta
- `POST /auth/login` - Login (retorna JWT token)

### Pedidos
- `GET /orders` - Listar pedidos do usuário
- `POST /orders` - Criar novo pedido
- `PUT /orders/{id}` - Atualizar status do pedido
- `DELETE /orders/{id}` - Deletar pedido

### Utilitários
- `GET /health` - Status da API

## 💡 Como Usar

1. **Inicie o backend** primeiro (porta 8000)
2. **Inicie o frontend** (porta 5173)
3. **Acesse** http://localhost:5173
4. **Crie uma conta** ou faça login
5. **Adicione produtos** ao carrinho
6. **Finalize pedidos** com API real
7. **Visualize histórico** na seção "Meus Pedidos"

## 🔄 Fluxo de Integração

1. **Produtos**: Vem da FakeStore API (mock)
2. **Carrinho**: Armazenado localmente + enviado para API
3. **Usuários**: Gerenciados pela API FastAPI
4. **Pedidos**: Persistidos no banco SQLite
5. **Autenticação**: JWT tokens com refresh automático

## 🛠️ Configurações Avançadas

### Variáveis de Ambiente (.env)
```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=ShopElegance
```

### Usuário Administrador
Para criar admin, use `is_admin: true` no registro via API.

## 🔍 Debugging

### Verificar se a API está funcionando:
```bash
curl http://localhost:8000/health
```

### Logs do Frontend:
Abra as ferramentas de desenvolvedor do navegador.

### Logs do Backend:
Visíveis no terminal onde rodou `uvicorn`.

## 📈 Próximos Passos

- [ ] Deploy em produção
- [ ] Pagamentos com Stripe
- [ ] Upload de imagens
- [ ] Dashboard administrativo
- [ ] Notificações push
- [ ] Cache Redis

## 🆘 Problemas Comuns

**Erro de CORS**: Verifique se a API está rodando na porta 8000.
**Erro de autenticação**: Verifique se o token JWT está sendo salvo.
**Erro de conexão**: Confirme que ambos os serviços estão rodando.

---

## 🎉 Sistema Pronto!

Agora você tem um e-commerce completo com:
- ✅ Interface moderna e responsiva
- ✅ API robusta e segura  
- ✅ Autenticação real
- ✅ Persistência de dados
- ✅ Histórico de pedidos
- ✅ Documentação completa

**Acesse http://localhost:5173 e comece a usar! 🚀**