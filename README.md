<h1 align="center">Quiz App</h1>

<p align="center">
  Aplicativo de quiz para Android, iOS e web, feito com React Native e Expo.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white">
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-20232A?logo=react">
  <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white">
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-8257E5">
</p>

<p align="center">
  <img alt="Tela inicial com média de acertos e quizzes recentes" src="docs/home.jpg" width="250">
  &nbsp;
  <img alt="Tela de pergunta com navegação e cronômetro" src="docs/quiz.jpg" width="250">
  &nbsp;
  <img alt="Tela de resultado no tema escuro" src="docs/resultado.jpg" width="250">
</p>

## Funcionalidades

- Conta com e-mail e senha, e progresso separado para cada pessoa
- 5 quizzes com 10 perguntas cada: Literatura, Idiomas, Tecnologia, Esportes e Música
- Tela de detalhes com número de perguntas, pontos e duração
- Cronômetro e barra de progresso durante o quiz
- Navegação livre entre as perguntas, com troca de resposta até finalizar
- Resultado no final, com nota, tempo e revisão de cada resposta
- Progresso salvo na conta: dá para sair no meio e continuar depois, até em outro aparelho
- Sem internet no meio do quiz, as respostas ficam no aparelho e são enviadas quando a conexão volta
- Histórico de notas e média de acertos
- Avaliação dos quizzes com estrelas e nota média de todos os usuários
- Área de administração para criar, editar e apagar quizzes e ver os usuários
- Tema claro, escuro ou automático, com a escolha salva no aparelho
- API própria, que guarda os quizzes e corrige as respostas no servidor

## Tecnologias

- [Expo](https://expo.dev/)
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [React Navigation](https://reactnavigation.org/)
- [Fastify](https://fastify.dev/), na API
- [PostgreSQL](https://www.postgresql.org/), no banco de dados (embutido com [PGlite](https://pglite.dev/) no desenvolvimento)

## Como executar

Você precisa do [Node.js](https://nodejs.org/) 22.18+ ou 24.3+ e, para abrir no celular, do app [Expo Go](https://expo.dev/go).

```bash
git clone https://github.com/nicolaslbraga/quiz-app.git
cd quiz-app
npm install
npm --prefix api install
```

O app e a API rodam ao mesmo tempo, cada um em um terminal:

```bash
npm run api
```

```bash
npx expo start
```

Não é preciso instalar um banco de dados. Na primeira vez, a API cria um banco embutido em `api/.data` e cadastra os quizzes.

Depois, escolha onde abrir:

- **Celular:** leia o QR code com o Expo Go (Android) ou com a câmera (iPhone)
- **Navegador:** aperte `w` no terminal

## API

| Rota | O que faz |
| --- | --- |
| `POST /api/auth/register` | Cria uma conta e já entra nela |
| `POST /api/auth/login` | Entra com e-mail e senha |
| `GET /api/auth/me` | Devolve os dados de quem está logado |
| `POST /api/auth/forgot-password` | Envia por e-mail um código para criar uma nova senha |
| `POST /api/auth/reset-password` | Cria a nova senha com o código e já entra na conta |
| `POST /api/auth/email` | Muda o e-mail, com a senha atual |
| `POST /api/auth/password` | Muda a senha e encerra as outras sessões |
| `POST /api/auth/logout` | Encerra a sessão |
| `GET /api/quizzes` | Lista os quizzes, sem as respostas certas |
| `POST /api/quizzes/:id/submissions` | Corrige as respostas e salva o resultado no histórico |
| `PUT /api/quizzes/:id/attempt` | Salva o quiz em andamento |
| `DELETE /api/quizzes/:id/attempt` | Descarta o quiz em andamento |
| `PUT /api/quizzes/:id/rating` | Avalia o quiz, de 1 a 5 |
| `GET /api/admin/quizzes/:id` | Devolve um quiz com as respostas certas, só para administradores |
| `POST /api/admin/quizzes` | Cria um quiz, só para administradores |
| `PUT /api/admin/quizzes/:id` | Edita um quiz, só para administradores |
| `DELETE /api/admin/quizzes/:id` | Apaga um quiz e o histórico dele, só para administradores |
| `POST /api/admin/svg` | Confere e limpa o SVG do visual de um quiz, só para administradores |
| `GET /api/users` | Lista as contas, só para administradores |
| `GET /api/progress` | Devolve histórico, avaliações e quizzes em andamento |
| `DELETE /api/progress` | Apaga todo o progresso |

As rotas de quizzes, `progress`, `users`, `admin`, `me`, `email` e `password` exigem login, com o cabeçalho `Authorization: Bearer <token>`. O banco guarda só o hash das senhas e dos tokens, e a sessão dura 30 dias.

As configurações são opcionais e estão em [`api/.env.example`](api/.env.example). Para usar um PostgreSQL de verdade, defina `DATABASE_URL`.

Para enviar os e-mails de recuperação de senha, defina `SMTP_URL`. Sem ele, o código aparece no terminal da API.

Na primeira vez, a API cria um administrador e mostra o e-mail e a senha no terminal. Para escolher os dois, defina `ADMIN_EMAIL` e `ADMIN_PASSWORD` antes.

Para rodar os testes da API:

```bash
npm --prefix api test
```

## Estrutura do projeto

```
├── App.tsx          # Fontes e navegação
├── api/             # API e banco de dados
│   ├── migrations/  # Tabelas do banco (SQL)
│   ├── seed/        # Quizzes iniciais (JSON)
│   ├── src/         # Rotas e conexão com o banco
│   └── test/        # Testes automatizados
└── src/
    ├── api/         # Chamadas para a API
    ├── auth/        # Login e sessão
    ├── assets/      # Ícones e imagens
    ├── components/  # Componentes reutilizáveis
    ├── navigation/  # Abas e tipos das rotas
    ├── progress/    # Progresso da conta e envio das respostas
    ├── quizzes/     # Quizzes carregados da API
    ├── screens/     # Telas: Login, cadastro, senha, Home, History, Settings, Details, Quiz, Result e Admin
    ├── theme/       # Cores, fontes e tema claro/escuro
    └── utils/       # Funções auxiliares
```

## Próximos passos

- [x] Salvar as respostas no aparelho
- [x] Mostrar o progresso real do usuário
- [x] Criar a API com banco de dados
- [x] Criar contas e login
- [x] Salvar o progresso na conta
- [x] Criar a área de administração
- [ ] Criar testes automatizados do app

## Licença

Distribuído sob a [licença MIT](https://opensource.org/license/mit).
