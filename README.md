<div align="center">

# 📊 Sess Usage

**Your AI subscription quotas, one glance away in the GNOME top bar.**

[![CI](https://github.com/jonathan-is-working/sess-usage/actions/workflows/ci.yml/badge.svg)](https://github.com/jonathan-is-working/sess-usage/actions/workflows/ci.yml)
[![GNOME Shell 50 and 51](https://img.shields.io/badge/GNOME%20Shell-50%20%7C%2051-4A86CF)](#install)
[![License: MIT or Apache-2.0](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0-blue)](#license)

Sess Usage is a GNOME Shell extension that shows the quotas reported by `sess usage --json`,
for Claude, Antigravity, Codex and your custom `[[usage]]` sources.

<img src="assets/preview.png" alt="Provider icons in the top bar above the open quota menu" width="340">

</div>

## Features

- **Spot a low quota without opening anything.** Each provider gets one icon, which turns amber when 40 % or less of its 5 h window is left, and red at 15 % or less.
- **Every window in one menu.** The 5 h and weekly quotas each show a thin bar, the percentage left and the time until reset.
- **Know before you run out.** A notification tells you when a 5 h quota drops under 20 %, and another when it is back.
- **Always recent, never in the way.** Quotas refresh every 5 minutes, and when you open the menu with data older than 60 s. The `sess` call runs in the background.

## Install

You need GNOME Shell 50 or 51 and [`sess`](https://github.com/jonathan-is-working/agent-sessions) on your `PATH`, in `~/.cargo/bin`, `~/.local/bin` or `~/.npm-global/bin`.

```sh
git clone https://github.com/jonathan-is-working/sess-usage.git
cd sess-usage
make install
```

This links the folder into `~/.local/share/gnome-shell/extensions/` and enables it, so keep the clone where it is. On Wayland, log out and back in once so the shell picks it up.

`make uninstall` disables the extension and removes the link.

## Use it from your top bar

Click the icons to open the menu. The round arrow button refreshes right away.

<img src="assets/desktop.png" alt="Full GNOME desktop with the quota menu open" width="720">

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the local checks (`make test` needs `gjs`) and guidelines.

## License

[MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.
