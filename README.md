# HireFlow AI — Recruitment Management System

A full-stack recruitment workspace with the original dashboard UI retained, a modular React frontend, Express REST API and MongoDB persistence.

## Features
- **Jobs CRUD:** create, read, update and delete job openings through REST API calls.
- **Candidates CRUD:** create, read, update and delete candidate records; search and filter by hiring stage.
- **Live dashboard:** statistics, hiring pipeline and recent applicants are calculated from MongoDB API responses.
- **CSV import:** preview, clean, validate and import candidate rows; duplicate emails are skipped.
- **AI assistant:** answers questions using current database records; Gemini is optional. Without a key, a basic local fallback is used.
- **Approval workflow:** AI can propose a stage change, but the database is only updated after a human approves it.
- **Policy upload:** PDF/TXT text extraction for assistant context.

## Project structure

```text
hireflow-ai/
├── backend/
│   ├── server.js                    # Application entry point / composition root
│   ├── src/
│   │   ├── config/                  # Database connection and policy store
│   │   ├── middleware/              # Central error and 404 handlers
│   │   ├── models/                  # One Mongoose model per domain
│   │   ├── routes/                  # REST endpoints grouped by resource
│   │   └── utils/                   # Validation and async route utilities
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                     # HTTP client / backend communication
│   │   ├── components/              # Reusable UI components
│   │   ├── constants/               # Hiring stages and form defaults
│   │   ├── utils/                   # Formatting and normalization helpers
│   │   ├── App.jsx                  # Page composition and UI state
│   │   ├── main.jsx
│   │   └── styles.css
│   └── package.json
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── HireFlow-AI.postman_collection.json
├── sample-candidates-messy.csv
├── DECISIONS.md
└── package.json
```

### Architecture conventions
- **Frontend:** UI components, constants, formatting helpers, and HTTP communication are separated by responsibility. `App.jsx` composes screens and coordinates page-level state.
- **Backend:** `server.js` wires middleware, routes, and database startup. REST resources have separate route modules; database schemas are separated by domain; validation and error handling are centralized.
- **Data flow:** React → API client → Express route → Mongoose model → MongoDB. API responses return to the UI, which refreshes state from persisted records.

## Requirements
- Node.js 20 or newer
- MongoDB local service or MongoDB Atlas connection string

## Run locally

1. Extract the ZIP and open the project folder in VS Code.
2. Create `backend/.env` by copying `backend/.env.example`.
3. Set `MONGODB_URI` in `backend/.env`. For local MongoDB, the default is:
   `mongodb://127.0.0.1:27017/hireflow_ai`
4. Optional: add a Gemini API key as `GEMINI_API_KEY` to enable Gemini-generated assistant responses.
5. From the project root, run:

   ```bash
   npm install
   npm run install:all
   npm run dev
   ```

6. Open the frontend at `http://localhost:5173`. The API runs at `http://localhost:8080`.

If your backend is hosted elsewhere, create `frontend/.env` from `frontend/.env.example` and set `VITE_API_URL` to your API base URL, for example `https://your-api-domain.com/api`, then restart Vite.

## CRUD workflow in the UI

- Open **Jobs** → **New job** to create. Use **Edit** to update and the trash icon to delete.
- Open **Candidates** → **Add candidate** to create. Use **Edit**, the stage selector, or the trash icon to update/delete.
- Changes are sent to Express endpoints and persisted in MongoDB. Refreshing the browser loads the saved database records again.
- The **Load demo data** button is optional and inserts sample records only when they do not already exist. It is not required for CRUD and does not represent live external candidate data.

## API reference

See [`docs/API.md`](docs/API.md) for all endpoints and cURL examples. Import `docs/HireFlow-AI.postman_collection.json` into Postman to test the API. Health endpoint: `GET http://localhost:8080/api/health`.

## Important data note

The application uses live API requests between the frontend and its own Express/MongoDB backend. It does not connect to an external job board or fetch real candidate profiles from the internet. Candidate data must be entered manually or imported from CSV. The demo seed endpoint only creates clearly labelled sample records.

## Before submission
- Start MongoDB and run the app locally.
- Test create, edit, stage update and delete for both jobs and candidates.
- Test API requests from the Postman collection.
- Keep `.env` files private; never commit API keys or database credentials.
