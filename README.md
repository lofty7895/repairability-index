# RepairWise ♻️

### Making Product Repair Smarter, Simpler, and More Accessible.

RepairWise is a web-based platform designed to help users make informed decisions about repairing electronic products instead of immediately replacing them.

By bringing product assessment, repair guidance, parts discovery, and repair-shop discovery together in one place, RepairWise aims to encourage sustainable consumption and reduce electronic waste.

## 🌟 Key Features

### 1. Product Assessment
- Submit an electronic product for assessment.
- Receive an overview of its condition.
- View an estimated repairability assessment.
- Get AI-assisted insights and recommendations.

### 2. Repairability Index
- Understand how practical it may be to repair a product.
- View repair-related recommendations.
- Make more informed repair-versus-replacement decisions.

### 3. Previous Repair Tasks
- Review previous repair and maintenance information.
- Access relevant assessment details.

### 4. Parts Marketplace
- Discover replacement parts for electronic products.
- Find relevant shopping listings.
- Explore external purchasing options.

### 5. Repair Shop Discovery
- Find repair services through location-based discovery.
- Explore nearby repair options using Google Maps.

### 6. Assessment History
- Access previously completed assessments.
- Revisit saved assessment information.

## 🛠️ Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Computer Vision | Python-based image analysis |
| External Services | Google Shopping, Google Maps |
| Data Storage | Browser Local Storage |

## 🏗️ Project Architecture

```
RepairWise/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
└── backend/
    ├── app/
    ├── cv_model_repo/
    ├── requirements.txt
    └── .env.example
```

*The directory structure above represents the logical separation of the frontend and backend. Actual repository paths may differ.*

## 🚀 Getting Started

### Prerequisites
- Node.js and npm
- Python 3.10+
- Google Gemini API key
- Required backend dependencies

### 1. Clone the Repository

```bash
git clone https://github.com/lofty7895/repairability-index.git
cd repairability-index
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd backend
python -m venv venv
```

Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables using the provided example configuration.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`.

API documentation: `http://localhost:8000/docs`.

### 3. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🌍 Our Impact
- Encouraging repair over unnecessary replacement.
- Helping users discover repair options.
- Improving access to replacement parts.
- Supporting the reduction of electronic waste.
- Promoting informed consumer decisions.

## 🎯 Vision

We envision a future where repairing an electronic product is as accessible and convenient as buying a new one.

**RepairWise — Repair More. Waste Less.**

---

*Developed as a hackathon project focused on sustainability, accessibility, and responsible technology consumption.*
