Here is a complete `README.md` tailored to your 3-tier Netflix-style application on AWS EC2 with Docker Compose.

---

### `README.md`

```markdown
# Netflix-Style 3-Tier Web Application (AWS EC2 + Docker Compose)

A full-stack streaming catalog web application built with a **3-tier architecture** and containerized with **Docker** and **Docker Compose** on an **AWS EC2 (Ubuntu)** instance.

---

## Architecture Overview

- **Tier 1 — Frontend & Reverse Proxy (`frontend`):** React + Vite single-page application served via **Nginx** on port `80`. Nginx serves the compiled static bundle and proxies `/api/*` requests to `backend:5000` over the internal `app-net` Docker network.
- **Tier 2 — Backend REST API (`backend`):** **Node.js + Express** service exposing health check, catalog CRUD, live search, and watchlist endpoints.
- **Tier 3 — Database (`db`):** **PostgreSQL (`postgres:17-alpine`)** initialized from `database/init.sql` (`movies` and `watchlist` tables with `ON DELETE CASCADE`) and backed by the persistent `pgdata` Docker volume.

---

## Project Structure

```text
netflix-clone/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── database/
│   └── init.sql
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   └── vite.config.js
├── docker-compose.yml
├── .gitignore
└── README.md

```

---

## Features

* Featured **Hero Banner** and interactive **Trailer Modal**
* **Live Search** and **Genre Filtering** across catalog titles
* **My List** watchlist management (`GET`, `POST`, `DELETE`)
* **Add Title** (`+ Add Title`) and **Delete Title** (`Del`) backed by PostgreSQL
* Persistent storage across container restarts via the `pgdata` volume

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service and database health check |
| `GET` | `/api/movies` | Fetch all movies/shows |
| `GET` | `/api/movies/search` | Search movies by query/genre |
| `POST` | `/api/movies` | Add a new title to the catalog |
| `DELETE` | `/api/movies/:id` | Delete a title (`ON DELETE CASCADE` on watchlist) |
| `GET` | `/api/watchlist` | Fetch saved watchlist items |
| `POST` | `/api/watchlist` | Add a title to the watchlist |
| `DELETE` | `/api/watchlist/:movieId` | Remove a title from the watchlist |

---

## Run on AWS EC2 with Docker Compose

1. **Clone the repository:**
```bash
git clone [https://github.com/palash-2704/netflix-clone.git](https://github.com/palash-2704/netflix-clone.git)
cd netflix-clone

```


2. **Build and start all containers in detached mode:**
```bash
docker compose up -d --build

```


3. **Verify container status and API health:**
```bash
docker compose ps
curl -f http://localhost/api/health

```


4. **Open in browser:**
Visit `http://<YOUR_EC2_PUBLIC_IP>` (ensure inbound TCP port `80` is open in your EC2 Security Group).

---

## Useful Maintenance Commands

* **View logs:** `docker compose logs -f`
* **Backup PostgreSQL database:**
```bash
docker compose exec -T db pg_dump -U postgres netflix > backup_netflix.sql

```


* **Stop containers (keeps `pgdata` volume):** `docker compose down`

```

---

### Save It to Your Repository

Run this single command inside `~/netflix-clone` to write `README.md` and push it to `origin/main`:

```bash
cat << 'EOF' > README.md
# Netflix-Style 3-Tier Web Application (AWS EC2 + Docker Compose)

A full-stack streaming catalog web application built with a **3-tier architecture** and containerized with **Docker** and **Docker Compose** on an **AWS EC2 (Ubuntu)** instance.

---

## Architecture Overview

- **Tier 1 — Frontend & Reverse Proxy (`frontend`):** React + Vite single-page application served via **Nginx** on port `80`. Nginx serves the compiled static bundle and proxies `/api/*` requests to `backend:5000` over the internal `app-net` Docker network.
- **Tier 2 — Backend REST API (`backend`):** **Node.js + Express** service exposing health check, catalog CRUD, live search, and watchlist endpoints.
- **Tier 3 — Database (`db`):** **PostgreSQL (`postgres:17-alpine`)** initialized from `database/init.sql` (`movies` and `watchlist` tables with `ON DELETE CASCADE`) and backed by the persistent `pgdata` Docker volume.

---

## Project Structure

```text
netflix-clone/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── database/
│   └── init.sql
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   └── vite.config.js
├── docker-compose.yml
├── .gitignore
└── README.md

```

---

## Features

* Featured **Hero Banner** and interactive **Trailer Modal**
* **Live Search** and **Genre Filtering** across catalog titles
* **My List** watchlist management (`GET`, `POST`, `DELETE`)
* **Add Title** (`+ Add Title`) and **Delete Title** (`Del`) backed by PostgreSQL
* Persistent storage across container restarts via the `pgdata` volume

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service and database health check |
| `GET` | `/api/movies` | Fetch all movies/shows |
| `GET` | `/api/movies/search` | Search movies by query/genre |
| `POST` | `/api/movies` | Add a new title to the catalog |
| `DELETE` | `/api/movies/:id` | Delete a title (`ON DELETE CASCADE` on watchlist) |
| `GET` | `/api/watchlist` | Fetch saved watchlist items |
| `POST` | `/api/watchlist` | Add a title to the watchlist |
| `DELETE` | `/api/watchlist/:movieId` | Remove a title from the watchlist |

---

## Run on AWS EC2 with Docker Compose

1. **Clone the repository:**
```bash
git clone [https://github.com/palash-2704/netflix-clone.git](https://github.com/palash-2704/netflix-clone.git)
cd netflix-clone

```


2. **Build and start all containers in detached mode:**
```bash
docker compose up -d --build

```


3. **Verify container status and API health:**
```bash
docker compose ps
curl -f http://localhost/api/health

```


4. **Open in browser:**
Visit `http://<YOUR_EC2_PUBLIC_IP>` (ensure inbound TCP port `80` is open in your EC2 Security Group).

---

## Useful Maintenance Commands

* **View logs:** `docker compose logs -f`
* **Backup PostgreSQL database:**
```bash
docker compose exec -T db pg_dump -U postgres netflix > backup_netflix.sql

```


* **Stop containers (keeps `pgdata` volume):** `docker compose down`
EOF
git add README.md && git commit -m "Add project README" && git push origin main

```

```
