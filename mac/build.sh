#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
app="$tmp/Hellas.app"
base="$app/Contents"
mkdir -p "$base/MacOS" "$base/Resources" "$tmp/Hellas.iconset"
version=$(node -p 'require("./package.json").version')
cat > "$base/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>io.github.m459n9.hellas</string>
<key>CFBundleExecutable</key><string>Hellas</string>
<key>CFBundleName</key><string>Эллада</string>
<key>CFBundleIconFile</key><string>Hellas.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleDevelopmentRegion</key><string>ru</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>CFBundleVersion</key><string>$version</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
xcrun swift mac/icon.swift "$tmp/icon.png"
for n in 16 32 128 256 512; do
    for k in 1 2; do
        suffix=""
        if [ "$k" = 2 ]; then suffix=@2x; fi
        size=$((n*k))
        sips -s format png -z "$size" "$size" "$tmp/icon.png" --out "$tmp/Hellas.iconset/icon_${n}x${n}${suffix}.png" >/dev/null
    done
done
iconutil -c icns "$tmp/Hellas.iconset" -o "$base/Resources/Hellas.icns"
for arch in arm64 x86_64; do
    xcrun swiftc -O -target "$arch-apple-macosx13.0" -framework AppKit -framework WebKit mac/main.swift -o "$tmp/$arch"
done
lipo -create "$tmp/arm64" "$tmp/x86_64" -output "$base/MacOS/Hellas"
cp Эллада.html "$base/Resources/game.html"
cp 'Книга Эллады.html' "$base/Resources/book.html"
xattr -cr "$app"
codesign --force --sign - "$app"
codesign -v --strict "$app"
ditto -c -k --norsrc --keepParent "$app" dist/Hellas-macOS.zip
python3 mac/offline.py "$tmp/Hellas-Offline.zip"
mv "$tmp/Hellas-Offline.zip" dist/
ditto "$app" dist/Hellas.app
cp Эллада.html dist/Hellas.html
(
  cd dist
  editions=(Hellas-Offline.zip Hellas-macOS.zip Hellas.html)
  if [[ -f Hellas-Chronicle.mp4 ]]; then editions+=(Hellas-Chronicle.mp4); fi
  shasum -a 256 "${editions[@]}" > SHA256SUMS.txt
)
