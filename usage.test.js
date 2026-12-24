// Run: gjs -m usage.test.js   (or: node usage.test.js)
import * as U from './usage.js';

let fails = 0;
const eq = (a, b, m) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
        fails++;
        console.log(`FAIL ${m}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`);
    }
};

eq(U.countdown(30), '<1 min', 'cd<1');
eq(U.countdown(45 * 60), '45 min', 'cd min');
eq(U.countdown(4 * 3600 + 38 * 60), '4h38', 'cd h');
eq(U.countdown(3 * 86400 + 6 * 3600), '3d 06h', 'cd d');
eq(U.pctLeft({used: 0.33}), 67, 'pct');
eq(U.pctLeft({used: null}), null, 'pct null');
eq(U.level(41), 'ok', 'lvl ok'); eq(U.level(40), 'warn', 'lvl warn'); eq(U.level(15), 'bad', 'lvl bad');
eq(U.providerTag('foo'), 'F', 'tag'); eq(U.providerTag('agy'), 'A', 'tag agy');
eq(U.bar(50, 10), '█████░░░░░', 'bar');

const now = Math.floor(new Date(2026, 0, 5, 10, 0).getTime() / 1000);
const at = (d, h, m) => Math.floor(new Date(2026, 0, d, h, m).getTime() / 1000);
eq(U.resetLabel({used: 0, resets_at: null}, now), 'full', 'full');
eq(U.resetLabel({used: 0.5, resets_at: at(5, 14, 30)}, now), 'resets in 4h30 (14:30)', 'today');
eq(U.resetLabel({used: 0.5, resets_at: at(8, 16, 0)}, now), 'resets in 3d 06h (Thu 16:00)', 'later');
eq(U.resetLabel({used: 0.5, resets_at: now - 5}, now), 'reset since measured', 'past');
eq(U.minFiveHour({rows: [{window: '5 h', used: 0.5}, {window: '5 h', used: 0.8}, {window: 'week', used: 0.99}]}), 20, 'min5h');
eq(U.buildPath('/h', '/usr/bin'), '/h/.cargo/bin:/h/.local/bin:/h/.npm-global/bin:/usr/bin', 'path');
eq(U.extraLines({extra: ['subscription', {credits: '0'}, {group: ['a', 'b']}, {reset_credits: 1}]}),
    ['subscription', 'credits: 0', 'reset credits: 1'], 'extras');

const st = new Map();
const rep = u => [{provider_id: 'claude', rows: [{scope: '', window: '5 h', used: u, resets_at: 100}]}];
eq(U.evaluateAlerts(rep(0.9), st).map(e => e.kind), ['low'], 'alert low');
eq(U.evaluateAlerts(rep(0.9), st), [], 'no repeat');
eq(U.evaluateAlerts(rep(0.1), st).map(e => e.kind), ['recovered'], 'recovered');
eq(U.evaluateAlerts(rep(0.95), st).length, 0, 'same window no repeat');

if (fails) { console.log(`${fails} failed`); throw new Error('tests failed'); }
console.log('all ok');
