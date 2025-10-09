#!/usr/bin/env bash
set -euo pipefail

mysqldump -u"${DB_USER:-map}" -p"${DB_PASSWORD:-map}" -h"${DB_HOST:-127.0.0.1}" "${DB_NAME:-map_hms}" > "${1:-backup.sql}"
