'use strict';

// 与动画共用起点，所有声音交给已经由游戏解锁的音频时钟，切场时可一次淡出。
function startPressAudio(offset=0){
  const silent=()=>{};
  if(typeof sound==='undefined'||!sound||typeof audioCtx==='undefined'||!audioCtx||audioCtx.state==='closed')return silent;
  const ctx=audioCtx, start=ctx.currentTime-offset, output=ctx.createGain(), voices=new Set();
  output.connect(ctx.destination);
  let stopped=false;
  function stop(){
    if(stopped||!voices.size||ctx.state==='closed')return;
    stopped=true;
    const t=ctx.currentTime;
    output.gain.setValueAtTime(1,t);
    output.gain.linearRampToValueAtTime(0,t+.03);
    for(const source of voices)source.stop(t+.032);
  }

  // 所有摩擦声共用一段噪声，错开采样起点。短声自然衰减，底噪维持至收尾。
  const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  function voice(source,node,at,length,level,pan,attack,hold=0){
    const t=start+at, end=t+length, volume=ctx.createGain();
    node.connect(volume);
    if(ctx.createStereoPanner){
      const pos=ctx.createStereoPanner();
      pos.pan.value=pan;
      volume.connect(pos).connect(output);
    }else volume.connect(output);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(level,t+attack);
    if(hold)volume.gain.setValueAtTime(level,t+hold);
    volume.gain.exponentialRampToValueAtTime(.00002,end);
    voices.add(source);
    source.onended=()=>{voices.delete(source);if(!voices.size)output.disconnect()};
    if(node===source)source.start(t);
    else source.start(t,Math.random());
    source.stop(end);
  }
  function rub(at,length,from,to,level,pan=0,attack=.005,hold=0){
    if(at<offset)return;
    const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    src.buffer=noise;
    src.loop=true;
    src.connect(filter);
    filter.type='bandpass';
    filter.Q.value=.86;
    filter.frequency.setValueAtTime(from,start+at);
    filter.frequency.exponentialRampToValueAtTime(to,start+at+length);
    voice(src,filter,at,length,level,pan,attack,hold);
  }
  function ring(at,length,from,to,level,pan=0){
    if(at<offset)return;
    const src=ctx.createOscillator();
    src.frequency.setValueAtTime(from,start+at);
    src.frequency.exponentialRampToValueAtTime(to,start+at+length);
    voice(src,src,at,length,level,pan,.003);
  }
  function slap(t,weight,pan){
    ring(t,.21,124,59,.115*weight,pan);
    rub(t,.14,810,230,.4*weight,pan);
    rub(t+.012,.09,2850,1150,.105*weight,pan);
  }

  // 滚筒、回程、出纸、拍落。每一转与一沓报纸落定的画面对齐。
  rub(0,3.04,145,245,.23,-.12,.1,2.81);
  rub(.03,2.96,435,680,.065,.14,.23,2.71);
  for(let i=0;i<6;i++){
    const t=.62+i*.42, pan=i%2?.13:-.08;
    ring(t-.35,.23,96,54,.072,-.17);
    rub(t-.35,.14,560,240,.28,-.17);
    rub(t-.24,.25,740,3650,.135,pan,.16);
    rub(t-.118,.09,2480,1100,.09,pan,.024);
    slap(t,1+pan,pan);
  }

  // 街声接过机器的余响。车铃的两次撞击带有彼此接近的金属振动和短促杂音。
  rub(2.76,3.79,270,165,.115,0,.36,3.55);
  rub(2.92,3.54,780,1240,.037,.19,.42,3.22);
  for(const [t,hz,pan] of [[3.35,1125,-.39],[3.55,1117,-.22]]){
    rub(t,.06,3450,1190,.049,pan);
    ring(t,.93,hz,hz,.025,pan);
    ring(t,.79,hz+7,hz+7,.015,pan);
    ring(t,.51,hz*1.63,hz*1.63,.014,pan);
    ring(t,.25,hz*2.54,hz*2.54,.007,pan);
  }
  [3.08,3.49,3.94,4.32,4.76,5.17,5.61,6.03].forEach((t,i)=>{
    const pan=.45-i*.13, near=1-Math.abs(pan);
    rub(t,.17,i%2?345:305,105,.42*near,pan);
    rub(t+.058,.16,1620,620,.081*near,pan,.034);
  });
  for(const [t,pan] of [[4.05,.22],[4.95,-.18],[5.76,.32]]){
    rub(t,.33,780,3150,.105,pan,.14);
    rub(t+.14,.2,3200,810,.076,pan,.055);
  }

  // 纸面展开，边角弹过桌面，最后整份报纸落下。
  rub(6.35,.47,730,3100,.139,-.15,.25);
  rub(6.55,.26,3460,1350,.107,.1,.084);
  rub(6.71,.25,920,2450,.15,.18,.165);
  slap(6.94,1.28,0);
  return stop;
}
