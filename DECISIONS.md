# Technical Decisions

1. **One focused product:** HireFlow AI combines candidate/job CRUD, an AI assistant and approval-based updates in one application.
2. **MERN-style stack:** React/Vite, Express and MongoDB keep the implementation approachable and suitable for a live code walkthrough.
3. **Preview-first CSV import:** Data is normalized and validated before import. Duplicate email addresses are skipped and invalid rows are reported rather than silently accepted.
4. **Grounded AI:** The server retrieves current job/candidate records and uploaded policy text before calling the LLM. The model is instructed to cite the available source context and admit uncertainty.
5. **Human-in-the-loop writes:** AI can only create a pending action. A separate approval endpoint validates the candidate and allowed stage before updating MongoDB. The chat endpoint never directly mutates candidate data.
6. **Secrets:** API keys and database URLs are stored in environment variables and excluded from Git.

Update this file if your final implementation differs.
