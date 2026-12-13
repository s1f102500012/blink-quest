#!/bin/zsh
set -eu
umask 077
folder="$HOME/.config/blink-quest"
mkdir -p "$folder"
chmod 700 "$folder"
if [[ -e "$folder/presage.key" ]]; then
  read -r "answer?Replace your existing local SmartSpectra key? Type YES to continue. "
  [[ "$answer" == YES ]] || exit 0
fi
read -rs "secret?Paste SmartSpectra API key (hidden, empty to cancel) "
print
[[ -n "$secret" ]] || exit 0
tmp=$(mktemp "$folder/presage.XXXXXXXX")
print -r -- "$secret" > "$tmp"
unset secret
mv "$tmp" "$folder/presage.key"
print "Key saved outside the project. Reload the game. Camera remains off."
