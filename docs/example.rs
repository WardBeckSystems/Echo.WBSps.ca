// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
// Cargo: wbs-inserts = { git = "https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core" }, serde_json = "1"
//! A microphone that hears only the loudspeaker: the M705E learns the room and takes the echo out.
use serde_json::json;
use wbs_inserts::Insert;

fn main() {
    let mut aec = Insert::new("AEC-1").unwrap().dsp; // the M705E; "CTC-1" is the M705C
    aec.set(json!({"tail_ms": 100.0, "suppress_db": 0.0}).as_object().unwrap()).unwrap();
    let mut s = 7u32; // noise for the far end
    let far: Vec<f32> = (0..48000 * 4).map(|_| { s ^= s << 13; s ^= s >> 17; s ^= s << 5; (s as f32 / u32::MAX as f32 - 0.5) * 0.6 }).collect();
    for n in (480..far.len()).step_by(480) {
        let key = &far[n..][..480];
        let mut mic: Vec<f32> = far[n - 144..][..480].iter().map(|x| x * 0.5).collect(); // 3 ms late, 6 dB down
        aec.process_keyed(48000, &mut [&mut mic], &[key]);
    }
    println!("the echo is {} dB down", aec.meters()["erle_db"]);
    assert_eq!(aec.meters()["cancel20"], true);
}
