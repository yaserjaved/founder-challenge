#!/bin/bash
set -e
echo "Building..."
npm run build

echo "Checking dist output..."
if [ ! -f "dist/index.html" ]; then
  echo "ERROR: dist/index.html missing"
  exit 1
fi
if [ ! -f "dist/.htaccess" ]; then
  echo "ERROR: dist/.htaccess missing — check public/.htaccess exists"
  exit 1
fi
echo "Build OK. Upload the dist/ folder to SiteGround public_html."
