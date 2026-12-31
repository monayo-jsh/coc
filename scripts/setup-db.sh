#!/bin/bash
# 가계부 MySQL 에 coc 스키마와 전용 계정을 만든다. 여러 번 실행해도 된다.
set -euo pipefail
cd "$(dirname "$0")/.."
MYSQL_CONTAINER=${MYSQL_CONTAINER:-ledger-mysql-1}
DB_PASSWORD=$(sed -n 's/^DB_PASSWORD=//p' .env)
# .env 에서 작은따옴표로 감싼 값은 Docker Compose 도 글자 그대로 읽는다
if [[ $DB_PASSWORD == \'*\' ]]; then
  DB_PASSWORD=${DB_PASSWORD#\'}; DB_PASSWORD=${DB_PASSWORD%\'}
elif [[ $DB_PASSWORD =~ [^A-Za-z0-9] ]]; then
  echo "특수문자가 있으면 DB_PASSWORD='비밀번호'처럼 작은따옴표로 감싸 주세요." >&2; exit 1
fi
if (( ${#DB_PASSWORD} < 10 )) || LC_ALL=C grep -q "[^!-~]\|['\\\\]" <<<"$DB_PASSWORD"; then
  echo "DB_PASSWORD는 10자 이상이고 공백, 한글, 작은따옴표('), 역슬래시(\\)가 없어야 해요." >&2; exit 1
fi
docker exec -i "$MYSQL_CONTAINER" sh -c 'MYSQL_PWD="$(cat /run/secrets/db_root)" exec mysql -uroot' <<SQL
create database if not exists coc character set utf8mb4 collate utf8mb4_0900_bin;
create user if not exists 'coc'@'%';
alter user 'coc'@'%' identified by '$DB_PASSWORD';
grant all privileges on coc.* to 'coc'@'%';
SQL
echo "coc 스키마와 계정을 준비했어요."
