# TaskSchedule

Egyszerű React + Node.js (Express) példaprojekt feladatok/események kezeléséhez.

## Felépítés
- `backend/` — Express API, MySQL csatlakozás (`routes/`, `db.js`).
- `frontend/` — Vite + React (TypeScript) alkalmazás.
- `script.sql` — egyszerű adatbázis sémák (`users`, `events`).

## Követelmények
- Node.js (v18+ ajánlott)
- MySQL adatbázis

## Backend indítása
1. Másold az adatbázis hitelesítőket a `backend/.env` fájlba (DB_HOST, DB_USER, DB_PASSWORD, DB).
2. Hozd létre az adatbázist és futtasd a `script.sql`-t (pl. `mysql -u user -p < script.sql`).
3. A backend könyvtárban telepítsd a függőségeket és indítsd:

```bash
cd backend
npm install
npm run dev
```

A szerver az `.env`-ben megadott `PORT`-on hallgat.

## Frontend indítása
1. Telepítsd a függőségeket (ha még nincs):

```bash
cd frontend
npm install
npm install axios
npm run dev
```

2. Nyisd meg a megadott `localhost` címet a böngészőben.

## Gyors API teszt (példa)
```bash
curl -H "Content-Type: application/json" -d '{"title":"Teszt","description":"leírás","date":"","user_id":1}' http://localhost:3000/api/events
```

## Megjegyzés
- A backend jelenleg MySQL `DATETIME` mezőt használ, ezért a szerver átalakítja a dátumot `YYYY-MM-DD HH:MM:SS` formátumra.
- Frontend: az `axios` használata javasolt; ha még nincs telepítve, futtasd `npm install axios` a `frontend/` könyvtárban.

Ha szeretnéd, segítek a README kiegészítésében vagy a telepítési lépések automatizálásában.