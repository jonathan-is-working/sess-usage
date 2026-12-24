#!/usr/bin/env bash
# Install (symlink) the extension for the current user and enable it.
set -euo pipefail
uuid="sess-usage@agent-sessions"
src="$(cd "$(dirname "$0")" && pwd)"
dest="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$uuid"
mkdir -p "$(dirname "$dest")"
ln -sfn "$src" "$dest"
echo "linked $dest -> $src"
gnome-extensions enable "$uuid" || echo "enable failed: log out and back in (Wayland), then run: gnome-extensions enable $uuid"
