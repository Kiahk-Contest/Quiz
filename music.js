/* Background music – drop-in, self-contained (no dependencies, no changes needed to your site).
   Usage: <script src="music.js"></script>   (anywhere in the page, e.g. before </body>)
   Optional: set  window.MUSIC_FILE="music.mp3"  BEFORE this script to use your own audio file instead
   of the built-in synthesized ambient music. The button picks up your site's CSS variables
   (--pri, --panel, --line, --glow) if they exist, and falls back to a purple look otherwise. */
(function(){
 if(window.__bgMusicLoaded)return;window.__bgMusicLoaded=true;
 const MUSIC_FILE=window.MUSIC_FILE||"";
 function boot(){
  /* ----- button + styles (injected) ----- */
  const st=document.createElement("style");
  st.textContent="#bgmus{position:fixed;bottom:16px;left:16px;z-index:2147483000;width:48px;height:48px;border-radius:50%;"+
   "border:2px solid var(--line,#7c4dff);background:var(--panel,#1a1030);color:var(--pri,#c9a7ff);font-size:22px;line-height:1;"+
   "display:grid;place-items:center;box-shadow:0 0 14px var(--glow,rgba(124,77,255,.5));padding:0;cursor:pointer}"+
   "#bgmus.wait{animation:bgmuspulse 1.6s infinite}"+
   "@keyframes bgmuspulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}";
  document.head.appendChild(st);
  const btn=document.createElement("button");
  btn.id="bgmus";btn.title="تشغيل / إيقاف الموسيقى";btn.setAttribute("aria-label","الموسيقى");btn.textContent="🔇";
  document.body.appendChild(btn);
  const $=()=>btn;

  /* ----- music engine (same as original) ----- */
  const CH=[[146.83,220,261.63,349.23],[116.54,174.61,233.08,293.66],[130.81,196,261.63,329.63],[110,164.81,220,277.18]],
   BL=[587.33,698.46,783.99,880,1046.5];
  let ctx,master,fx,audio,tp,tb,ci=0,playing=false;
  function init(){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;
   const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1800;
   const d=ctx.createDelay(1);d.delayTime.value=.42;const fb=ctx.createGain();fb.gain.value=.38;
   const dl=ctx.createBiquadFilter();dl.type="lowpass";dl.frequency.value=1500;
   fx=ctx.createGain();fx.connect(lp);lp.connect(master);fx.connect(d);d.connect(dl);dl.connect(fb);fb.connect(d);dl.connect(master);master.connect(ctx.destination)}
  function tone(f,t,dur,type,vol,att){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.linearRampToValueAtTime(0,t+dur);
   o.connect(g);g.connect(fx);o.start(t);o.stop(t+dur+.1)}
  function chord(){const t=ctx.currentTime,c=CH[ci++%CH.length];
   c.forEach(f=>{tone(f,t,10,"sine",.07,3);tone(f*1.003,t,10,"triangle",.025,3.5)});tone(c[0]/2,t,10,"sine",.06,3)}
  function bell(){if(!playing||!ctx)return;const f=BL[Math.random()*BL.length|0],t=ctx.currentTime+.05;
   [[f,.05],[f*2.76,.015]].forEach(([fr,v])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=fr;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+5);
    o.connect(g);g.connect(fx);o.start(t);o.stop(t+5.2)});
   tb=setTimeout(bell,3500+Math.random()*4500)}
  function want(){try{return localStorage.getItem("kq_music")!=="off"}catch(e){return true}}
  function save(v){try{localStorage.setItem("kq_music",v?"on":"off")}catch(e){}}
  function ui(){const b=$();b.textContent=playing?"🔊":"🔇";b.classList.toggle("wait",!playing&&want())}
  async function start(){if(playing)return;playing=true;ui();
   try{
    if(MUSIC_FILE){if(!audio){audio=new Audio(MUSIC_FILE);audio.loop=true;audio.volume=.4}await audio.play()}
    else{if(!ctx)init();await ctx.resume();master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.45,ctx.currentTime,.8);
     chord();clearInterval(tp);tp=setInterval(chord,8000);clearTimeout(tb);tb=setTimeout(bell,2500)}
   }catch(e){playing=false;ui()}}
  function stop(){playing=false;clearInterval(tp);clearTimeout(tb);
   if(MUSIC_FILE){if(audio)audio.pause()}
   else if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.3);setTimeout(()=>{if(!playing)ctx.suspend()},1200)}
   ui()}
  btn.onclick=()=>{if(playing){stop();save(false)}else{start();save(true)}};
  const first=e=>{["click","touchend","keydown"].forEach(t=>document.removeEventListener(t,first,true));
   if(want()&&!(e.target&&e.target.closest&&e.target.closest("#bgmus")))start()};
  ["click","touchend","keydown"].forEach(t=>document.addEventListener(t,first,true));
  document.addEventListener("visibilitychange",()=>{if(!playing)return;
   if(document.hidden){MUSIC_FILE?audio.pause():ctx.suspend()}else{MUSIC_FILE?audio.play():ctx.resume()}});
  ui();
  window.Music={start,stop};
 }
 if(document.body)boot();else document.addEventListener("DOMContentLoaded",boot);
})();
