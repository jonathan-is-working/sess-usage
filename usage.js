// Pure helpers: no GNOME imports, so they can be tested with gjs or node.

export const PATH_EXTRA = ['.cargo/bin', '.local/bin', '.npm-global/bin'];

export function buildPath(home, current) {
    return PATH_EXTRA.map(p => `${home}/${p}`).concat(current ? [current] : []).join(':');
}

export const NAMES = {claude: 'Claude', agy: 'Antigravity', codex: 'Codex'};
export const TAGS = {claude: 'C', agy: 'A', codex: 'X'};

export function providerName(id) {
    return NAMES[id] ?? id;
}

export function providerTag(id) {
    return TAGS[id] ?? (id ? id[0].toUpperCase() : '?');
}

export function parseReports(text) {
    const data = JSON.parse(text);
    if (!Array.isArray(data))
        throw new Error('unexpected output');
    return data;
}

/** Percent left (0-100, rounded) or null. */
export function pctLeft(row) {
    if (row?.used === null || row?.used === undefined)
        return null;
    return Math.max(0, Math.min(100, Math.round((1 - row.used) * 100)));
}

export function isFiveHour(row) {
    return row.window === '5 h' || row.window === '5h';
}

/** Minimum % left over a provider's 5 h rows, or null. */
export function minFiveHour(report) {
    let min = null;
    for (const r of report.rows ?? []) {
        if (!isFiveHour(r))
            continue;
        const p = pctLeft(r);
        if (p !== null && (min === null || p < min))
            min = p;
    }
    return min;
}

/** Severity: 'ok' (>40), 'warn' (>15), 'bad'. */
export function level(pct) {
    if (pct === null)
        return 'unknown';
    if (pct > 40)
        return 'ok';
    if (pct > 15)
        return 'warn';
    return 'bad';
}

export function countdown(secs) {
    secs = Math.floor(secs);
    if (secs < 60)
        return '<1 min';
    if (secs < 3600)
        return `${Math.floor(secs / 60)} min`;
    const p2 = n => String(n).padStart(2, '0');
    if (secs < 86400)
        return `${Math.floor(secs / 3600)}h${p2(Math.floor((secs % 3600) / 60))}`;
    return `${Math.floor(secs / 86400)}d ${p2(Math.floor((secs % 86400) / 3600))}h`;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Local clock: `14:30` today, `Fri 16:00` otherwise. */
export function clock(t, now) {
    const at = new Date(t * 1000);
    const today = new Date(now * 1000);
    const p2 = n => String(n).padStart(2, '0');
    const hm = `${p2(at.getHours())}:${p2(at.getMinutes())}`;
    const same = at.getFullYear() === today.getFullYear() &&
        at.getMonth() === today.getMonth() && at.getDate() === today.getDate();
    return same ? hm : `${DAYS[at.getDay()]} ${hm}`;
}

/** Same wording as the `sess` CLI. */
export function resetLabel(row, now) {
    if (row.used !== null && row.used !== undefined && row.used <= 0)
        return 'full';
    if (row.resets_at) {
        if (row.resets_at > now)
            return `resets in ${countdown(row.resets_at - now)} (${clock(row.resets_at, now)})`;
        return 'reset since measured';
    }
    return row.reset_text ? `resets ${row.reset_text}` : '';
}

/** Compact reset hint for the menu: `4h38`, `3d 06h`, `full`, or ''. */
export function shortReset(row, now) {
    if (row.used !== null && row.used !== undefined && row.used <= 0)
        return 'full';
    if (row.resets_at && row.resets_at > now)
        return countdown(row.resets_at - now);
    return '';
}

/** Text bar of `width` cells. */
export function bar(pct, width = 10) {
    if (pct === null)
        return '·'.repeat(width);
    const n = Math.round(pct / 100 * width);
    return '█'.repeat(n) + '░'.repeat(width - n);
}

export function rowTitle(row) {
    return row.scope ? `${row.scope} · ${row.window}` : row.window;
}

/** Human strings for extras. */
export function extraLines(report) {
    const out = [];
    for (const e of report.extra ?? []) {
        if (typeof e === 'string')
            out.push(e);
        else if (e && typeof e === 'object') {
            for (const [k, v] of Object.entries(e)) {
                if (k === 'group')
                    continue;
                out.push(`${k.replace(/_/g, ' ')}: ${v}`);
            }
        }
    }
    return out;
}

export function agoLabel(ts, now) {
    const d = Math.max(0, now - ts);
    if (d < 60)
        return 'just now';
    if (d < 3600)
        return `${Math.floor(d / 60)} min ago`;
    return `${Math.floor(d / 3600)} h ago`;
}

/**
 * Notification decisions. `state` is a Map persisted by the caller:
 * key provider|scope -> {low: bool, notified: Set of window keys}.
 * Returns [{kind: 'low'|'recovered', provider, scope, pct}].
 */
export function evaluateAlerts(reports, state, threshold = 20) {
    const events = [];
    for (const rep of reports) {
        if (rep.error)
            continue;
        for (const row of rep.rows ?? []) {
            if (!isFiveHour(row))
                continue;
            const p = pctLeft(row);
            if (p === null)
                continue;
            const key = `${rep.provider_id}|${row.scope}`;
            const win = `${row.resets_at ?? 'none'}`;
            const st = state.get(key) ?? {low: false, notified: new Set()};
            state.set(key, st);
            if (p < threshold) {
                if (!st.notified.has(win)) {
                    st.notified.add(win);
                    events.push({kind: 'low', provider: rep.provider_id, scope: row.scope, pct: p});
                }
                st.low = true;
            } else {
                if (st.low)
                    events.push({kind: 'recovered', provider: rep.provider_id, scope: row.scope, pct: p});
                st.low = false;
            }
        }
    }
    return events;
}
