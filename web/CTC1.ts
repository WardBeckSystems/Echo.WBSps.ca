/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M705C, the crosstalk canceller (was CTC-1, which stays the id of its DSP and its flows; user, 2026-12-12, after github.com/Curly-Mo/crosstalk_cancellation): a pair of
 * loudspeakers made to play as headphones do. Each speaker's sound also reaches the far ear, late and darker; the CTC
 * sends each speaker the other's feed upside down, as late and as dark, and the two meet at the far ear and cancel
 * (Ward-Beck-Plugin-Core inserts/src/ctc.rs). Channels in pairs: 1/2, 3/4 …
 *
 *   the plan   the two speakers, the listener's head, the near paths (white) and the crosstalk it cancels (red, dashed)
 *   SPKR       the speakers apart, m                   DIST     the listener from the line between them, m
 *   HEAD       the ears apart, cm                       DEPTH    how much of the crosstalk it cancels, %
 *   LOW CUT    under it the ears hear alike: nothing cancelled, Hz
 *   ROOM       which room the speakers are in, A … E (user, 2026-12-12: "its important that there is a room designation
 *              there"), its badge on the plan in the room's colour as Spatial Intercom draws it (A red, B blue, C green,
 *              D pink, E amber); the module keeps the five rooms' settings too (`rooms`, xtc::Room)
 *   IN         the red key, its lamp lit while cancelling
 */

import type { InsertFace, Panel, Setting } from '../../src/modules/insert-rack';
import { keyName } from '../../src/modules/insert-kit';

const W = 55.49, L = 14, R = 41.5;

const PANEL: Panel = {
  w: W, top: 196, bottom: 20,
  items: [
    { kind: 'html', key: 'plan', at: [W / 2, 170], w: 50 },
    { kind: 'knob', cap: 'white', key: 'spkr_m', label: 'SPKR', at: [L, 136], d: 11, min: 0.1, max: 5, step: 0.01, log: true, unit: 'm', scale: [[0.1, '.1'], [1, '1'], [5, '5']] },
    { kind: 'text', at: [L, 123], s: 'SPKR m' },
    { kind: 'knob', cap: 'white', key: 'dist_m', label: 'DIST', at: [R, 136], d: 11, min: 0.2, max: 5, step: 0.01, log: true, unit: 'm', scale: [[0.2, '.2'], [1, '1'], [5, '5']] },
    { kind: 'text', at: [R, 123], s: 'DIST m' },
    { kind: 'knob', cap: 'white', key: 'head_m', label: 'HEAD', at: [L, 110], d: 11, min: 0.12, max: 0.3, step: 0.005, fmt: (v) => `${(v * 100).toFixed(1)} cm`, scale: [[0.12, '12'], [0.21, '21'], [0.3, '30']] },
    { kind: 'text', at: [L, 97], s: 'HEAD cm' },
    { kind: 'knob', cap: 'green', key: 'depth', label: 'DEPTH', at: [R, 110], d: 11, min: 0, max: 100, step: 1, unit: '%', scale: [[0, '0'], [50, '50'], [100, '100']] },
    { kind: 'text', at: [R, 97], s: 'DEPTH' },
    { kind: 'knob', cap: 'black', key: 'room', label: 'ROOM', values: ['A', 'B', 'C', 'D', 'E'], at: [L, 80], d: 11, min: 0, max: 4, step: 1, ticks: 5, scale: [[0, 'A'], [2, 'C'], [4, 'E']] },
    { kind: 'text', at: [L, 67], s: 'ROOM' },
    { kind: 'knob', cap: 'yellow', key: 'low_hz', label: 'LOW CUT', at: [R, 80], d: 11, min: 20, max: 1000, step: 1, log: true, unit: 'Hz', scale: [[20, '20'], [200, '200'], [1000, '1k']] },
    { kind: 'text', at: [R, 67], s: 'LOW CUT Hz' },
    { kind: 'led', label: 'cancelling', at: [W / 2, 48], colour: 'red', meter: 'active' },
    { kind: 'wire', from: [W / 2, 48], to: [W / 2, 34] },
    { kind: 'push', key: 'insert', label: 'IN (lit: cancelling)', at: [W / 2, 34], d: 9, colour: 'red' },
    // its short name letter over letter beside the key (user, 2026-12-13: every on key named as the M466's EQ / INS)
    keyName('CTC', [W / 2, 34]),
  ],
};

/** The plan, from above, to scale: the speakers SPKR apart, the head DIST from them, its ears HEAD apart. */
function plan(s: Record<string, Setting>): string {
  const spkr = +(s.spkr_m ?? 0.3048), dist = +(s.dist_m ?? 0.5588), head = +(s.head_m ?? 0.215);
  const room = /^[A-E]$/.test(String(s.room)) ? String(s.room) : 'A';
  const VW = 100, VH = 56, pad = 9;
  const k = Math.min((VW - 2 * pad) / Math.max(spkr, head * 2), (VH - 2 * pad) / (dist + head / 2));
  const sy = pad, hy = pad + dist * k, cx = VW / 2;
  const sl = cx - (spkr / 2) * k, sr = cx + (spkr / 2) * k, hr = Math.max(2.5, (head / 2) * k);
  const el = cx - hr, er = cx + hr;
  const line = (x1: number, x2: number, cls: string) => `<line x1="${x1.toFixed(1)}" y1="${(sy + 3).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${hy.toFixed(1)}" class="${cls}"/>`;
  const box = (x: number) => `<rect x="${(x - 3.5).toFixed(1)}" y="${(sy - 4).toFixed(1)}" width="7" height="7" rx="1" class="ctc-spk"/>`;
  return `<svg class="ctc-plan" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="room ${room}: speakers ${spkr} m apart, listener ${dist} m away, ears ${(head * 100).toFixed(1)} cm apart">`
    + line(sl, el, 'ctc-near') + line(sr, er, 'ctc-near') + line(sl, er, 'ctc-cross') + line(sr, el, 'ctc-cross')
    + box(sl) + box(sr)
    + `<circle cx="${cx}" cy="${hy.toFixed(1)}" r="${hr.toFixed(1)}" class="ctc-head"/>`
    + `<path d="M${(cx - 1.6).toFixed(1)} ${(hy - hr + 0.4).toFixed(1)} L${cx} ${(hy - hr - 2).toFixed(1)} L${(cx + 1.6).toFixed(1)} ${(hy - hr + 0.4).toFixed(1)}" class="ctc-nose"/>`
    + `<rect x="${VW - 25}" y="${VH - 10}" width="23" height="8" rx="1.2" class="ctc-room ctc-room-${room}"/>`
    + `<text x="${VW - 13.5}" y="${VH - 4.3}" class="ctc-room-ink">ROOM ${room}</text>`
    + '</svg>';
}

export const CTC1: InsertFace = {
  id: 'CTC-1', model: 'M705C', label: 'Crosstalk Canceller', groups: [], panel: PANEL,
  html: (s) => ({ plan: plan(s) }),
};
