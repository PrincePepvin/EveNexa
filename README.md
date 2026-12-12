# EveNexa

The workspace contains separate frontend and backend folders. The original Stitch ZIP remains in Downloads; the 37 HTML screen references and design guide are migrated into `frontend/src/assets/stitch-screens/`.

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Create a production build with `npm run build`. The frontend contains the 24 customer and 13 admin screens and uses local demo behavior only.

## Backend

The `backend/` folder contains the Express API server. Start it with `npm run dev` for development or `npm start` for normal startup. It listens on port `4000` by default, serves `GET /api/health`, and allows requests from the Vite frontend at `http://localhost:5173`.

Copy `.env.example` to `.env` to configure the development environment. The current backend does not include database connections, authentication, or other application integrations.
