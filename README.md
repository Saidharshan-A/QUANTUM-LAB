<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1zJvQqbbK_LXh7-Om4TcbikqVVD7jylpy

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the frontend:
   `npm run dev`

## Backend Service

The `server` directory hosts the QuantumX Lab backend used for physics simulations, AI Studio integration, and persistence.

### Environment

Copy `.env.example` to `.env` and configure:

- `PORT` (default `4000`)
- `AI_STUDIO_URL` (optional, required for remote AI generation)
- `AI_STUDIO_API_KEY` (optional, required for remote AI generation)

### Commands

- `npm run server` – start the Express API once
- `npm run server:watch` – reload the API on changes (powered by `tsx`)

### Endpoints

- `POST /simulate` – validate inputs, run quantum physics kernels, optionally refine via AI Studio
- `POST /generate-material` – request an AI-generated hybrid material (falls back to deterministic synthesis)
- `POST /save` – persist a simulation payload to `server/data/history.json`
- `GET /history` – retrieve saved simulations
- `GET /health` – lightweight readiness probe
