#!/bin/sh
# The night sky's sources, each in its own directory under raw/ (then: python3 -I build/sky.py)
set -e
cd "$(dirname "$0")/../../../local/sky/raw"
mkdir -p hyg stellarium jpl
# HYG 4.1 (Hipparcos, Yale Bright Star, Gliese): CC BY-SA 4.0
curl -sfL -o hyg/hygdata_v41.csv https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv
curl -sfL -o hyg/LICENSE https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/LICENSE
# Stellarium's "modern" sky culture: figures, names, IAU boundaries: CC BY-SA 4.0
curl -sfL -o stellarium/index.json https://raw.githubusercontent.com/Stellarium/stellarium/master/skycultures/modern/index.json
curl -sfL -o stellarium/description.md https://raw.githubusercontent.com/Stellarium/stellarium/master/skycultures/modern/description.md
# JPL: Standish & Williams' approximate positions of the planets
curl -sfL -o jpl/approx_pos.html https://ssd.jpl.nasa.gov/planets/approx_pos.html
