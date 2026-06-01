#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/frontend"
npm install
export VITE_API_URL=http://localhost:8000/api
npm run dev
