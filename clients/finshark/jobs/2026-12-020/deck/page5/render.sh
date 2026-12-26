#!/bin/zsh
# after.html -> ../assets/after.webp (transparent, 2.4x); before.py -> ../assets/before.jpg (same framing)
set -e; cd ${0:A:h}; t=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir=$t/p --hide-scrollbars --allow-file-access-from-files --window-size=900,1080 --force-device-scale-factor=2.4 --default-background-color=00000000 --virtual-time-budget=4000 --screenshot=$t/a.png "file://$PWD/after.html" 2>/dev/null
PY=../../../../../../engine/.venv/bin/python; $PY before.py
$PY -c "from PIL import Image; import sys; im=Image.open(sys.argv[1]); print(im.size, im.mode); im.save('../assets/after.webp', quality=92, method=6)" $t/a.png
