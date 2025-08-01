# Artist Graph 🎵

**Artist Graph** is a fast, visually rich search interface for exploring music artists.

## 🔍 Features

- Full-text search with typo tolerance and prefix support (via Elasticsearch)
- Infinite scroll-based pagination (⚠️pending bug fix)
- Debounced search input
- Displays artist name, image, genre, and country

## 🚀 Hosted Version

Live at: [https://ag.crowdspace.in](https://ag.crowdspace.in)

---

## 🛠️ Getting Started

### 1. Start Docker services

```bash
docker compose up
```

### 2. Seed MongoDB

```bash
docker exec php php /var/www/html/seedData.php
```

### 3. Seed Elasticsearch index

```bash
docker exec php php /var/www/html/seedElasticIndex.php
```

#### If seeding gets stuck:

```bash
docker exec -it es /bin/bash
curl -X DELETE http://localhost:9200/artists
```

Then re-run the seeding step.

---

## 💻 Frontend (Vite)

```bash
cd frontend
npm install
npm run dev
```

Now start searching via the UI.
