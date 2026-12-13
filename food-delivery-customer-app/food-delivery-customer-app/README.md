# FoodNow - Customer App Module

Stack: **Node.js + Express** (backend), **MongoDB + Mongoose** (database), **HTML/CSS/JS** (frontend, served by Express).

## Features
- OTP login (mobile) + profile + saved addresses
- Nearby restaurants, search, cuisine / rating / offers filters
- Menu with add-ons and spice level
- Cart, promo codes (`WELCOME50`, `SAVE20`), checkout
- Live order tracking on a map (simulated delivery partner)
- Ratings & reviews

## Run in VS Code terminal
```bash
npm install
npm run seed     # insert sample restaurants into MongoDB
npm start        # http://localhost:3000
```
Requires MongoDB running locally (or put an Atlas URI in `.env`).

## Push to GitHub
```bash
git init
git add .
git commit -m "Customer app module"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo>.git
git push -u origin main
```
