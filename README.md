
# Fullstack Todo App (React + Node.js + PostgreSQL)

A minimal example you can run locally and deploy to a VPS with PM2 + Nginx.

## Structure
```
fullstack-todo-app/
├── backend/      # Node.js + Express + PostgreSQL
│   ├── server.js
│   ├── db.js
│   ├── .env.example
│   ├── create.sql
│   └── package.json
└── frontend/     # React + Vite
    ├── index.html
    ├── src/
    │   ├── main.jsx
    │   └── App.jsx
    ├── .env.local.example
    └── package.json
```

---

## 1) Setup PostgreSQL (local)

Open psql and run:

```sql
-- Create database then table
-- From default 'postgres' DB:
-- CREATE DATABASE todo_db;

-- \c todo_db
CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  task TEXT NOT NULL
);
```

Alternatively, run the included `backend/create.sql` after connecting to your DB.

---

## 2) Run Backend (Node.js)

```bash
cd backend
cp .env.example .env   # adjust credentials (DATABASE_URL or PG* vars)
npm install
npm run dev            # or: npm start
```
Backend will listen on `http://localhost:5000`.

Endpoints:
- `GET /api/health`
- `GET /api/todos`
- `POST /api/todos` with `{ "task": "something" }`

---

## 3) Run Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
Visit Vite dev server (default): `http://localhost:5173`

- In dev, `/api` is proxied to `http://localhost:5000` (see `vite.config.js`).
- Alternatively set `VITE_API_URL=http://localhost:5000` in a `.env.local` file and the app will call that base.

---

## 4) Production Build (Frontend)

```bash
cd frontend
npm run build
npm run preview   # to preview the production build locally
```
The production build will be in `frontend/dist`.

---

## 5) Deploying on VPS (PM2 + Nginx)

**PM2** ecosystem (already included at repo root as `ecosystem.config.js`, adjust if needed):

```bash
# create log dir
sudo mkdir -p /var/log/todo
sudo chown -R $USER:$USER /var/log/todo

# start backend
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd
```

**Nginx** simple site (example):

```
server {
    listen 80 default_server;
    server_name example.com www.example.com _;

    # Serve frontend build (after you copy frontend/dist here)
    root /var/www/todo;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API to Node backend
    location /api/ {
        proxy_pass         http://127.0.0.1:5000/;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection "upgrade";
        proxy_set_header   Host $host;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }
}
```

Copy built frontend to `/var/www/todo`:
```bash
sudo mkdir -p /var/www/todo
sudo rsync -a frontend/dist/ /var/www/todo/
sudo chown -R www-data:www-data /var/www/todo
```

Then enable your site, test and reload:
```bash
sudo ln -s /etc/nginx/sites-available/your-site /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Add HTTPS with Certbot:
```bash
sudo apt -y install certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
```

---

## Notes
- In production, keep the backend private (listening on `127.0.0.1:5000`) and access it only through Nginx.
- Set `CORS_ORIGIN` in `.env` during local dev, or rely on same-origin with Nginx in production.
- If your DB is managed (Neon, Supabase, etc.), set `DATABASE_URL` accordingly.
