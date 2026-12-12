# LuxeCart

LuxeCart is a premium fashion storefront demo built with React, Vite, Tailwind CSS, FastAPI, SQLAlchemy, and SQLite. It includes a seeded product catalog, category filters, search, sorting, saved items, a persistent cart, demo customer accounts, order creation, and account-specific order history.

Checkout creates a demo order record and recalculates prices on the server. It does not collect payment or connect to a payment provider.

## Requirements

- Node.js 20 or newer
- Python 3.11 or newer

## Start the API

In PowerShell:

    cd backend
    py -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env
    $secret = py -c "import secrets; print(secrets.token_urlsafe(48))"
    (Get-Content .env) -replace '^SECRET_KEY=.*', "SECRET_KEY=$secret" | Set-Content .env
    uvicorn app.main:app --reload

The API creates the SQLite database and seeds the product catalog at startup. API docs are available at http://127.0.0.1:8000/docs.

## Start the storefront

Open a second PowerShell terminal:

    cd frontend
    Copy-Item .env.example .env
    npm install
    npm run dev

Open http://localhost:5173.

## Production build

    cd frontend
    npm run build
    npm run preview

## Before a real launch

- Configure a production database, HTTPS, rate limiting, and backups.
- Add a payment provider and order/payment state reconciliation.
- Replace the demo product data and image URLs with approved catalog assets.
- Add inventory, shipping, tax, refund, and transactional email integrations.
- Set a unique SECRET_KEY and the deployed storefront origin.
- Review privacy, terms, accessibility, and consumer-protection requirements for the markets served.

Passwords are hashed with Argon2. API tokens are kept in browser local storage in this demo; consider an HTTP-only secure cookie session for a production storefront.
