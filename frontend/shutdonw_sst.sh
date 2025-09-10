#!/bin/bash

# Check for sudo permissions
if [ "$EUID" -ne 0 ]; then
  echo "You need sudo privileges to run this script."
  exit 1
fi

echo "Stopping JSON Server and Vite..."
pkill -f node
pkill -f vite

echo "Stopping Tailscale Funnel..."
# Find tailscale funnel processes and kill them
ps aux | grep 'tailscale funnel' | grep -v grep | awk '{print $2}' | xargs sudo kill

echo "All services stopped successfully."
