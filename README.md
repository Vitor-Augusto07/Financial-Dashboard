# Financial Dashboard

Um dashboard financeiro pessoal desenvolvido para auxiliar no controle de despesas e visualização de dados financeiros. Este projeto utiliza tecnologias modernas web empacotadas em um aplicativo desktop com Electron.

## 🚀 Tecnologias Utilizadas

Este projeto foi construído com as seguintes tecnologias:

- **Frontend:** [Vue.js 3](https://vuejs.org/) + [Vite](https://vitejs.dev/)
- **Estilização:** [TailwindCSS](https://tailwindcss.com/)
- **Desktop Framework:** [Electron](https://www.electronjs.org/)
- **Gerenciamento de Estado:** [Pinia](https://pinia.vuejs.org/)
- **Visualização de Dados:** [Chart.js](https://www.chartjs.org/) e [vue-chartjs](https://github.com/apertureless/vue-chartjs)
- **Backend / API:** Node.js com [Express](https://expressjs.com/)
- **Banco de Dados:** SQLite (via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3))

## 📦 Instalação

Certifique-se de ter o Node.js instalado em sua máquina.

1. Clone o repositório:
   ```bash
   git clone https://github.com/Vitor-Augusto07/Financial-Dashboard.git
   ```

2. Entre no diretório do projeto:
   ```bash
   cd Financial-Dashboard
   ```

3. Instale as dependências:
   ```bash
   npm install
   ```

## 🛠️ Como Executar

### Modo de Desenvolvimento (Electron)
Para rodar o aplicativo desktop em modo de desenvolvimento (com Hot Reload):

```bash
npm run electron:dev
```

### Apenas Frontend (Web)
Para rodar apenas a interface web no navegador:

```bash
npm run dev
```

### Apenas Backend
Para rodar apenas o servidor backend:

```bash
npm run server
```

## 🏗️ Compilação (Build)

Para gerar o executável do aplicativo para o seu sistema operacional:

```bash
npm run electron:build
```
Isso criará os instaladores na pasta `dist_electron`.

---

## © Direitos Autorais

Todos os direitos reservados a **Vitor Augusto**.
Este código é proprietário e não deve ser distribuído, modificado ou utilizado sem autorização expressa do autor.
