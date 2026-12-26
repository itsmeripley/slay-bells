#!/bin/sh
# Rebuilds every asset from source. Needs gcc with OpenMP, Node 20+, Python 3 with numpy and opencv.
# The light bake takes roughly 20 minutes on two cores. Use SPP=16 for a quick draft.
set -e
cd "$(dirname "$0")"
mkdir -p ../build ../assets
[ -d ../node_modules/meshoptimizer ] || (cd .. && npm install --no-save meshoptimizer)
gcc -O3 -march=native -ffast-math -fopenmp sculpt.c -o ../build/sculpt -lm
gcc -O3 -march=native -ffast-math -fopenmp bake.c -o ../build/bake -lm
python3 textures.py
python3 albedo.py
node build_chars.mjs
node build_weapons.mjs
node build_props.mjs
for i in 1 2 3 4; do SPP=${SPP:-120} node level$i.mjs; done
