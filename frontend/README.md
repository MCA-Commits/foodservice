# FSOW Frontend (React + Vite & Auth Pages)

## Login & Registration Pages (HTML, CSS, JS)

The standalone authentication frontend lives directly inside `frontend/`:

- `login.html` — Modern sign-in page
- `register.html` — Modern account registration page
- `style.css` — Shared responsive styling for Login & Register
- `auth.js` — Client-side validation, password visibility toggle, strength meter, and browser `localStorage` demo auth (with PBKDF2 hashing)

You can customize or replace the code inside `login.html`, `register.html`, `style.css`, and `auth.js`, then run it directly from the VS Code terminal.

> **Note:** Registration and sign-in currently use browser `localStorage` for demo purposes without a backend. Do not use real credentials; production authentication should be connected to a backend API.

## Run in VS Code Terminal

```bash
cd frontend
npm install
npm run dev
```

Then open:

- Home page: `http://localhost:5173/`
- Login page: `http://localhost:5173/login.html`
- Register page: `http://localhost:5173/register.html`

To verify production build and lint:

```bash
npm run lint
npm run build
```

## GitHub Push & Pull Workflow

Run from the repository root (`foodservice`):

```bash
git status
git pull origin feature-login-register
git add frontend/
git commit -m "Update modern login and register frontend"
git push -u origin feature-login-register
```
