/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The ECHO rack (PROCESSING; user, 2026-12-12: "i would like an echo cancelation … these should be in the process
 * rack"): echo and crosstalk cancellers as inserts on any flow, their DSP in Ward-Beck-Plugin-Core/inserts (aec.rs,
 * ctc.rs) run by the Audio Tap (/api/racks). One rack of ten (the ids of the DSP stay AEC-1 and CTC-1):
 *
 *   M705E ×6  the echo canceller: a microphone in, its KEY the far end, the room's echo of the far end taken out
 *   M705C ×4  the crosstalk canceller: a pair of loudspeakers made to play binaural as headphones do
 *
 * and a second rack of ten (DSP Modules Audit 2026-12-13, 2026|59, XTM#120: "a second ECHO rack"):
 *
 *   M401F ×10 the feedback suppressor: a howl found and notched, one per PA zone, press room, wedge or talkback
 *             speaker. Its face is in its own repo (Feedback-Suppressor.WBSps.ca); a module repo may not import
 *             another (tools/modular-check.mjs), so the shell (src/app.ts) hands its faces in as `more`.
 */

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';
import { AEC1 } from './AEC1';
import { CTC1 } from './CTC1';

const at = (id: string, n: number) => (n === 1 ? id : `${id}.${n}`);
export const ECHO_FACES: InsertFace[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ ...AEC1, id: at('AEC-1', n) })),
  ...[1, 2, 3, 4].map((n) => ({ ...CTC1, id: at('CTC-1', n) })),
];

export class EchoView {
  /** `more`: the faces of the racks after the first (rack 2: the M401Fs), each list starting a rack. */
  constructor(private el: HTMLElement, private more: InsertFace[] = []) {}
  build(): this {
    new InsertRack(this.el, [...ECHO_FACES, ...this.more.map((f, i) => (i ? f : { ...f, rackBreak: true }))], 'ECHO').build();
    return this;
  }
}
