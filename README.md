# Echo.WBSps.ca

The ECHO bucket of the Ward-Beck XTM (PROCESSING → ECHO): echo and crosstalk cancellers as inserts on any flow. A bucket of
ten: six AEC-1, four CTC-1.

| Module | | Face |
|---|---|---|
| **AEC-1** | Echo Canceller (2026\|59) | FAR, TALK, 6 and 20 dB lamps; ADAPT, TAIL, SUPPRESS, KEY DLY; the output VU; RESET; IN |
| **CTC-1** | Crosstalk Canceller (2026\|59) | the plan (speakers, head, near and crosstalk paths, the ROOM badge); SPKR, DIST, HEAD, DEPTH, ROOM, LOW CUT; IN |

**AEC-1.** Its program is a microphone, its KEY (the second receiver) the far end: what that room's loudspeaker plays.
It learns the path from the speaker to the microphone and takes that echo out, leaving the talker in the room. A
partitioned block frequency-domain adaptive filter (blocks of 256, 512-point FFT, NLMS, 20 … 500 ms of TAIL); learning
holds while the room talks over the far end (TALK) and while the far end is silent; SUPPRESS takes the residual further
down while only the far end talks; KEY DLY holds the KEY back when it arrives before its echo. 256 samples late. Every
channel its own filter, one KEY for all. Without a KEY: straight through. Out flow `<source>.EchoFree`.

**CTC-1.** A pair of loudspeakers played as headphones (binaural recordings, after
[Curly-Mo/crosstalk_cancellation](https://github.com/Curly-Mo/crosstalk_cancellation)): each speaker is sent the other's
feed upside down, as late and as dark (the head shadow) as the crosstalk that reaches the far ear, so they cancel there.
The geometry sets the delay and the level: SPKR apart, DIST away, HEAD (the ears apart). The Python's recursive sum is run
as a cross-coupled feedback loop, sample by sample; LOW CUT keeps the bass (where the ears hear alike) out of it, DEPTH
scales it. Channels in pairs. Out flow `<source>.Transaural`.
ROOM: every CTC-1 says which room its speakers are in, A … E, its badge in the room's colour (A red, B blue, C green,
D pink, E amber, as Spatial Intercom's); it also keeps the five rooms' settings (simulation, reflections, shape, surface
attenuation, shelves). It takes Spatial Intercom's per-user XTC settings as they are (centimetres). The library under it
(`inserts/src/xtc.rs`: the geometry, the rooms, and Colin Fahy's Python rewritten in Rust, bit-exact) and the notes on
both XTCs ([`inserts/reference/XTC.md`](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core/blob/main/inserts/reference/XTC.md))
are in Plugin-Core.

The DSP is Rust in [Ward-Beck-Plugin-Core](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core) `inserts/src/aec.rs`
and `ctc.rs` (unit tests and golden files there), run by the
[Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) (`apps/racks`, `/api/racks`). One file per
module describes its face (`web/AEC1.ts`, `web/CTC1.ts`), the bucket in `web/index.ts`; the XTM's
`src/modules/insert-rack.ts` draws and drives them.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
