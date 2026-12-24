# Contributing to Sess Usage

## Local verification

```sh
make test      # pure helpers in usage.js, run with gjs
```

Tests must pass from a clean checkout. To try UI changes, run `make install`, then log out and back in (Wayland caches extension code until the next session).

## Guidelines

- **Pure helpers stay pure**: `usage.js` must not import anything from GNOME Shell, so it stays testable with plain `gjs`.
- **Never block the shell**: the `sess usage --json` call takes tens of seconds and must stay asynchronous and cancellable on `disable()`.
- **Clean up on disable**: timers, subprocesses and actors created in `enable()` must be released in `disable()`.
- **Monochrome UI**: neutral text, thin bars, and a muted accent only for low quotas. No new bright colors.
- **Panel icons**: symbolic SVGs in `icons/<provider_id>-symbolic.svg`. Use filled shapes, not strokes, so the shell can recolor them.

## Reporting bugs

Open an issue with your GNOME Shell version, the output of `sess usage --json` (redact anything private), and relevant lines from `journalctl -f -o cat /usr/bin/gnome-shell`.

By contributing, you agree that your contributions are licensed under the project's terms (MIT OR Apache-2.0).
