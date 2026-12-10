#!/usr/bin/env bash
# Runs once when the dev container is created: installs the locked dependencies of the whole
# workspace (packages/* and sites/*) into the root node_modules.
set -euo pipefail

# The node_modules volume is created by Docker as root; hand it to the dev
# user. ~/.claude is a bind mount to the host, not a volume: it already has
# the host's ownership, and chowning a bind mount would rewrite that
# ownership on the host itself. Do not add it to this chown.
sudo chown node:node node_modules

npm ci

echo
echo "Ready. Start the main site with: npm run dev (http://localhost:4321)"
echo "Sign in to Claude Code with: claude"
