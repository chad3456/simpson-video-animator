import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
for f in sys.argv[1:]:
    raw=subprocess.run(["ffmpeg","-loglevel","error","-i",f,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    a=np.frombuffer(raw,np.int16).astype(np.float32)/32768
    segs,info=m.transcribe(a,task="translate",vad_filter=True)
    print("==",f,info.language,flush=True)
    for s in segs: print(f"{s.start:6.1f}-{s.end:6.1f} {s.text.strip()}",flush=True)
