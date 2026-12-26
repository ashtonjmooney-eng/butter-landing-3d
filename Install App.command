#!/bin/zsh
# Double-click to put Butter Landing 3D in Applications and open it.
cd "${0:A:h}" || exit 1
node=$(command -v node || print -l ~/.local/node-*/bin/node(Nn[-1]))
if [[ -z $node ]]; then
  echo "Node was not found. Get it from https://nodejs.org, then try again."
  exit 1
fi
"$node" tools/mac-app.mjs && open "/Applications/Butter Landing 3D.app"
