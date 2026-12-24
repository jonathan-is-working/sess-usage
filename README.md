<div align="center">

# 📊 Sess Usage

**Your AI subscription quotas, one glance away in the GNOME top bar.**
_Reads `sess usage --json` and stays out of the way._

[![CI](https://img.shields.io/github/actions/workflow/status/jonathan-is-working/sess-usage/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/jonathan-is-working/sess-usage/actions/workflows/ci.yml)
[![GNOME Shell](https://img.shields.io/badge/GNOME%20Shell-50%20%7C%2051-4A86CF?style=for-the-badge&logo=gnome&logoColor=white)](https://www.gnome.org/)
[![License](https://img.shields.io/badge/License-MIT%20%2F%20Apache--2.0-blue?style=for-the-badge)](#-license)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](CONTRIBUTING.md)

<p align="center">
  <a href="#-preview">Preview</a> •
  <a href="#-features">Features</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#%EF%B8%8F-commands">Commands</a> •
  <a href="#-contributing">Contributing</a> •
  <a href="#-license">License</a>
</p>

</div>

---

## 🖼️ Preview

<div align="center">
  <img src="assets/preview.png" alt="Top bar icons and quota menu" width="340" />
  <br /><br />
  <img src="assets/desktop.png" alt="Full desktop with the quota menu open" width="720" />
</div>

---

## ✨ Features

- **Icons only** - one icon per provider in the bar, tinted when a quota runs low
- **Compact menu** - every window (5 h, week) with a thin bar, percent left and reset time
- **Low-quota alerts** - a notification when a 5 h quota drops under 20 %
- **Dashboard shortcut** - open the full `sess usage` view in your terminal
- **Any provider** - Claude, Antigravity, Codex and custom `[[usage]]` sources

---

## 🚀 Quick Start

**Prerequisites:** GNOME Shell 50 or 51 and [`sess`](https://github.com/jonathan-is-working/agent-sessions) on your `PATH`, `~/.cargo/bin` or `~/.local/bin`.

```sh
git clone https://github.com/jonathan-is-working/sess-usage.git
cd sess-usage
make install
```

This links the folder into `~/.local/share/gnome-shell/extensions/` and enables it. On Wayland, log out and back in once so the shell picks it up.

---

## ⌨️ Commands

| Command | Description |
| :--- | :--- |
| `make install` | Link the extension for the current user and enable it |
| `make test` | Run the unit tests of the pure helpers (needs `gjs`) |
| `make uninstall` | Disable and remove the link |

---

## 🤝 Contributing

Issues and pull requests are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for local checks and guidelines.

---

## 📜 License

Dual-licensed under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.

<div align="center">
  <sub>Quotas refresh every 5 minutes and when the menu opens with data older than 60 s.</sub>
</div>
