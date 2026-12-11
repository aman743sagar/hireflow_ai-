# HireFlow AI — Architecture

## Request lifecycle
1. A screen calls the HTTP client in `frontend/src/api/httpClient.js`.
2. Express receives the request through route modules mounted in `backend/server.js`.
3. Route handlers validate input with `src/utils/validation.js`.
4. Mongoose domain models query or persist MongoDB records.
5. Central middleware formats errors; the frontend renders feedback and refreshes API data.

## Backend boundaries
| Folder | Responsibility |
|---|---|
| `src/config` | Infrastructure configuration and transient policy document context |
| `src/models` | MongoDB schemas, one model per business entity |
| `src/routes` | HTTP endpoints grouped by resource |
| `src/middleware` | Cross-cutting request/error behavior |
| `src/utils` | Reusable validation and async handler |

## Frontend boundaries
| Folder | Responsibility |
|---|---|
| `src/api` | HTTP transport and API error handling |
| `src/components` | Reusable presentation components |
| `src/constants` | Shared UI defaults and hiring stages |
| `src/utils` | Formatting and stage normalization |
| `App.jsx` | Page-level composition and interaction state |

## Notes
- Demo seed records are optional; CRUD does not depend on them.
- Candidate/job records are stored in MongoDB, not hard-coded in the UI.
- Gemini is optional and isolated behind the assistant API route.
