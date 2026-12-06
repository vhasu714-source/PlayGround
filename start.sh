#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
BUILD_DIR="$PROJECT_DIR/dist"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"

# This is a dependency-free static project; copying src into dist is its build step.
/usr/bin/time -p rm -rf "$BUILD_DIR"
/usr/bin/time -p mkdir -p "$BUILD_DIR"
/usr/bin/time -p cp -a "$PROJECT_DIR/src/." "$BUILD_DIR/"
/usr/bin/time -p test -f "$BUILD_DIR/index.html"
/usr/bin/time -p test -f "$BUILD_DIR/main.js"
/usr/bin/time -p mkdir -p "$OPENCODE_WEB_DIR"
/usr/bin/time -p python3 -c 'import json,os,sys; project,directory,target=sys.argv[1:]; os.makedirs(os.path.dirname(target),exist_ok=True); open(target,"w",encoding="utf-8").write(json.dumps({"project":os.path.abspath(project),"directory":os.path.abspath(directory)}))' "$PROJECT_DIR" "$BUILD_DIR" "$OPENCODE_WEB_DIR/deployment-output.json"

# Keep the static server in the foreground for the controller-owned tmux session.
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"
