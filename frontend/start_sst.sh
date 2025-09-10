#!/bin/bash

if ! sudo -v; then
  echo "You need sudo privileges for Tailscale Funnel"
  exit 1
fi

BACKEND_URL=$(grep "target" ./vite.config.js | cut -d "'" -f 2) &&
SERVER_STATUS=$(curl -o /dev/null -s -w "%{http_code}\n" $BACKEND_URL) &&

if [ "$SERVER_STATUS" != 200 ]; then
    echo "Backend connexion failed"
    exit 1
fi

npx vite --host &
sleep 5

sudo tailscale funnel http://localhost:5173 &
sleep 3

echo "Everything is good! Run shutdown_app.sh to stop the application."
