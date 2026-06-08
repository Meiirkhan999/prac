#!/bin/bash
# AutoSyllabus — backend + frontend бір терминалда
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

BACKEND_PID=""
cleanup() {
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo ""
    echo "→ Backend тоқтатылуда..."
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "=== AutoSyllabus ==="

# Backend
if [ ! -d "$ROOT/backend/.venv" ]; then
  echo "→ Python virtualenv құру..."
  python3 -m venv "$ROOT/backend/.venv"
fi
source "$ROOT/backend/.venv/bin/activate"
pip install -q -r "$ROOT/backend/requirements.txt"

export USE_SQLITE=1
export DEBUG=1
cd "$ROOT/backend"
python manage.py migrate --noinput
python manage.py seed_data

echo "→ Backend: http://localhost:8000"
python manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!

for i in $(seq 1 30); do
  if curl -sf http://localhost:8000/api/health/ >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

echo "→ Frontend: http://localhost:5173"
echo "→ Кіру: instructor / demo123"
echo ""
echo "Тоқтату үшін Ctrl+C"
echo ""

# Frontend
cd "$ROOT/frontend"
npm install
export VITE_API_URL=http://localhost:8000/api
npm run dev
