# RepairWise Frontend

React, TypeScript, and Vite frontend for the RepairWise API.

## Run locally

Requirements: Node.js 20 or newer and the RepairWise backend running on port 8000.

From the repository root, run:

```powershell
cd repairwise_frontend
npm install
copy .env.example .env
npm run dev
```

Vite prints the local URL, normally `http://127.0.0.1:5173`. The API base URL defaults to `http://localhost:8000` and can be changed in the local `.env` file.

Keep backend API keys in the backend environment, never in frontend files or committed source.
