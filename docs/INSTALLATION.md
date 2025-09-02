# EBD Management System - Guia de Instalação e Configuração

## 🚀 Visão Geral

O EBD Management System é um sistema completo para gerenciamento da Escola Bíblica Dominical, composto por:
- **Backend API**: Node.js com Fastify
- **Frontend Web**: React.js para secretárias
- **Mobile App**: React Native para professores
- **Banco de Dados**: PostgreSQL
- **Tempo Real**: Socket.IO

## 📋 Pré-requisitos

### Software Necessário
- Node.js 18+ (https://nodejs.org/)
- PostgreSQL 14+ (https://www.postgresql.org/)
- Git (https://git-scm.com/)
- Expo CLI (para mobile): `npm install -g @expo/cli`

### Para Mobile (Opcional)
- Android Studio (para Android)
- Xcode (para iOS - apenas macOS)

## 🔧 Instalação

### 1. Clone o Repositório
```bash
git clone <repository-url>
cd EBD
```

### 2. Configurar Banco de Dados

1. Instale o PostgreSQL
2. Crie um banco de dados:
```sql
CREATE DATABASE ebd_database;
CREATE USER ebd_user WITH ENCRYPTED PASSWORD 'ebd_password';
GRANT ALL PRIVILEGES ON DATABASE ebd_database TO ebd_user;
```

### 3. Backend (API)

```bash
cd backend
npm install
```

Copie e configure o arquivo de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env`:
```
DATABASE_URL=postgresql://ebd_user:ebd_password@localhost:5432/ebd_database
JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
```

Execute as migrações:
```bash
npm run db:generate
npm run db:migrate
```

Inicie o servidor:
```bash
npm run dev
```

### 4. Frontend Web

```bash
cd frontend
npm install
npm run dev
```

A aplicação web estará disponível em: http://localhost:3001

### 5. Mobile App

```bash
cd mobile
npm install
npx expo start
```

## 👥 Primeiro Uso

### 1. Criar Usuário Administrador

Use um cliente REST (Postman, Insomnia) ou curl para criar o primeiro usuário:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Administrador",
    "email": "admin@ebd.com",
    "role": "admin",
    "password": "admin123"
  }'
```

### 2. Login na Aplicação Web

1. Acesse http://localhost:3001
2. Use as credenciais: admin@ebd.com / admin123
3. Crie professores e secretárias
4. Configure as turmas

### 3. Login no App Mobile

1. Abra o app mobile no Expo Go
2. Use as credenciais de um professor
3. Comece a gerenciar turmas e frequência

## 🎯 Funcionalidades Principais

### Mobile App (Professores)
- ✅ Login de professores
- ✅ Visualizar turmas atribuídas
- ✅ Registrar frequência dos alunos
- ✅ Sistema de pontos (bíblia = +5 pts, presença = +5 pts)
- ✅ Controle de visitantes e ofertas
- ✅ Perfil do professor
- 🔄 Adicionar/editar alunos (em desenvolvimento)
- 🔄 Relatórios (em desenvolvimento)

### Web App (Secretárias)
- ✅ Dashboard com estatísticas em tempo real
- ✅ Autenticação e autorização
- ✅ Layout responsivo com Tailwind CSS
- ✅ Integração com Socket.IO para updates em tempo real
- 🔄 Gerenciamento de turmas (em desenvolvimento)
- 🔄 Gerenciamento de alunos (em desenvolvimento)
- 🔄 Relatórios completos (em desenvolvimento)
- 🔄 Gerenciamento de usuários (em desenvolvimento)

### Backend API
- ✅ Autenticação JWT com refresh tokens
- ✅ Autorização baseada em roles (admin, secretary, teacher)
- ✅ CRUD completo para turmas, alunos e frequência
- ✅ Sistema de pontos automático
- ✅ Socket.IO para tempo real
- ✅ Validação com Zod
- ✅ ORM com Drizzle
- ✅ Documentação automática

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro
- `POST /api/auth/refresh` - Renovar token
- `GET /api/auth/me` - Usuário atual

### Turmas
- `GET /api/classes` - Listar turmas
- `POST /api/classes` - Criar turma
- `GET /api/classes/:id` - Detalhes da turma
- `GET /api/classes/my/classes` - Turmas do professor

### Alunos
- `GET /api/students` - Listar alunos
- `POST /api/students` - Criar aluno
- `GET /api/students/class/:classId` - Alunos da turma
- `GET /api/students/ranking/points` - Ranking de pontos

### Frequência
- `POST /api/attendance` - Registrar frequência
- `GET /api/attendance` - Listar frequências
- `GET /api/attendance/stats/summary` - Estatísticas

## 🔄 Fluxo de Trabalho

### 1. Configuração Inicial (Admin/Secretária)
1. Login na aplicação web
2. Cadastrar professores
3. Criar turmas e atribuir professores
4. Cadastrar alunos nas turmas

### 2. Uso Diário (Professor)
1. Login no app mobile
2. Selecionar turma
3. Registrar frequência:
   - Marcar alunos presentes
   - Indicar quem trouxe bíblia (+5 pontos)
   - Indicar quem trouxe revista
   - Registrar visitantes
   - Registrar valor da oferta
4. Salvar frequência (sincroniza em tempo real)

### 3. Acompanhamento (Secretária)
1. Visualizar dashboard em tempo real
2. Acompanhar frequências sendo registradas
3. Gerar relatórios
4. Monitorar estatísticas

## 🛠️ Desenvolvimento

### Estrutura do Projeto
```
EBD/
├── backend/          # API Node.js
│   ├── src/
│   │   ├── db/       # Schema e conexão
│   │   ├── routes/   # Rotas da API
│   │   ├── services/ # Lógica de negócio
│   │   ├── types/    # Validações Zod
│   │   └── utils/    # Utilitários
├── frontend/         # Web App React
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/    # Zustand
│   │   └── types/
├── mobile/           # React Native
│   ├── src/
│   │   ├── screens/
│   │   ├── navigation/
│   │   ├── services/
│   │   └── store/
└── docs/             # Documentação
```

### Scripts Úteis

#### Backend
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run start        # Executar produção
npm run db:generate  # Gerar migrações
npm run db:migrate   # Executar migrações
npm run db:studio    # Interface visual do DB
```

#### Frontend
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview da build
```

#### Mobile
```bash
npx expo start       # Iniciar desenvolvimento
npx expo start --android  # Android apenas
npx expo start --ios      # iOS apenas
```

## 📱 Testando o Sistema

### 1. Teste Básico de Integração
1. Inicie o backend: `cd backend && npm run dev`
2. Inicie o frontend: `cd frontend && npm run dev`
3. Inicie o mobile: `cd mobile && npx expo start`
4. Crie usuários via API
5. Teste login em ambas as aplicações
6. Registre uma frequência no mobile
7. Verifique se aparece no dashboard web

### 2. Teste de Tempo Real
1. Abra o dashboard web
2. Registre frequência no mobile
3. Observe as atualizações automáticas no dashboard

## 🚀 Deploy em Produção

### Backend
1. Configure variáveis de ambiente de produção
2. Use um serviço como Railway, Heroku, ou VPS
3. Configure PostgreSQL em produção
4. Configure CORS para domínios de produção

### Frontend Web
1. Build: `npm run build`
2. Deploy estático: Vercel, Netlify, ou servidor web
3. Configure variáveis de ambiente para API

### Mobile
1. Build com Expo: `expo build`
2. Publique na Play Store/App Store
3. Configure URLs de produção

## 🔧 Problemas Comuns

### Erro de Conexão com Banco
- Verifique se PostgreSQL está rodando
- Confirme credenciais no `.env`
- Teste conexão: `psql -U ebd_user -d ebd_database`

### Erro de CORS
- Configure CORS no backend para permitir frontend
- Verifique URLs no `.env`

### Mobile não conecta com API
- No Android Emulator use `10.0.2.2:3000`
- No iOS Simulator use `localhost:3000`
- Em dispositivo físico use IP da máquina

### Socket.IO não funciona
- Verifique se as URLs estão corretas
- Confirme se o token JWT está sendo enviado
- Verifique logs do servidor

## 🎯 Próximos Passos

### Alta Prioridade
1. Completar telas de gerenciamento no web
2. Implementar relatórios detalhados
3. Adicionar persistência offline no mobile
4. Melhorar validações e tratamento de erros

### Média Prioridade
1. Notificações push
2. Backup automático
3. Integração com WhatsApp
4. Exportação de relatórios PDF

### Baixa Prioridade
1. Sistema de lições
2. Calendário de eventos
3. Gamificação avançada
4. Analytics avançado

## 📞 Suporte

Para suporte técnico:
1. Verifique a documentação
2. Consulte os logs do servidor
3. Abra um issue no GitHub
4. Entre em contato com o desenvolvedor

---

**Versão**: 1.0.0  
**Última atualização**: 02/09/2025