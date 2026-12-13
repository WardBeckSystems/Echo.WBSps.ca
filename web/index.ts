/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The ECHO rack (PROCESSING; user, 2026-12-12: "i would like an echo cancelation … these should be in the process
 * rack"): echo and crosstalk cancellers as inserts on any flow, their DSP in Ward-Beck-Plugin-Core/inserts (aec.rs,
 * ctc.rs) run by the Audio Tap (/api/racks). One rack of ten:
 *
 *   AEC-1 ×6  the echo canceller: a microphone in, its KEY the far end, the room's echo of the far end taken out
 *   CTC-1 ×4  the crosstalk canceller: a pair of loudspeakers made to play binaural as headphones do
 *
 * and a second rack of ten (DSP Modules Audit 2026-12-13, 2026|59, XTM#120: "a second ECHO rack"):
 *
 *   M401F ×10 the feedback suppressor: a howl found and notched, one per PA zone, press room, wedge or talkback
 *             speaker (its face in its own repo, Feedback-Suppressor.WBSps.ca)
 */

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';
import { AEC1 } from './AEC1';
import { CTC1 } from './CTC1';
import { M401F } from '../../Feedback-Suppressor.WBSps.ca/web/M401F';

const at = (id: string, n: number) => (n === 1 ? id : `${id}.${n}`);
export const ECHO_FACES: InsertFace[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ ...AEC1, id: at('AEC-1', n) })),
  ...[1, 2, 3, 4].map((n) => ({ ...CTC1, id: at('CTC-1', n) })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ ...M401F, id: at('M401F', n), rackBreak: n === 1 })),
];

export class EchoView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, ECHO_FACES, 'ECHO').build();
    return this;
  }
}
