# Test: ECHO bucket

The M705E echo cancellers and M705C crosstalk cancellers as inserts (the ids of their DSP: AEC-1 and CTC-1).

## Automated

DSP (in Ward-Beck-Plugin-Core): `cargo test -p wbs-inserts` — the AEC learns a room (over 25 dB of echo gone), keeps a
talker who speaks over the far end, passes straight through without a KEY; the CTC's geometry matches the Python's and
it cancels the modelled crosstalk at the far ear; golden files `tests/golden/AEC-1.json`, `CTC-1.json`.

Face, from the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs Echo.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists: links, the XTM opened headless on PROCESSING → ECHO
(at least 10 modules, M705E and M705C shown, nothing spilling out of a module), and `/api/racks` when the Tap answers.

## By hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM, PROCESSING → ECHO.

1. On an M705E pick a microphone's flow on the RECEIVER and the far end (what its loudspeaker plays) on KEY.
2. Play the far end alone: FAR lights, then 6 and 20 as it learns; the microphone's echo falls in the OUT bars.
3. Talk into the microphone over it: TALK lights, the voice comes through.
4. RESET: the 6 / 20 lamps go out and it learns again. TAIL longer for a bigger room; KEY DLY when the KEY is early.
5. On an M705C pick a stereo binaural flow; set SPKR, DIST, HEAD to the speakers and the listener: the plan follows.
   Listen on the speakers from the sweet spot: sound outside the speakers. DEPTH 0: plain stereo.
