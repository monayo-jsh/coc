#!/bin/bash
# 운영 배포. main 최신 소스로 빌드해 교체하고, 정상 실행을 확인하면 이전 coc 이미지와 오래된 빌드 캐시를 지운다.
# 실패하면 이전 이미지로 되돌린다.
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=coc-app
SERVICE=coc-app
PROJECT=coc
WAIT_SECONDS=${WAIT_SECONDS:-180}
CACHE_MAX_AGE=168h # 7일
SOURCES=(src frontend gradle gradlew build.gradle settings.gradle Dockerfile .dockerignore compose.yaml)

fail() { echo "배포 실패: $*" >&2; exit 1; }

# SSH 로 실행하면 키체인을 열 수 없다. 공개 이미지만 쓰므로 인증 정보 없이 빌드한다
build() {
  local host
  host=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
  # auths 가 비어 있으면 Docker 가 키체인을 자동으로 고른다
  echo '{"auths":{"https://index.docker.io/v1/":{}}}' > "$TEMP_CONFIG/config.json"
  if [[ -d $HOME/.docker/cli-plugins ]]; then ln -s "$HOME/.docker/cli-plugins" "$TEMP_CONFIG/cli-plugins"; fi
  DOCKER_CONFIG=$TEMP_CONFIG DOCKER_HOST=$host docker compose build "$SERVICE"
}

start() { docker compose up -d --no-build --wait --wait-timeout "$WAIT_SECONDS" "$SERVICE"; }

running_image() {
  local container
  container=$(docker compose ps -aq "$SERVICE")
  if [[ -n $container ]]; then docker inspect --format '{{.Image}}' "$container"; fi
}

rollback() {
  docker compose logs --tail 50 "$SERVICE" >&2 || true
  [[ -n $1 ]] || fail "새 버전이 정상 실행되지 않았어요. 되돌릴 이전 이미지가 없어요."
  echo "새 버전이 정상 실행되지 않아 이전 이미지로 되돌려요." >&2
  docker tag "$IMAGE:previous" "$IMAGE:latest"
  start || fail "이전 이미지로도 정상 실행되지 않았어요. 바로 확인해 주세요."
  clean_images || true
  fail "이전 버전으로 되돌렸어요. 위 로그를 확인해 주세요."
}

# 같은 Docker 를 쓰는 가계부 이미지는 건드리지 않도록 coc 이미지만 지운다
clean_images() {
  local tag
  for tag in $(docker images "$IMAGE" --format '{{.Tag}}'); do
    case $tag in latest|"<none>") ;; *) docker rmi "$IMAGE:$tag" >/dev/null || return 1 ;; esac
  done
  docker image prune -f --filter "label=com.docker.compose.project=$PROJECT"
}

# 빌드 캐시는 프로젝트별로 나눌 수 없어 가계부 것도 포함된다. 지워져도 다음 빌드가 느려질 뿐이다
clean_build_cache() { docker builder prune -af --filter "until=$CACHE_MAX_AGE" | tail -n 1; }

# 실행 중에 이 파일이 갱신되어도 안전하도록 모두 읽은 뒤 시작한다
main() {
  # Docker Compose 는 .env 보다 셸 환경변수를 먼저 쓴다
  unset DB_PASSWORD COC_API_KEY ADMIN_ID ADMIN_PASSWORD SLACK_WEBHOOK_URL

  [[ $(git branch --show-current) == main ]] || fail "main 브랜치에서 실행해 주세요."
  [[ -z $(git status --porcelain -- "${SOURCES[@]}") ]] || fail "커밋하지 않은 소스 변경이 있어요."
  git fetch origin main
  git merge --ff-only origin/main
  [[ $(git rev-parse HEAD) == $(git rev-parse origin/main) ]] || fail "origin/main 에 없는 커밋이 있어요."
  docker compose config -q

  TEMP_CONFIG=$(mktemp -d)
  trap 'rm -rf "$TEMP_CONFIG"' EXIT

  local previous
  previous=$(running_image)
  # 태그가 없으면 빌드가 끝날 때 이전 이미지가 지워져 되돌릴 수 없다
  if [[ -n $previous ]]; then docker tag "$previous" "$IMAGE:previous"; fi
  build || fail "빌드하지 못했어요. 실행 중인 버전은 그대로예요."
  start || rollback "$previous"
  [[ $(running_image) == $(docker image inspect --format '{{.Id}}' "$IMAGE:latest") ]] || fail "새 이미지로 실행되지 않았어요. 이전 이미지는 지우지 않았어요."

  clean_images || echo "배포는 됐지만 이전 이미지를 모두 지우지 못했어요." >&2
  clean_build_cache || echo "배포는 됐지만 오래된 빌드 캐시를 지우지 못했어요." >&2
  echo "배포했어요: $(git log -1 --format='%h %s')"
}

main "$@"; exit
