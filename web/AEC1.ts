/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M705E, the echo canceller (was AEC-1, which stays the id of its DSP; numbered in the family of the M705
 * Hybrid Network; user, 2026-12-12: "i would like an echo cancelation … these should be in the process
 * rack"). Its program is a microphone, its KEY the far end (what that room's loudspeaker plays); it learns the room's
 * path from the speaker to the microphone and takes that echo away (Ward-Beck-Plugin-Core inserts/src/aec.rs).
 *
 *   FAR      green: the far end is talking (there is something to cancel)
 *   TALK     amber: the room is talking over it (double talk): learning holds, nothing suppressed
 *   6 · 20   green: the echo is down over 6 dB, over 20 dB
 *   ADAPT    how fast it learns (0: frozen)               TAIL      how long a room, 20 … 500 ms
 *   SUPPRESS the residual, further down while only the far end talks, 0 … 40 dB
 *   KEY DLY  the KEY held back, when it arrives before its echo, 0 … 1000 ms
 *   RESET    forget the room                              IN        the red key: in / out (out: straight through)
 */

import type { InsertFace, Panel } from '../../src/modules/insert-rack';
import { keyName } from '../../src/modules/insert-kit';

const W = 55.49, L = 14, R = 41.5;

const PANEL: Panel = {
  w: W, top: 196, bottom: 20,
  items: [
    { kind: 'led', label: 'FAR (the far end is talking)', at: [7, 188], colour: 'green', meter: 'far', size: 3.6 },
    { kind: 'text', at: [7, 182.6], s: 'FAR', size: 2.1 },
    { kind: 'led', label: 'TALK (the room talks over the far end: learning holds)', at: [20.5, 188], colour: 'amber', meter: 'dt', size: 3.6 },
    { kind: 'text', at: [20.5, 182.6], s: 'TALK', size: 2.1 },
    { kind: 'led', label: 'echo down over 6 dB', at: [34.5, 188], colour: 'green', meter: 'cancel6', size: 3.6 },
    { kind: 'text', at: [34.5, 182.6], s: '6', size: 2.1 },
    { kind: 'led', label: 'echo down over 20 dB', at: [48, 188], colour: 'green', meter: 'cancel20', size: 3.6 },
    { kind: 'text', at: [48, 182.6], s: '20', size: 2.1 },
    { kind: 'knob', cap: 'green', key: 'adapt', label: 'ADAPT', at: [L, 166], d: 11, min: 0, max: 100, step: 1, unit: '%', scale: [[0, '0'], [50, '50'], [100, '100']] },
    { kind: 'text', at: [L, 153], s: 'ADAPT' },
    { kind: 'knob', cap: 'orange', key: 'tail_ms', label: 'TAIL', at: [R, 166], d: 11, min: 20, max: 500, step: 1, log: true, unit: 'ms', scale: [[20, '20'], [100, '100'], [500, '500']] },
    { kind: 'text', at: [R, 153], s: 'TAIL ms' },
    { kind: 'knob', cap: 'red', key: 'suppress_db', label: 'SUPPRESS', at: [L, 138], d: 11, min: 0, max: 40, step: 0.5, unit: 'dB', scale: [[0, '0'], [20, '20'], [40, '40']] },
    { kind: 'text', at: [L, 125], s: 'SUPPRESS' },
    { kind: 'knob', cap: 'orange', key: 'key_ms', label: 'KEY DLY', at: [R, 138], d: 11, min: 0, max: 1000, step: 1, unit: 'ms', scale: [[0, '0'], [500, '500'], [1000, '1k']] },
    { kind: 'text', at: [R, 125], s: 'KEY DLY' },
    // the output's small square VU, the module's width
    { kind: 'vu', at: [W / 2, 96], w: 50, h: 35, meter: 'vu', square: true },
    { kind: 'push', key: 'reset', label: 'RESET (forget the room)', at: [L, 60], d: 9.2, colour: 'black' },
    { kind: 'text', at: [L, 52.6], s: 'RESET', size: 2.2 },
    { kind: 'led', label: 'IN', at: [W / 2, 46], colour: 'red', meter: 'lamp' },
    { kind: 'wire', from: [W / 2, 46], to: [W / 2, 34] },
    { kind: 'push', key: 'insert', label: 'IN (lit: cancelling)', at: [W / 2, 34], d: 9, colour: 'red' },
    // its short name letter over letter beside the key (user, 2026-12-13: every on key named as the M466's EQ / INS)
    keyName('AEC', [W / 2, 34]),
  ],
};

export const AEC1: InsertFace = {
  id: 'AEC-1', model: 'M705E', label: 'Echo Canceller', groups: [], panel: PANEL, keyed: true,
  // the VU off the output (0 VU = −20 dBFS, as the M466S's)
  meters: (live) => (live ? { ...live.meters, vu: Math.max(-120, ...(live.out_dbfs ?? [])) + 20 } : {}),
};
