# DistroManager

Este projeto é uma app web para gerir lançamentos de música.

A ideia é ter um bot com AI que ajuda a criar releases, editar dados, apagar releases, ver calendário e criar campanhas/plano de promoção para um lançamento.

O projeto tem:

- frontend em React + Tailwind
- backend em Node.js + Express
- base de dados MySQL
- integração com Gemini API
- login com utilizadores e admin
- chat com streaming
- dashboard, releases, calendário, campanhas e definições

## Links

- Autor do Projeto: https://github.com/antoniocfigueira
- Repositório Projeto: https://github.com/antoniocfigueira/distromanager

## Como iniciar

Instalar dependências:

```bash
npm install
```

No MySQL Workbench, correr o script:

```txt
backend/schema.sql
```

Criar um ficheiro `.env` na raiz do projeto:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=a_tua_password
DB_NAME=releasebot
JWT_SECRET=uma_chave_qualquer
GEMINI_API_KEY=a_tua_chave_gemini
```

Iniciar o backend:

```bash
npm run server
```

Iniciar o frontend:

```bash
npm run dev
```

Depois abrir:

```txt
http://localhost:5173
```
