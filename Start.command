#!/bin/zsh
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ ! -d node_modules/@smartspectra/node-sdk ]]; then
 print 'Run npm ci in this directory first with Node.js 20 or newer.'
 exit 1
fi
node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
url="http://127.0.0.1:${PORT:-47631}/"
for n in {1..30};do
 sleep .15
 if ! kill -0 "$pid" 2>/dev/null;then exit 1;fi
 if curl --noproxy '*' -fs "$url" | grep -q 'Blink Quest';then
  open "$url"
  break
 fi
done
wait "$pid"
