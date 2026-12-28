"""Build compact per-language audio sprites from approved timing windows.
Original WAVs and signed continuations are not modified. Individual segments
are trimmed on quiet boundaries, level-matched and packed in a single MP3.
"""
import json, sys, wave, subprocess, pathlib, numpy as np
from collections import Counter
plan=json.load(open(sys.argv[1]));sources=json.load(open(sys.argv[2]))
root=pathlib.Path(__file__).resolve().parent.parent
bank={'es':{},'en':{}};pieces={'es':[],'en':[]};cursors={'es':0,'en':0};report=[];rate=24000; candidates={'es':{},'en':{}}
for b in plan:
    path=sources.get(b['id'])
    if not path:
        report.extend(dict(batch=b['id'],key=r['key'],reason='missing master') for r in b['rows']);continue
    with wave.open(path) as w:
        sr=w.getframerate()
        if w.getsampwidth()!=2 or sr!=48000:raise ValueError('Expected PCM16, 48 kHz')
        x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,w.getnchannels()).astype(np.float32).mean(axis=1)/32768.
    if abs(len(x)/sr-b['seconds'])>.1:raise ValueError('Unexpected master duration')
    lang=b['lang'];url='./assets/audio/'+lang+'/manuland-'+lang+'.mp3'
    for r in b['rows']:
        segment=x[round(r['from']*sr):round(r['to']*sr)]
        hop=round(sr*.02)
        rms=np.sqrt((segment[:len(segment)//hop*hop].reshape(-1,hop)**2).mean(axis=1))
        db=20*np.log10(np.maximum(rms,1e-9))
        edge_count=max(1,round(.24/.02))
        noise=float(np.median(np.r_[db[:edge_count],db[-edge_count:]]))
        threshold=max(-80,noise+12,float(db.max())-32)
        active=np.where(db>threshold)[0]
        # A solitary click at the beginning of a master is not part of its first utterance.
        if len(active)>1:
            groups=np.split(active,np.where(np.diff(active)>8)[0]+1)
            active=np.concatenate([g for g in groups if not (g[-1]*.02<.15 or g[0]*.02>(len(segment)/sr-.15))]) if any(not (g[-1]*.02<.15 or g[0]*.02>(len(segment)/sr-.15)) for g in groups) else np.array([],dtype=int)
        if not len(active) or db.max()<max(-60,noise+16):
            report.append(dict(batch=b['id'],key=r['key'],reason='silent/too quiet'));continue
        first,last=active[0]*hop,(active[-1]+1)*hop
        if first<.12*sr or last>len(segment)-.12*sr:
            report.append(dict(batch=b['id'],key=r['key'],reason='possible boundary overlap'));continue
        if last-first<.15*sr:
            report.append(dict(batch=b['id'],key=r['key'],reason='too short'));continue
        seg=segment[max(0,first-int(.075*sr)):min(len(segment),last+int(.095*sr))].copy()
        rms=float(np.sqrt(np.mean(seg**2)));peak=float(np.max(np.abs(seg)))
        gain=min(10**(-23/20)/max(rms,1e-9),10**(-1.5/20)/max(peak,1e-9),80)
        seg*=gain
        fade=int(sr*.012);seg[:fade]*=np.linspace(0,1,fade);seg[-fade:]*=np.linspace(1,0,fade)
        # 48 kHz -> 24 kHz with antialias filtering using scipy.
        from scipy.signal import resample_poly
        pcm=(resample_poly(seg,1,2).clip(-1,1)*32767).astype('<i2')
        # Prefer clear higher-SNR candidates, rather than retaining duplicate correction clips.
        score=float(db.max())-noise + .35*float(db.max())
        prev=candidates[lang].get(r['key'])
        if prev is None or score>prev[0]:
            candidates[lang][r['key']]=(score,pcm,b['id'])
for lang,choices in candidates.items():
    url='./assets/audio/'+lang+'/manuland-'+lang+'.mp3'
    for key,(_score,pcm,batch) in choices.items():
        start=cursors[lang]
        pieces[lang].append(pcm);gap=np.zeros(round(rate*.12),dtype='<i2');pieces[lang].append(gap)
        cursors[lang]+=len(pcm)+len(gap)
        bank[lang][key]={'url':url,'start':round(start/rate,6),'duration':round(len(pcm)/rate,6)}
        report.append(dict(batch=batch,key=key,file=url,start=round(start/rate,6),duration=round(len(pcm)/rate,6)))
for lang,data in pieces.items():
    if not data:continue
    dest=root/'assets'/'audio'/lang/('manuland-'+lang+'.mp3')
    pcm=np.concatenate(data)
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','64k',str(dest)],input=pcm.tobytes(),check=True)
(root/'js'/'voice-bank.js').write_text('// Generated natural voice index; timing in seconds.\nexport const voiceBank='+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';\n')
(root/'AUDIO-RESULTS.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('Clips', {l:len(c) for l,c in bank.items()});print('Durations',{l:round(c/rate,1) for l,c in cursors.items()})
print('Unresolved',[(r['batch'],r['key'],r['reason']) for r in report if 'reason' in r and r['key'] not in bank[r['batch'][:2]]])
