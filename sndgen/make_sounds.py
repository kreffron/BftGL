# Battle sounds, synthesised offline with simple physical models and an outdoor reverb, then encoded as MP3 and embedded in sounds.js.
import numpy as np, subprocess, base64, json, os
from scipy.signal import butter, lfilter, fftconvolve
SR=32000; rng=np.random.default_rng(7)
def bp(x,lo,hi,o=2):b,a=butter(o,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,x)
def lp(x,f,o=2):b,a=butter(o,f/(SR/2));return lfilter(b,a,x)
def hp(x,f,o=2):b,a=butter(o,f/(SR/2),'high');return lfilter(b,a,x)
def env(n,att,dec):t=np.arange(n)/SR;return np.minimum(1,t/max(att,1e-4))*np.exp(-t/dec)
def noise(n):return rng.standard_normal(n)
def ir(sec=1.6,decay=.45,early=((.09,.16),(.23,.11),(.41,.07),(.7,.04)),wet=.025):
    n=int(SR*sec);h=noise(n)*np.exp(-np.arange(n)/SR/decay)*wet;h=lp(h,3500);h[0]=1
    for d,g in early:k=int(d*SR);h[k:k+int(.02*SR)]+=g*lp(noise(int(.02*SR)),2500)*np.hanning(int(.02*SR))
    return h
IR=ir();IRB=ir(2.6,.9,((.18,.25),(.45,.18),(.9,.12),(1.4,.08)),.03);IRS=ir(.4,.08,(),.02)
def norm(x,p=.9):return x/np.max(np.abs(x))*p
def musket():
    n=int(.35*SR);crack=hp(noise(n),1800)*env(n,.0004,.006)*1.0;whoomp=lp(noise(n),700)*env(n,.002,.06)*.9;body=bp(noise(n),200,1500)*env(n,.001,.025)*.6
    x=crack+whoomp+body;return norm(fftconvolve(x,IR)[:int(1.6*SR)]*np.linspace(1,0,int(1.6*SR))**.5)
def volley(k,spread):
    out=np.zeros(int((spread+1.8)*SR))
    for i in range(k):
        m=musket();s=int(rng.gamma(2,spread/4)*SR) if rng.random()<.85 else int(rng.random()*spread*SR);s=min(s,len(out)-len(m)-1);out[s:s+len(m)]+=m*rng.uniform(.35,1)
    return norm(out)
def cannon(boom=55,tail=2.8):
    n=int(tail*SR);t=np.arange(n)/SR
    thump=np.sin(2*np.pi*(boom*t*np.exp(-t*1.2)))*env(n,.002,.25)*1.2
    blast=lp(noise(n),900)*env(n,.001,.18)*1.1+hp(noise(n),2000)*env(n,.0005,.012)*.5
    rumble=lp(noise(n),180,3)*env(n,.05,.9)*.9
    x=thump+blast+rumble;return norm(fftconvolve(x,IRB)[:int((tail+1.2)*SR)]*np.linspace(1,0,int((tail+1.2)*SR))**.4)
def shell():
    n=int(1.6*SR);x=lp(noise(n),1500)*env(n,.001,.12)*1.2+bp(noise(n),2000,6000)*env(n,.01,.35)*.25+np.sin(2*np.pi*70*np.arange(n)/SR)*env(n,.002,.15)*.6
    return norm(fftconvolve(x,IR)[:int(2.4*SR)])
def steel(f0):
    n=int(.7*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for r,g,d in ((1,1,.18),(2.76,.6,.12),(5.40,.4,.07),(8.93,.25,.05),(13.3,.15,.03)):x+=g*np.sin(2*np.pi*f0*r*t+rng.random()*6)*np.exp(-t/d)
    x+=hp(noise(n),3000)*env(n,.0003,.004)*1.5;return norm(fftconvolve(x,IRS)[:int(1.0*SR)])
def drum():
    n=int(.35*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*185*t)*np.exp(-t/.05)*.8+bp(noise(n),1500,7000)*env(n,.0005,.06)*.9;return norm(fftconvolve(x,IRS)[:int(.6*SR)])
def voice(f0,dur,vowel=((750,1.0),(1150,.6),(2500,.25))):
    n=int(dur*SR);t=np.arange(n)/SR;f=f0*(1+.08*np.sin(2*np.pi*5*t+rng.random()*6))*(1+.18*np.minimum(1,t/(dur*.3)))
    ph=np.cumsum(f)/SR;src=((ph%1)<.35).astype(float)-.35;src=src+noise(n)*.15
    y=sum(g*bp(src,F*.85,F*1.15,2) for F,g in vowel);return y*env(n,.06,dur*.6)
def cheer():
    out=np.zeros(int(2.6*SR))
    for i in range(36):
        d=rng.uniform(.9,1.6);v=voice(rng.uniform(105,190),d,((rng.uniform(650,820),1),(rng.uniform(1050,1250),.6),(2500,.2)));s=int(rng.uniform(0,.5)*SR);out[s:s+len(v)]+=v*rng.uniform(.4,1)
    return norm(fftconvolve(out,IR)[:len(out)+int(.6*SR)])
S={'musket1':musket(),'musket2':musket(),'musket3':musket(),'volley1':volley(70,.5),'volley2':volley(110,.9),'cannon1':cannon(52),'cannon2':cannon(62,2.4),'cannon3':cannon(46,3.2),
   'shell':shell(),'steel1':steel(820),'steel2':steel(1040),'steel3':steel(690),'drum':drum(),'cheer':cheer()}
out={}
for k,x in S.items():
    wav=f'/tmp/snd/{k}.wav';mp3=f'/tmp/snd/{k}.mp3';import scipy.io.wavfile as wf;wf.write(wav,SR,(np.clip(x,-1,1)*32000).astype(np.int16))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-ac','1','-b:a','56k',mp3],check=True);out[k]=base64.b64encode(open(mp3,'rb').read()).decode()
js='/* battle sounds, synthesised offline (sndgen/make_sounds.py) and stored as MP3; real recordings in a sounds/ folder with the same names take their place */\nwindow.SNDB='+json.dumps(out)+';\n'
open('/home/claude/thames/v5/sounds.js','w').write(js);print({k:len(v)//1024 for k,v in out.items()},'total KB',len(js)//1024)
