# Echo.WBSps.ca

The ECHO bucket of the Ward-Beck XTM (PROCESSING → ECHO): echo and crosstalk cancellers as inserts on any flow. A bucket of
ten: six M705E, four M705C. They take their numbers from the family of the M705 Hybrid Network.

| Module | | Use it when |
|---|---|---|
| **M705E** | Echo Canceller (2026\|59) | a far end hears itself come back: its sound leaves a loudspeaker and enters your microphone |
| **M705C** | Crosstalk Canceller (2026\|59) | a binaural recording must play on two loudspeakers as it does on headphones |

Until 2026-12-17 the faces read AEC-1 and CTC-1. The ids did not change: the insert ids, the API, the parameters and the
saved settings still say `AEC-1` and `CTC-1` (a second copy is `AEC-1.2`).

## How to use

**M705E.** Put it on the microphone, before the microphone goes to the far end. Give its KEY the same feed that the loudspeaker plays.
Send its output, `<source>.EchoFree`, to the far end in place of the microphone. Let the far end talk alone for a few
seconds first: that is how it learns the room. Push RESET after you move the microphone or the loudspeaker.

**M705C.** Put it on a stereo flow, and send its output, `<source>.Transaural`, to the two loudspeakers. Measure the two
distances: the plan on the face follows SPKR, DIST and HEAD. Sit in the middle: the effect is only there. DEPTH at 0 is plain stereo.

## Controls

**M705E Echo Canceller**

| Control | |
|---|---|
| FAR | green: the far end talks, so there is something to cancel |
| TALK | amber: the room talks over the far end: learning holds, nothing is suppressed |
| 6, 20 | green: the echo is down more than 6 dB, more than 20 dB |
| ADAPT | how fast it learns, 0 … 100 % (70); 0: it keeps the room that it knows |
| TAIL ms | how long a room it can cancel, 20 … 500 ms (200); a change starts the learning again |
| SUPPRESS | takes what is left further down while only the far end talks, 0 … 40 dB (12) |
| KEY DLY | holds the KEY back when it arrives before its echo, 0 … 1000 ms (0) |
| VU | the output (0 VU = −20 dBFS) |
| RESET | forgets the room |
| IN (red key, AEC) | in or out (out: straight through, not late) |

**M705C Crosstalk Canceller**

| Control | |
|---|---|
| the plan | from above: the loudspeakers, the head, the near paths (white), the crosstalk that it cancels (red, dashed), the ROOM badge |
| SPKR m | the loudspeakers apart, 0.1 … 5 m |
| DIST m | the listener from the line between them, 0.2 … 5 m |
| HEAD cm | the ears apart, 12 … 30 cm (21.5) |
| DEPTH | how much of the crosstalk it cancels, 0 … 100 % (70) |
| ROOM | which room the loudspeakers are in, A … E: a label, it does not change the sound |
| LOW CUT Hz | under it nothing is cancelled, 20 … 1000 Hz (200) |
| IN (red key, CTC) | in or out (out: straight through) |

## How the M705E works

Its program is a microphone, its KEY (the second receiver) the far end: what that room's loudspeaker plays.
It learns the path from the speaker to the microphone and takes that echo out, leaving the talker in the room. A
partitioned block frequency-domain adaptive filter (blocks of 256, 512-point FFT, NLMS, 20 … 500 ms of TAIL); learning
holds while the room talks over the far end (TALK) and while the far end is silent; SUPPRESS takes the residual further
down while only the far end talks; KEY DLY holds the KEY back when it arrives before its echo. 256 samples late. Every
channel its own filter, one KEY for all. Without a KEY: straight through. Out flow `<source>.EchoFree`.

## How the M705C works

A pair of loudspeakers played as headphones (binaural recordings, after
[Curly-Mo/crosstalk_cancellation](https://github.com/Curly-Mo/crosstalk_cancellation)): each speaker is sent the other's
feed upside down, as late and as dark (the head shadow) as the crosstalk that reaches the far ear, so they cancel there.
The geometry sets the delay and the level: SPKR apart, DIST away, HEAD (the ears apart). The Python's recursive sum is run
as a cross-coupled feedback loop, sample by sample; LOW CUT keeps the bass (where the ears hear alike) out of it, DEPTH
scales it. Channels in pairs. Out flow `<source>.Transaural`.
ROOM: every M705C says which room its speakers are in, A … E, its badge in the room's colour (A red, B blue, C green,
D pink, E amber, as Spatial Intercom's); it also keeps the five rooms' settings (simulation, reflections, shape, surface
attenuation, shelves). It takes Spatial Intercom's per-user XTC settings as they are (centimetres). The library under it
(`inserts/src/xtc.rs`: the geometry, the rooms, and Colin Fahy's Python rewritten in Rust, bit-exact) and the notes on
both XTCs ([`inserts/reference/XTC.md`](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core/blob/main/inserts/reference/XTC.md))
are in Plugin-Core.

## Where the code is

The DSP is Rust in [Ward-Beck-Plugin-Core](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core) `inserts/src/aec.rs`
and `ctc.rs` (unit tests and golden files there), run by the
[Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) (`apps/racks`, `/api/racks`). One file per
module describes its face (`web/AEC1.ts`, `web/CTC1.ts`), the bucket in `web/index.ts`; the XTM's
`src/modules/insert-rack.ts` draws and drives them.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
