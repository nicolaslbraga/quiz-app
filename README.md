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

- 5 quizzes com 10 perguntas cada: Literatura, Idiomas, Tecnologia, Esportes e Música
- Tela de detalhes com número de perguntas, pontos e duração
- Cronômetro e barra de progresso durante o quiz
- Navegação livre entre as perguntas, com troca de resposta até finalizar
- Resultado no final, com nota, tempo e revisão de cada resposta
- Progresso salvo no aparelho: dá para sair no meio e continuar depois
- Histórico de notas e média de acertos
- Avaliação dos quizzes com estrelas
- Tema claro, escuro ou automático, com a escolha salva no aparelho

## Tecnologias

- [Expo](https://expo.dev/) 
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [React Navigation](https://reactnavigation.org/)

## Como executar

Você precisa do [Node.js](https://nodejs.org/), para abrir no celular, do app [Expo Go](https://expo.dev/go).

```bash
git clone https://github.com/nicolaslbraga/quiz-app.git
cd quiz-app
npm install
npx expo start
```

Depois, escolha onde abrir:

- **Celular:** leia o QR code com o Expo Go (Android) ou com a câmera (iPhone)
- **Navegador:** aperte `w` no terminal


## Estrutura do projeto

```
├── App.tsx          # Fontes e navegação
├── data/            # Perguntas dos quizzes (JSON)
└── src/
    ├── assets/      # Ícones e imagens
    ├── components/  # Componentes reutilizáveis
    ├── navigation/  # Abas e tipos das rotas
    ├── progress/    # Progresso e histórico salvos no aparelho
    ├── screens/     # Telas: Home, History, Settings, Details, Quiz e Result
    ├── theme/       # Cores, fontes e tema claro/escuro
    └── utils/       # Funções auxiliares
```

## Próximos passos

O app ainda não tem backend: as perguntas ficam em um arquivo JSON, e o progresso fica salvo só no aparelho.

- [x] Salvar as respostas no aparelho
- [x] Mostrar o progresso real do usuário
- [ ] Avaliar e implementar um backend
- [ ] Criar testes automatizados

## Licença

Distribuído sob a [licença MIT](https://opensource.org/license/mit).
