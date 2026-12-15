#!/usr/bin/env bash
# Équivalent Git Bash de dev.ps1 : ./scripts/dev.sh [start|stop|restart] [-Db]
exec powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(dirname "$0")/dev.ps1" "$@"
