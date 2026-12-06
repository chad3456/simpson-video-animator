import subprocess, sys, json, textwrap, os
F='/home/user/simpson-video-animator/explainer/engine/fonts'
def esc(s): return s.replace('\\','\\\\').replace("'", "’").replace(':','\\:').replace('%','\\%')
def make(inp, ss, dur, name, role, when, src, sub, out):
    lines=textwrap.wrap(sub, 62)
    tf=out+'.sub.txt'; open(tf,'w').write('\n'.join(lines))
    nw=40+len(name)*24; rw=30+len(role+'  ·  '+when)*10
    sh=len(lines)*32+20; sy=520-sh
    vf=(f"[1]noise=alls=12:allf=t,format=yuv420p[bg];"
        f"[0:v]scale=1000:562:force_original_aspect_ratio=decrease,pad=1000:562:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,pad=1016:578:8:8:color=0xf6f1e6[v];"
        f"[bg][v]overlay=132:46,"
        f"drawbox=x=170:y={sy}:w=940:h={sh}:color=0x1d1b19@0.82:t=fill,"
        f"drawtext=fontfile={F}/LibreFranklin.ttf:textfile='{tf}':x=(w-tw)/2:y={sy+12}:fontsize=24:line_spacing=8:fontcolor=0xffffff,"
        f"drawbox=x=96:y=560:w={nw}:h=58:color=0x1d1b19:t=fill,"
        f"drawtext=fontfile={F}/ArchivoBlack.ttf:text='{esc(name)}':x=116:y=572:fontsize=34:fontcolor=0xf6f1e6,"
        f"drawbox=x=110:y=618:w={rw}:h=38:color=0xffd23f:t=fill,"
        f"drawtext=fontfile={F}/LibreFranklin.ttf:text='{esc(role+'  ·  '+when)}':x=124:y=627:fontsize=20:fontcolor=0x1d1b19,"
        f"drawtext=fontfile={F}/LibreFranklin.ttf:text='{esc('Footage: '+src)}':x=w-tw-40:y=690:fontsize=15:fontcolor=0x4a4238,"
        f"fade=t=in:st=0:d=0.25,fade=t=out:st={dur-0.25}:d=0.25[o];"
        f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-17:TP=-1.5,afade=t=in:d=0.2,afade=t=out:st={dur-0.3}:d=0.3[a]")
    subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(ss),'-t',str(dur),'-i',inp,'-f','lavfi','-t',str(dur),'-i','color=c=0xefe7d6:s=1280x720:r=30',
        '-filter_complex',vf,'-map','[o]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','160k','-ar','48000','-ac','2',out],check=True)
spec=json.load(open(sys.argv[1]))
for c in spec: make(**c); print('ok',c['out'])
