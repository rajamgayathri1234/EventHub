# EventHub
Beginner-friendly free event management application. Python/FastAPI, React/Vite, Bootstrap, MySQL.

## Windows setup
1. Run event_management.sql in MySQL Workbench.
2. Open a terminal in backend: `python -m venv venv`, then `venv\Scripts\activate` and `pip install -r requirements.txt`.
3. Copy .env.example to .env (`Copy-Item .env.example .env` in PowerShell). Set DB_PASSWORD and SECRET_KEY. Generate a key with `python -c "import secrets; print(secrets.token_hex(32))"`.
4. Run `fastapi dev main.py`. Swagger: http://127.0.0.1:8000/docs
5. In a separate terminal in frontend run `npm install` and `npm run dev`. Open http://localhost:5173/.
6. Register as organizer, create a future event, log out, register as participant and book it. Test duplicate booking, cancellation and capacity.

No demo accounts or payment integration. Use MySQL 8 with InnoDB and a consistent local server time zone. LocalStorage JWT is for learning; use hardened session management before production. Never commit .env. This package has not been end-to-end tested with a live MySQL server.
