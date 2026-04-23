# Expense Tracker MERN

Expense tracker rebuilt as a MERN app with:

- Income and expense tracking
- Monthly and yearly analytics
- Budget alerts
- Excel-friendly export
- Category-based AI-style insights

## Structure

- `client/` React + Vite frontend
- `server/` Express + MongoDB API

## Setup

1. Install dependencies:
   `npm install --prefix server`
   `npm install --prefix client`
2. Create `server/.env` from `server/.env.example`
3. Start MongoDB locally or use MongoDB Atlas
4. Run the apps:
   `npm run server`
   `npm run client`

## Environment

Server expects:

- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker`
- `CLIENT_URL=http://localhost:5173`

## Notes

- Export uses an Excel-compatible `.xls` download from the React app.
- Insights are generated from your category and trend data on the API layer.
