# FinTrack

FinTrack is a full-stack personal finance management system with a Django REST Framework API and a React/Vite frontend. The API is designed so a future Flutter or React Native app can reuse the same endpoints.

## Project Structure

```text
fintrack/
  backend/
    manage.py
    requirements.txt
    .env.example
    fintrack/
    apps/
  frontend/
    package.json
    index.html
    src/
```

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_categories
python manage.py createsuperuser
python manage.py runserver
```

The API will run at `http://127.0.0.1:8000/api/`.

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

The frontend will run at `http://localhost:5173/`.

## Test User Creation

Use the register page or call the API:

```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ ^
  -H "Content-Type: application/json" ^
  -d "{\"full_name\":\"Demo User\",\"email\":\"demo@fintrack.test\",\"password\":\"StrongPass123!\",\"password2\":\"StrongPass123!\",\"preferred_currency\":\"UGX\"}"
```

## API Examples

Login:

```bash
curl -X POST http://127.0.0.1:8000/api/auth/login/ ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"demo@fintrack.test\",\"password\":\"StrongPass123!\"}"
```

Create account:

```bash
curl -X POST http://127.0.0.1:8000/api/accounts/ ^
  -H "Authorization: Bearer ACCESS_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Cash Wallet\",\"account_type\":\"CASH\",\"currency\":\"UGX\",\"balance\":\"50000.00\"}"
```

Create expense:

```bash
curl -X POST http://127.0.0.1:8000/api/transactions/ ^
  -H "Authorization: Bearer ACCESS_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"account\":1,\"category\":1,\"transaction_type\":\"EXPENSE\",\"amount\":\"15000.00\",\"description\":\"Lunch\",\"date\":\"2026-07-09\"}"
```

## Deployment Notes

Render backend:

- Create a PostgreSQL database.
- Set `DATABASE_URL`, `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`.
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn fintrack.wsgi:application`
- Run migrations from Render shell: `python manage.py migrate && python manage.py seed_categories`

Netlify or Vercel frontend:

- Set `VITE_API_BASE_URL` to your Render API URL, for example `https://fintrack-api.onrender.com/api`.
- Build command: `npm run build`
- Publish directory: `frontend/dist`

## Security Notes

- Secrets are read from environment variables.
- JWT access tokens are kept in memory/local storage by the frontend API layer for this starter build.
- Every model query is scoped to `request.user`.
- DRF permissions protect authenticated resources.
