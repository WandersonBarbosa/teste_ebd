# EBD Management System - Sistema de Gerenciamento da Escola Bíblica Dominical

Sistema completo para gerenciamento da Escola Bíblica Dominical com aplicativo mobile para professores e plataforma web para secretarias.

## 🚀 Características Principais

### 📱 Aplicativo Mobile (React Native)
- **Gerenciamento de Turmas**: Criação e organização de turmas
- **Controle de Professores e Alunos**: Cadastro e gestão completa
- **Registro de Frequência**: Controle de presença, ausências, ofertas
- **Rastreamento de Materiais**: Controle de bíblias e revistas
- **Sistema de Visitantes**: Registro de visitantes nas aulas
- **Sistema de Pontos**: Pontuação automática para alunos que trazem bíblia
- **Relatórios Completos**: Relatórios detalhados dos alunos
- **Histórico de Aulas**: Registro completo das aulas e participação

### 🌐 Plataforma Web (React.js)
- **Dashboard em Tempo Real**: Atualizações automáticas dos dados
- **Relatórios Completos**: Por turma, presença, ausências, materiais
- **Controle Administrativo**: Cadastro de turmas, alunos, professores e secretárias
- **Gestão de Contatos**: Cadastro de telefones para comunicação
- **Relatórios Especiais**: Aniversariantes, ranking de frequência
- **Estatísticas Gerais**: Totais e percentuais de todas as salas

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js**: Ambiente de execução JavaScript
- **Fastify**: Framework web rápido e eficiente
- **PostgreSQL**: Banco de dados relacional
- **Drizzle ORM**: ORM moderno para TypeScript
- **Zod**: Validação de esquemas
- **Socket.IO**: Comunicação em tempo real
- **JWT**: Autenticação e autorização

### Frontend Web
- **React.js**: Biblioteca para interfaces de usuário
- **Tailwind CSS**: Framework CSS utilitário
- **Socket.IO Client**: Cliente para comunicação em tempo real

### Mobile
- **React Native**: Framework para desenvolvimento mobile
- **Expo**: Plataforma para desenvolvimento React Native

## 📁 Estrutura do Projeto

```
EBD/
├── backend/          # API Node.js com Fastify
├── frontend/         # Aplicação web React.js
├── mobile/           # Aplicativo React Native
├── docs/             # Documentação
└── README.md         # Este arquivo
```

## 🔧 Configuração e Instalação

### Pré-requisitos
- Node.js 18+
- PostgreSQL 14+
- Git

### Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd EBD
```

2. **Configure o Backend**
```bash
cd backend
npm install
cp .env.example .env
# Configure as variáveis de ambiente
npm run dev
```

3. **Configure o Frontend Web**
```bash
cd frontend
npm install
npm start
```

4. **Configure o Mobile**
```bash
cd mobile
npm install
npx expo start
```

## 📊 Funcionalidades Detalhadas

### Sistema de Pontuação
- **+10 pontos**: Aluno presente com bíblia
- **+5 pontos**: Aluno presente sem bíblia
- **Ranking**: Sistema de classificação automático

### Relatórios Disponíveis
- **Por Turma**: Frequência, materiais, ofertas
- **Por Aluno**: Histórico completo, pontuação, frequência
- **Aniversariantes**: Lista mensal de aniversários
- **Visitantes**: Controle e acompanhamento de visitantes
- **Estatísticas Gerais**: Dashboard com métricas globais

### Funcionalidades em Tempo Real
- **Atualizações Automáticas**: Dados sincronizados entre mobile e web
- **Notificações**: Alertas para eventos importantes
- **Dashboard Live**: Métricas atualizadas instantaneamente

## 🔐 Tipos de Usuário

1. **Professor**: Acesso ao app mobile para gerenciar sua turma
2. **Secretária**: Acesso à plataforma web para administração geral
3. **Administrador**: Acesso completo a todas as funcionalidades

## 📈 Próximas Funcionalidades

- [ ] Notificações push
- [ ] Backup automático
- [ ] Integração com WhatsApp
- [ ] Relatórios em PDF
- [ ] Sistema de lições
- [ ] Calendário de eventos

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte e dúvidas, entre em contato através dos issues do GitHub.