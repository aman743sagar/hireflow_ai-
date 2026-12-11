# HireFlow AI REST API

Base URL: `http://localhost:8080/api`

All request and response bodies use JSON unless an endpoint explicitly uses `multipart/form-data`.
MongoDB is the source of truth. The UI loads records from these endpoints; it does not use hard-coded candidate/job arrays.

## Health
- `GET /health` — API and MongoDB connection status.

## Jobs
- `GET /jobs` — list all jobs (newest first).
- `POST /jobs` — create a job. Body: `{ "title": "Frontend Developer", "department": "Engineering", "location": "Remote", "description": "...", "status": "Open" }`.
- `PATCH /jobs/:id` — update any supplied job fields (`title`, `department`, `location`, `description`, `status`).
- `DELETE /jobs/:id` — delete a job.

Allowed job statuses: `Open`, `On Hold`, `Closed`.

## Candidates
- `GET /candidates` — list candidates. Optional query params: `search`, `stage`.
- `POST /candidates` — create a candidate. Body: `{ "name": "Asha Rao", "email": "asha@example.com", "phone": "9876543210", "jobTitle": "Frontend Developer", "stage": "Applied", "availableFrom": "2026-12-20", "notes": "..." }`.
- `PATCH /candidates/:id` — update supplied candidate fields (`name`, `email`, `phone`, `jobTitle`, `stage`, `availableFrom`, `notes`).
- `DELETE /candidates/:id` — delete a candidate and their pending approval actions.
- `POST /candidates/import` — import normalized rows. Body: `{ "rows": [{ "name": "Asha Rao", "email": "asha@example.com" }] }`.

Allowed candidate stages: `Applied`, `Screening`, `Shortlisted`, `Interview`, `Selected`, `Rejected`.

## Other workspace endpoints
- `GET /actions` — list AI-proposed actions.
- `POST /actions/:id/approve` — approve a pending stage update.
- `POST /actions/:id/reject` — reject a pending stage update.
- `POST /assistant` — ask the assistant about live database records.
- `POST /policy` — upload a `.pdf` or `.txt` file using multipart field `policy`.
- `POST /seed` — insert sample records without overwriting existing records.

## Example cURL requests

```bash
# Create a job
curl -X POST http://localhost:8080/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"title":"Frontend Developer","department":"Engineering","location":"Remote","status":"Open"}'

# List jobs
curl http://localhost:8080/api/jobs

# Create a candidate
curl -X POST http://localhost:8080/api/candidates \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rao","email":"asha@example.com","jobTitle":"Frontend Developer","stage":"Applied"}'

# Filter candidates
curl "http://localhost:8080/api/candidates?stage=Applied&search=asha"

# Update a candidate (replace ID)
curl -X PATCH http://localhost:8080/api/candidates/REPLACE_WITH_ID \
  -H "Content-Type: application/json" \
  -d '{"stage":"Interview"}'

# Delete a candidate (replace ID)
curl -X DELETE http://localhost:8080/api/candidates/REPLACE_WITH_ID
```

Errors return JSON in the form `{ "message": "..." }` with an appropriate HTTP status code.
