#!/usr/bin/env bash
# Siembra labels, milestones e issues iniciales en GitHub.
#
# Por defecto solo muestra lo que haría (dry-run). Para aplicar:
#   GITHUB_TOKEN=... ./scripts/seed-github.sh --apply
#   GITHUB_TOKEN=... make seed-github APPLY=1
#
# El token necesita scope "repo". Nunca se escribe en disco.
set -euo pipefail

REPO=${REPO:-aquea-marin/aqua-campanis}
TOKEN=${GITHUB_TOKEN:-${GH_TOKEN:-}}
APPLY=0
if [ "${1:-}" = "--apply" ]; then APPLY=1; fi

API="https://api.github.com/repos/$REPO"

if ! command -v jq >/dev/null 2>&1; then
    echo "seed-github: falta jq." >&2
    exit 1
fi

api() {
    local method=$1 path=$2 body=${3:-}
    if [ -n "$body" ]; then
        curl -sS -X "$method" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Accept: application/vnd.github+json" \
            -H "X-GitHub-Api-Version: 2022-11-28" \
            -d "$body" "$API$path"
    else
        curl -sS -X "$method" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Accept: application/vnd.github+json" \
            -H "X-GitHub-Api-Version: 2022-11-28" \
            "$API$path"
    fi
}

run() {
    if [ "$APPLY" -eq 1 ]; then
        "$@"
    else
        printf '  [dry-run] %s\n' "$*"
    fi
}

echo "Repositorio: $REPO · modo: $([ "$APPLY" -eq 1 ] && echo aplicar || echo dry-run)"
if [ "$APPLY" -eq 1 ] && [ -z "$TOKEN" ]; then
    echo "seed-github: falta GITHUB_TOKEN (scope repo)." >&2
    exit 1
fi

# ---------------------------------------------------------------------------
#  Labels
# ---------------------------------------------------------------------------

echo
echo "Labels:"
LABELS=(
    "bug|d73a4a|Algo no funciona"
    "enhancement|2FE0CF|Mejora o funcionalidad nueva"
    "docs|0075ca|Documentación"
    "good first issue|7057ff|Tarea acotada para empezar"
    "ci|5319e7|GitHub Actions y automatización"
    "build|bfd4f2|Compilación y toolchain"
    "test|c2e0c6|Tests y cobertura"
    "dependencies|0366d6|Actualizaciones de dependencias"
    "nodes|1d76db|Monorepo de nodos"
    "web|0e8a16|Sitio estático"
    "media|fbca04|Capturas, GIFs y vídeo"
    "tooling|f9d0c4|Scripts y entorno"
    "triage|ededed|Pendiente de revisar"
)
for entry in "${LABELS[@]}"; do
    IFS='|' read -r name color desc <<<"$entry"
    encoded=$(jq -rn --arg s "$name" '$s|@uri')
    body=$(jq -nc --arg n "$name" --arg c "$color" --arg d "$desc" \
        '{name:$n,color:$c,description:$d}')
    run api PUT "/labels/$encoded" "$body"
done

# ---------------------------------------------------------------------------
#  Milestones
# ---------------------------------------------------------------------------

echo
echo "Milestones:"
MILESTONES=(
    "v0.4 · Proyecto que puede crecer|Licencias, onboarding, CI, roadmap y capa social."
    "v0.5 · Más juego, más realismo|Modo demo, accesibilidad, dificultad y sonido."
    "v1.0 · Estable|Instalador, releases multiplataforma y documentación de arquitectura."
)
declare -A MILESTONE_NUMBER=()
for entry in "${MILESTONES[@]}"; do
    IFS='|' read -r title desc <<<"$entry"
    body=$(jq -nc --arg t "$title" --arg d "$desc" '{title:$t,description:$d}')
    if [ "$APPLY" -eq 1 ]; then
        existing=$(api GET "/milestones?state=all&per_page=100" |
            jq -r --arg t "$title" '.[] | select(.title == $t) | .number' | head -1)
        if [ -n "$existing" ]; then
            MILESTONE_NUMBER["$title"]=$existing
            echo "  ya existe: $title (#$existing)"
        else
            number=$(api POST "/milestones" "$body" | jq -r '.number // empty')
            MILESTONE_NUMBER["$title"]=$number
            echo "  creado: $title (#$number)"
        fi
    else
        run api POST "/milestones" "$body"
    fi
done

# ---------------------------------------------------------------------------
#  Issues good first issue
# ---------------------------------------------------------------------------

echo
echo "Issues:"
issue() {
    local title=$1 labels=$2 body=$3 milestone=$4
    local payload
    payload=$(jq -nc --arg t "$title" --arg b "$body" --argjson l "$labels" \
        --arg m "$milestone" \
        'if $m == "" then {title:$t,body:$b,labels:$l}
         else {title:$t,body:$b,labels:$l,milestone:($m|tonumber)} end')
    if [ "$APPLY" -eq 1 ]; then
        local exists
        exists=$(api GET "/issues?state=all&per_page=100" |
            jq -r --arg t "$title" '.[] | select(.title == $t) | .number' | head -1)
        if [ -n "$exists" ]; then
            echo "  ya existe: $title (#$exists)"
            return
        fi
        local number
        number=$(api POST "/issues" "$payload" | jq -r '.number // empty')
        echo "  creado: $title (#$number)"
    else
        run api POST "/issues" "$payload"
    fi
    if [ "$APPLY" -eq 1 ]; then
        sleep 0.4
    fi
}

M04=$(printf '%s' "${MILESTONE_NUMBER["v0.4 · Proyecto que puede crecer"]:-}")
M05=$(printf '%s' "${MILESTONE_NUMBER["v0.5 · Más juego, más realismo"]:-}")

issue "docs: tabla de controles de Aqua Drift" \
    '["good first issue","docs"]' \
    'Añadir una tabla con tecla, acción y efecto en labs/aqua-drift/README.md. Criterio: `make lint` sigue en verde.' \
    "$M04"

issue "docs: explicar `make serve` en la web" \
    '["good first issue","docs","web"]' \
    'Añadir el comando raíz a web/README.md manteniendo el comando local. Criterio: `./web/check.sh` pasa.' \
    "$M04"

issue "docs: ejemplo mínimo de nodo nuevo" \
    '["good first issue","docs","nodes"]' \
    'Documentar node.json, estructura de carpetas y cómo aparece en `aqua list`.' \
    "$M04"

issue "test: cubrir web/check.sh" \
    '["good first issue","test","web"]' \
    'Añadir un test que compruebe que el script falla si falta un recurso, sin depender de red.' \
    "$M04"

issue "build: mensaje útil si falta raylib" \
    '["good first issue","build"]' \
    'El Makefile de aqua-drift debe explicar cómo instalar raylib en vez de fallar con un error de enlazado.' \
    "$M04"

issue "tooling: detectar Node viejo en make doctor" \
    '["good first issue","tooling"]' \
    'Node < 20 debe producir un aviso claro y código de salida distinto de cero.' \
    "$M04"

issue "media: grabar un GIF jugado a mano" \
    '["good first issue","media"]' \
    'Añadir un segundo GIF de 10-15 s jugado por una persona, de menos de 5 MB, y enlazarlo desde el README junto al del modo demo.' \
    "$M05"

issue "web: enlazar changelog o releases" \
    '["good first issue","web"]' \
    'Añadir un enlace visible desde web/index.html y pasar `./web/check.sh`.' \
    "$M04"

issue "docs: revisar marca de agua en todos los README" \
    '["good first issue","docs"]' \
    'Cada README de labs y nodes debe terminar con la marca de agua y no tener enlaces rotos.' \
    "$M04"

issue "docs: badge de CI en el README" \
    '["good first issue","docs","ci"]' \
    'El badge debe apuntar al workflow real y verse en GitHub.' \
    "$M04"

echo
if [ "$APPLY" -eq 1 ]; then
    echo "Listo. Revisa https://github.com/$REPO/issues y los milestones."
else
    echo "Dry-run completado. Repite con --apply y GITHUB_TOKEN para crear todo."
fi
