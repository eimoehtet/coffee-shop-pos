# Coffee Shop POS

A point of sale app with a React frontend and Rails API, maintained in one repository.

## Project layout

- [`frontend/`](frontend/) — Vite, React, and TypeScript app
- [`backend/`](backend/) — Rails API and SQLite database

## Run locally

Start the API in one terminal:

```sh
cd backend
bundle install
bin/rails db:prepare
bin/rails db:seed
bin/rails server -p 3000
```

Start the frontend in another terminal:

```sh
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:3000` by default. See [`backend/README.md`](backend/README.md) for API endpoints and configuration.
