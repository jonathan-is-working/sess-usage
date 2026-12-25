<div align="center">

# 📊 Sess Usage

**Your AI subscription quotas, one glance away in the GNOME top bar.**

[![CI](https://github.com/jonathan-is-working/sess-usage/actions/workflows/ci.yml/badge.svg)](https://github.com/jonathan-is-working/sess-usage/actions/workflows/ci.yml)
[![GNOME Shell 50 and 51](https://img.shields.io/badge/GNOME%20Shell-50%20%7C%2051-4A86CF)](#quick-start)
[![License: MIT or Apache-2.0](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0-blue)](#license)

A GNOME Shell extension for Claude, Codex, Antigravity and any other source you add.

<img src="assets/preview.png" alt="Provider icons in the top bar above the open quota menu" width="340">

</div>

## Features

- **Spot trouble at a glance** - each provider's icon changes color before you run out.
- **Every quota, one click** - 5 h and weekly limits, with the time until each reset.
- **Get a heads-up** - a notification when you run low, and another when you are back.

## Quick Start

You need GNOME Shell 50 or 51 and [`sess`](https://github.com/jonathan-is-working/agent-sessions) on your `PATH`, in `~/.cargo/bin`, `~/.local/bin` or `~/.npm-global/bin`.

```sh
git clone https://github.com/jonathan-is-working/sess-usage.git
cd sess-usage
make install
```

This links the folder into `~/.local/share/gnome-shell/extensions/` and enables it, so keep the clone where it is. On Wayland, log out and back in once so the shell picks it up.

`make uninstall` disables the extension and removes the link.

## Use it from your top bar

Click the icons to open the menu. An icon turns amber when 40 % or less of its 5 h window is left, and red at 15 % or less; a notification comes under 20 %.

Quotas refresh every 5 minutes, and when you open the menu with data older than 60 s. The `sess` call runs in the background, and the round arrow button refreshes right away.

<img src="assets/desktop.png" alt="Full GNOME desktop with the quota menu open" width="720">

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the local checks (`make test` needs `gjs`) and guidelines.

## License

[MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.
