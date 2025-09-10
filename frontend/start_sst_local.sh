#!/bin/bash

if ! sudo -v; then
  echo "You need sudo privileges for Tailscale Funnel"
  exit 1
fi

npx json-server ./test/db.json --port 5000 &
sleep 5

npx vite --host &
sleep 5

sudo tailscale funnel http://localhost:5173 &
sleep 3

echo "Everything is good! Run shutdown_app.sh to stop the application."
