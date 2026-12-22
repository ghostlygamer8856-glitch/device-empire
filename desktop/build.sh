#!/bin/sh
# Builds the Windows installer. Usage: desktop/build.sh BUILD_FOLDER (a folder outside the repository with electron and @electron/packager installed, plus NSIS from electron-builder's cache)
set -e; HERE=$(cd "$(dirname "$0")" && pwd); B=$1; A=$B/app; rm -rf "$A"; mkdir -p "$A/game"
cp "$HERE/main.js" "$HERE/preload.js" "$HERE/package.json" "$A/"; cp "$HERE/../icons/512.png" "$A/icon.png"; (cd "$HERE/.." && node tools/version.js && cp version.json index.html style.css sw.js app.webmanifest "$A/game/" && cp -r js lib icons fonts "$A/game/")
cd "$B"
python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGBA').save(sys.argv[2],sizes=[(s,s) for s in (16,24,32,48,64,128,256)])" "$A/icon.png" "$B/icon.ico"
node --input-type=module -e "import {packager} from '@electron/packager'; await packager({dir: '$A', out: '$B/out', overwrite: true, platform: 'win32', arch: 'x64', electronVersion: JSON.parse((await import('fs')).readFileSync('$B/node_modules/electron/package.json')).version, icon: '$B/icon.ico', prune: false, asar: false, win32metadata: {CompanyName: 'Device Empire', FileDescription: 'Device Empire', ProductName: 'Device Empire'}})"
W="$B/out/Device Empire-win32-x64"; find "$W/locales" -name '*.pak' ! -name 'en-US.pak' -delete
rm -f "$W/dxcompiler.dll" "$W/dxil.dll" # only used by WebGPU, which the game does not use
N=$(ls -d "$HOME"/.cache/electron-builder/nsis-3*/ | head -1); M=$(find "$N" -path '*linux/makensis' -type f | head -1); D=$(dirname "$(find "$N" -type d -name Stubs | head -1)")
NSISDIR="$D" "$M" -V2 -DAPP="$W" -DICON="$B/icon.ico" -DOUT="$B/DeviceEmpireSetup.exe" -DVER="$(node -p "require('$A/package.json').version")" "$HERE/installer.nsi"
ls -la "$B/DeviceEmpireSetup.exe"
