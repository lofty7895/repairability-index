# RepairWise Frontend

A React + Vite frontend for the RepairWise FastAPI backend.

## Requirements
- Node.js 20 or newer
- The RepairWise backend running locally at `http://127.0.0.1:8000`

## Setup (Windows PowerShell)
```powershell
cd repairwise_frontend
npm install
copy .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Backend connection
The API base URL is configured in `.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Keep the backend terminal open while using the frontend.

## Features
- Overview dashboard and backend health check
- Product assessment with image upload and product details
- Assessment report with robust display of returned CV and AI data
- Parts marketplace search
- Nearby repair shop search using browser geolocation or manually entered coordinates
- Assessment history stored in browser localStorage
- Responsive desktop and mobile layout

## Notes
- The app does not invent scores, detections, prices, parts, or repair shops.
- If the backend does not return a numeric score, the report displays "Awaiting score".
- Assessment history is stored in this browser. The backend currently exposes individual assessment retrieval, but no list-all endpoint.
- The published frontend cannot use your local computer's backend from a judge's device. For a local demo, run both on the same computer. For remote judging, the backend needs a reachable HTTPS deployment and the frontend API URL must be updated.
- Google Places and SerpAPI provider errors are surfaced as user-friendly notices. They do not prevent the assessment UI from loading.
