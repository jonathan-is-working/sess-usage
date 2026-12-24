import GObject from 'gi://GObject';
import GLib from 'gi://GLib';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';

import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import * as U from './usage.js';

// Monochrome: only low quotas get a (muted) accent.
const COLORS = {ok: '#ffffff', warn: '#e0a96d', bad: '#e07a6d', unknown: '#8d8d8d'};
const BAR_W = 280;
const BAR_H = 3;
const TERMINALS = [['kgx'], ['ptyxis', '--'], ['gnome-terminal', '--']];

function esc(s) {
    return GLib.markup_escape_text(String(s), -1);
}

export const Indicator = GObject.registerClass(
class SessUsageIndicator extends PanelMenu.Button {
    _init(onRefresh, iconDir) {
        super._init(0.0, 'Sess Usage', false);
        this._iconDir = iconDir;
        this._onRefresh = onRefresh;
        this._reports = null;
        this._error = null;
        this._updatedAt = 0;
        this._pathEnv = null;

        this._box = new St.BoxLayout({y_align: Clutter.ActorAlign.CENTER, style: 'spacing: 10px;'});
        this._box.add_child(new St.Label({text: '…', y_align: Clutter.ActorAlign.CENTER}));
        this.add_child(this._box);

        this._body = new PopupMenu.PopupMenuSection();
        this.menu.addMenuItem(this._body);
        const foot = new PopupMenu.PopupBaseMenuItem({reactive: false, can_focus: false});
        foot.style = 'padding: 2px 14px 4px;';
        this._footer = {label: new St.Label({text: 'Not updated yet', x_expand: true, opacity: 110,
            y_align: Clutter.ActorAlign.CENTER, style: 'font-size: 0.82em;'})};
        foot.add_child(this._footer.label);
        const btn = (icon, cb) => {
            const b = new St.Button({
                child: new St.Icon({icon_name: icon, icon_size: 14}),
                style_class: 'button', can_focus: true, opacity: 170,
                style: 'padding: 3px 7px; border-radius: 99px; margin-left: 4px;',
            });
            b.connect('clicked', cb);
            return b;
        };
        foot.add_child(btn('view-refresh-symbolic', () => this._onRefresh(true)));
        foot.add_child(btn('utilities-terminal-symbolic', () => { this.menu.close(); this._openDashboard(); }));
        this.menu.addMenuItem(foot);

        this.menu.connect('open-state-changed', (_m, open) => {
            if (open) {
                this._renderFooter();
                this._onRefresh(false);
            }
        });
        this._renderMenu();
    }

    setPathEnv(p) {
        this._pathEnv = p;
    }

    setBusy(busy) {
        this._busy = busy;
        this._renderFooter();
    }

    get updatedAt() {
        return this._updatedAt;
    }

    setReports(reports) {
        this._reports = reports;
        this._error = null;
        this._updatedAt = Math.floor(Date.now() / 1000);
        this._renderPanel();
        this._renderMenu();
        this._renderFooter();
    }

    setError(msg) {
        this._error = msg;
        this._renderPanel();
        this._renderMenu();
    }

    _providerIcon(id, color) {
        const file = Gio.File.new_for_path(`${this._iconDir}/icons/${id}-symbolic.svg`);
        if (!file.query_exists(null)) {
            return new St.Label({
                text: U.providerTag(id),
                y_align: Clutter.ActorAlign.CENTER,
                style: `color: ${color}; font-weight: bold;`,
            });
        }
        return new St.Icon({
            gicon: new Gio.FileIcon({file}),
            icon_size: 16,
            y_align: Clutter.ActorAlign.CENTER,
            style: `color: ${color};`,
        });
    }

    // Icons only: white when fine, muted amber/red when a quota runs low,
    // grey when unknown. The numbers live in the menu.
    _renderPanel() {
        this._box.destroy_all_children();
        if (!this._reports) {
            this._box.add_child(new St.Label({
                text: this._error ? '!' : '…',
                y_align: Clutter.ActorAlign.CENTER,
                style: this._error ? `color: ${COLORS.bad};` : '',
            }));
            return;
        }
        for (const r of this._reports) {
            let color = COLORS.unknown;
            if (r.error) {
                color = COLORS.bad;
            } else {
                const p = U.minFiveHour(r);
                if (p !== null)
                    color = COLORS[U.level(p)];
            }
            this._box.add_child(this._providerIcon(r.provider_id, color));
        }
    }

    _addText(markup, style) {
        const item = new PopupMenu.PopupBaseMenuItem({reactive: false, can_focus: false});
        item.style = 'padding: 2px 14px;';
        const l = new St.Label({text: '', x_expand: true});
        l.clutter_text.use_markup = true;
        l.clutter_text.set_markup(markup);
        if (style)
            l.style = style;
        item.add_child(l);
        this._body.addMenuItem(item);
    }

    _addQuota(title, pct, reset) {
        const item = new PopupMenu.PopupBaseMenuItem({reactive: false, can_focus: false});
        item.style = 'padding: 3px 14px;';
        const col = new St.BoxLayout({orientation: Clutter.Orientation.VERTICAL, x_expand: true, width: BAR_W, style: 'spacing: 4px;'});

        const line = new St.BoxLayout({x_expand: true});
        const name = new St.Label({text: title, x_expand: true, style: 'font-size: 0.92em;'});
        name.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        line.add_child(name);
        if (reset) {
            line.add_child(new St.Label({
                text: reset,
                opacity: 140,
                y_align: Clutter.ActorAlign.CENTER,
                style: 'font-size: 0.82em; margin-left: 8px; margin-right: 10px; font-feature-settings: "tnum";',
            }));
        }
        line.add_child(new St.Label({
            text: pct === null ? '–' : `${pct}`,
            style: `font-weight: bold; min-width: 2em; text-align: right; font-feature-settings: "tnum"; color: ${COLORS[U.level(pct)]};`,
        }));
        col.add_child(line);

        const track = new St.Widget({
            width: BAR_W, height: BAR_H,
            style: `background-color: rgba(255,255,255,0.14); border-radius: ${BAR_H}px;`,
        });
        const w = Math.round(BAR_W * (pct ?? 0) / 100);
        if (w > 0) {
            track.add_child(new St.Widget({
                width: Math.max(w, BAR_H), height: BAR_H,
                style: `background-color: ${pct !== null && U.level(pct) !== 'ok' ? COLORS[U.level(pct)] : 'rgba(255,255,255,0.85)'}; border-radius: ${BAR_H}px;`,
            }));
        }
        col.add_child(track);
        item.add_child(col);
        this._body.addMenuItem(item);
    }

    _renderMenu() {
        this._body.removeAll();
        if (this._error && !this._reports) {
            this._addText(`<span color="${COLORS.warn}">${esc(this._error)}</span>`);
            return;
        }
        if (!this._reports) {
            this._addText('<span alpha="55%">Loading…</span>');
            return;
        }
        const now = Math.floor(Date.now() / 1000);
        this._reports.forEach((rep, i) => {
            this._addText(
                `<span alpha="55%"><small><b>${esc(U.providerName(rep.provider_id).toUpperCase())}</b></small></span>`,
                i > 0 ? 'margin-top: 6px;' : '');
            if (rep.error) {
                this._addText(`<span color="${COLORS.warn}">${esc(rep.error)}</span>`);
                return;
            }
            for (const row of rep.rows ?? []) {
                const reset = U.resetLabel(row, now);
                this._addQuota(U.rowTitle(row).replace(/(?<!^all) models/gi, ''), U.pctLeft(row), U.shortReset(row, now) || reset);
            }
            const extras = U.extraLines(rep);
            if (extras.length)
                this._addText(`<span alpha="45%"><small>${esc(extras.join(' · '))}</small></span>`);
        });
    }

    _renderFooter() {
        if (this._busy)
            this._footer.label.text = 'Updating…';
        else if (this._updatedAt)
            this._footer.label.text = `Updated ${U.agoLabel(this._updatedAt, Math.floor(Date.now() / 1000))}`;
        else
            this._footer.label.text = 'Not updated yet';
    }

    _openDashboard() {
        const env = this._pathEnv;
        for (const term of TERMINALS) {
            const exe = GLib.find_program_in_path(term[0]);
            if (!exe)
                continue;
            try {
                const launcher = new Gio.SubprocessLauncher({flags: Gio.SubprocessFlags.NONE});
                if (env)
                    launcher.setenv('PATH', env, true);
                launcher.spawnv([exe, ...term.slice(1), 'sess', 'usage']);
            } catch (e) {
                console.error(`sess-usage: cannot launch ${term[0]}: ${e.message}`);
                continue;
            }
            return;
        }
        console.error('sess-usage: no terminal found (kgx, ptyxis, gnome-terminal)');
    }
});
