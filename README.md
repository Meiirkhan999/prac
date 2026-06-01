# AutoSyllabus — AI арқылы силлабус генераторы

Білім беру ұйымдарына арналған веб-платформа. Пайдаланушы пән туралы мәлімет енгізеді — жүйе **AI** арқылы толық академиялық силлабусты құрастырады және **PDF/DOCX** форматында экспорттайды.

## Негізгі мүмкіндіктер

- **Тіркелу/кіру** — студент, оқытушы, әкімші (JWT)
- **AI генерация** — OpenAI API (немесе demo fallback)
- **Шаблондар** — NU, Қазақстан ЖОО, ECTS, Custom
- **Экспорт** — PDF, DOCX, Print
- **Сақтау және іздеу** — пән, мамандық, оқытушы бойынша
- **Admin Panel** — пайдаланушылар, шаблондар, статистика

## Технологиялар

| Қабат | Стек |
|-------|------|
| Backend | Django 5, Django REST Framework, PostgreSQL, JWT |
| Frontend | React, Vite, Tailwind CSS, React Router |
| AI | OpenAI API (`gpt-4o-mini`) |
| Export | ReportLab (PDF), python-docx (DOCX) |
| DevOps | Docker Compose |

## Іске қосу

### A) Docker (Docker Desktop іске қосу керек)

```bash
open -a Docker   # macOS: алдымен Docker Desktop қосыңыз
docker compose up --build
```

### B) Docker-сыз (жылдам, SQLite)

**Терминал 1 — backend:**
```bash
chmod +x start-local.sh start-frontend.sh
./start-local.sh
```

**Терминал 2 — frontend:**
```bash
./start-frontend.sh
```

Сайт: http://localhost:5173 · API: http://localhost:8000/api/

| Сервис | URL |
|--------|-----|
| Сайт | http://localhost:3000 |
| API | http://localhost:8000/api/ |
| Django Admin | http://localhost:8000/admin/ |

## Демо аккаунттар

| Username | Password | Рөл |
|----------|----------|-----|
| admin | demo123 | Әкімші |
| instructor | demo123 | Оқытушы |
| student | demo123 | Студент |

## Беттер

- `/` — Home (демо генерация)
- `/login`, `/register`
- `/dashboard` — менің силлабустарым
- `/create` — жаңа силлабус
- `/syllabus/:id` — дайын силлабус
- `/profile`
- `/admin` — admin panel

## API мысалдары

```bash
# Демо (авторизациясыз)
curl -X POST http://localhost:8000/api/demo/generate/ \
  -H "Content-Type: application/json" \
  -d '{"course_name":"Деректер базасы","credits":3,"language":"kk"}'

# JWT кіру
curl -X POST http://localhost:8000/api/auth/login/ \
  -d '{"username":"instructor","password":"demo123"}'
```

## Локальді әзірлеу

```bash
# Backend
cd backend && pip install -r requirements.txt
export POSTGRES_HOST=localhost
python manage.py migrate && python manage.py seed_data
python manage.py runserver

# Frontend
cd frontend && npm install && npm run dev
```

## Құжаттама

[Техникалық тапсырма](docs/TECHNICAL_SPECIFICATION.md)
