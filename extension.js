import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {Indicator} from './indicator.js';
import {Notifier} from './notifier.js';
import {buildPath, parseReports} from './usage.js';

const REFRESH_SECONDS = 300;
const STALE_SECONDS = 60;

export default class SessUsageExtension extends Extension {
    enable() {
        this._cancellable = new Gio.Cancellable();
        this._proc = null;
        this._running = false;
        this._notifier = new Notifier();
        this._pathEnv = buildPath(GLib.get_home_dir(), GLib.getenv('PATH'));

        this._indicator = new Indicator(force => this._refresh(force), this.path);
        this._indicator.setPathEnv(this._pathEnv);
        // The shell may destroy the indicator itself (e.g. at shutdown) before
        // disable(): drop the reference so late fetch callbacks touch nothing.
        this._indicator.connect('destroy', () => {
            this._indicator = null;
        });
        Main.panel.addToStatusArea(this.uuid, this._indicator);

        this._timeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, REFRESH_SECONDS, () => {
            this._refresh(true);
            return GLib.SOURCE_CONTINUE;
        });
        this._refresh(true);
    }

    disable() {
        if (this._timeoutId) {
            GLib.source_remove(this._timeoutId);
            this._timeoutId = null;
        }
        this._cancellable?.cancel();
        this._proc?.force_exit();
        this._proc = null;
        this._cancellable = null;
        this._notifier?.destroy();
        this._notifier = null;
        this._indicator?.destroy();
        this._indicator = null;
        this._pathEnv = null;
    }

    _refresh(force) {
        if (this._running || !this._indicator)
            return;
        const now = Math.floor(Date.now() / 1000);
        if (!force && now - this._indicator.updatedAt < STALE_SECONDS)
            return;

        const sess = GLib.find_program_in_path('sess') ??
            this._findIn(this._pathEnv, 'sess');
        if (!sess) {
            this._indicator.setError('`sess` not found (looked in ~/.cargo/bin, ~/.local/bin, PATH)');
            return;
        }

        this._running = true;
        this._indicator.setBusy(true);
        const cancellable = this._cancellable;
        try {
            const launcher = new Gio.SubprocessLauncher({
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE,
            });
            launcher.setenv('PATH', this._pathEnv, true);
            const proc = launcher.spawnv([sess, 'usage', '--json']);
            this._proc = proc;
            proc.communicate_utf8_async(null, cancellable, (p, res) => {
                this._running = false;
                if (this._proc === p)
                    this._proc = null;
                if (!this._indicator)
                    return;
                this._indicator.setBusy(false);
                try {
                    const [, out, err] = p.communicate_utf8_finish(res);
                    if (!p.get_successful())
                        throw new Error((err || '').trim() || 'sess usage failed');
                    const reports = parseReports(out);
                    this._indicator.setReports(reports);
                    console.debug(`sess-usage: ${reports.length} report(s) loaded`);
                    this._notifier?.update(reports);
                } catch (e) {
                    if (e.matches?.(Gio.IOErrorEnum, Gio.IOErrorEnum.CANCELLED))
                        return;
                    console.error(`sess-usage: ${e.message}`);
                    this._indicator.setError(e.message);
                }
            });
        } catch (e) {
            this._running = false;
            this._indicator.setBusy(false);
            this._indicator.setError(e.message);
        }
    }

    _findIn(pathEnv, name) {
        for (const dir of pathEnv.split(':')) {
            const f = Gio.File.new_for_path(`${dir}/${name}`);
            if (f.query_exists(null))
                return f.get_path();
        }
        return null;
    }
}
