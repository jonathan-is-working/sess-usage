import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as MessageTray from 'resource:///org/gnome/shell/ui/messageTray.js';

import {evaluateAlerts, providerName} from './usage.js';

export class Notifier {
    constructor() {
        this._state = new Map();
        this._source = null;
    }

    _getSource() {
        if (!this._source) {
            this._source = new MessageTray.Source({
                title: 'Sess Usage',
                iconName: 'dialog-warning-symbolic',
            });
            this._source.connect('destroy', () => {
                this._source = null;
            });
            Main.messageTray.add(this._source);
        }
        return this._source;
    }

    update(reports) {
        for (const ev of evaluateAlerts(reports, this._state)) {
            const who = providerName(ev.provider) + (ev.scope ? ` (${ev.scope})` : '');
            const title = ev.kind === 'low'
                ? `${who}: ${ev.pct} % left on the 5 h window`
                : `${who}: 5 h quota is back (${ev.pct} % left)`;
            const body = ev.kind === 'low' ? 'Below 20 % of your 5 h quota.' : 'The window was reset.';
            const n = new MessageTray.Notification({source: this._getSource(), title, body});
            this._getSource().addNotification(n);
        }
    }

    destroy() {
        this._source?.destroy();
        this._source = null;
        this._state = null;
    }
}
