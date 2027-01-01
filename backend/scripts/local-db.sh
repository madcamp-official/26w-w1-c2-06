#!/bin/sh
# 내 노트북에서만 쓰는 개발용 MySQL. 데이터는 backend/local-mysql에 있어요. 끄려면 Ctrl+C.
set -e
cd "$(dirname "$0")/.."
PATH="$PATH:/usr/local/mysql/bin:/opt/homebrew/bin"
DIR="$PWD/local-mysql"
[ -d "$DIR" ] || mysqld --initialize-insecure --datadir="$DIR"
exec mysqld --datadir="$DIR" --bind-address=127.0.0.1 --port=3307 --socket="$DIR/s.sock" --mysqlx=OFF
