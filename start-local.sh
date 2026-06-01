#!/bin/bash
# AutoSyllabus — Docker-сыз локальді іске қосу (macOS/Linux)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "=== AutoSyllabus (локальді режим) ==="

# Backend venv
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

echo ""
echo "→ Backend: http://localhost:8000"
echo "→ Frontend: http://localhost:5173"
echo "→ Кіру: instructor / demo123"
echo ""
echo "Екі терминал қажет. Бұл терминалда backend іске қосылады."
echo "Жаңа терминалда: cd frontend && npm install && npm run dev"
echo ""

python manage.py runserver 0.0.0.0:8000
