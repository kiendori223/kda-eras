window.mountKdaMotion = () => {
  'use strict';
  const root=document.getElementById('top');if(!root?.classList.contains('member-intro'))return;
  const $=id=>document.getElementById(id);
  const profiles=[
    {slug:'ahri',name:'Ahri',key:'R → E',ability:'Phi Hồ → Hôn Gió',total:3700,cover:2400,cue:'Lướt Phi Hồ, rồi gửi một Hôn Gió'},
    {slug:'akali',name:'Akali',key:'W',ability:'Làn sương → mở thông tin',total:3800,cover:2400,cue:'Mờ dần trong sương, rồi mở phần thông tin'},
    {slug:'kaisa',name:'Kai’Sa',key:'E → R → Q',ability:'Cơn Mưa Icathia',total:5100,cover:3500,cue:'Tàng hình → áp sát → Cơn Mưa Icathia'},
    {slug:'evelynn',name:'Evelynn',key:'E',ability:'Yêu Ảnh → Quất Roi',total:3850,cover:2700,cue:'Mờ dần trong Yêu Ảnh, rồi tung Quất Roi'}
  ];
  const slides=profiles.map(p=>$('intro-'+p.slug));
  const buttons=[...root.querySelectorAll('[data-intro-index]')];
  const fx=$('intro-fx'),veil=fx.querySelector('.fx-veil'),heart=fx.querySelector('.fx-heart');
  const smoke=fx.querySelector('.fx-smoke'),spirit=fx.querySelector('.fx-spirit'),stealth=fx.querySelector('.fx-stealth');
  const energy=fx.querySelector('.fx-energy'),rings=[...energy.children],volley=fx.querySelector('.fx-volley'),rush=fx.querySelector('.fx-rush');
  const lash=fx.querySelector('.fx-lash'),lashShadow=fx.querySelector('.lash-shadow'),lashEdge=fx.querySelector('.lash-edge'),cut=fx.querySelector('.fx-cut');
  const split=fx.querySelector('.fx-split'),panes=[...split.children],blade=fx.querySelector('.fx-blade'),bladePaths=[...blade.querySelectorAll('path')];
  const fog=fx.querySelector('.fx-smoke-screen'),fragments=fx.querySelector('.fx-icathia-fragments'),missiles=fx.querySelector('.fx-icathia-missiles');
  const missilePaths=[...missiles.querySelectorAll('.icathia-flight')],missileHeads=[...missiles.querySelectorAll('.icathia-head')],cracks=[...missiles.querySelectorAll('.icathia-crack')];
  const edges=[[0,0],[48,0],[100,0],[100,100],[47,100],[0,100]],impact=[63,43];
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let motion=!preference.matches,current=0,busy=false,serial=0,raf=0,finishCurrent=null,inView=true,phase='idle';
  const cache=new Map(),clamp=x=>Math.max(0,Math.min(1,x)),range=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>1-Math.pow(1-clamp(x),3);
  const asset=(slug,name='gesture')=>(name==='volley'?'assets/intro-v3/':'assets/intro-v2/')+slug+'/'+name+(name==='poster'?'.png':'.webp');
  function preload(url){
    if(cache.has(url))return cache.get(url);
    const promise=new Promise(resolve=>{let done=false;const im=new Image();const complete=ok=>{if(done)return;done=true;clearTimeout(timer);resolve(ok);};const timer=setTimeout(()=>complete(false),8000);im.onload=()=>complete(true);im.onerror=()=>complete(false);im.src=url;});
    cache.set(url,promise);return promise;
  }
  function warm(index) { /* Assets load when the article reaches this character. */ }
  function syncIdle(){ slides.forEach(s=>{const i=s.querySelector('.intro-idle');i.hidden=true;i.removeAttribute('src');}); }
  function lock(value){busy=value;root.classList.toggle('is-transitioning',value);root.setAttribute('aria-busy',String(value));buttons.forEach(b=>b.disabled=value);$('intro-next').disabled=value;$('intro-skip-effect').hidden=!value;}
  function motionLabel(){$('intro-motion').setAttribute('aria-pressed',String(motion));$('intro-motion').textContent='Chuyển động: '+(motion?'bật':'tắt');}
  function show(index,animate=true){
    current=index;const p=profiles[index];root.dataset.member=p.slug;
    slides.forEach((s,i)=>{s.hidden=i!==index;s.classList.toggle('is-current',i===index);s.classList.toggle('is-entering',i===index&&animate&&motion);});
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $('intro-key').textContent=p.key;$('intro-ability').textContent=p.ability;$('intro-cue').textContent=p.cue;
    $('intro-destination').textContent=index<3?'Gặp '+profiles[index+1].name:'Vào e-magazine';
    $('intro-status').textContent=String(index+1).padStart(2,'0')+' / 04 — '+p.name;
    warm(index);syncIdle();
  }
  function prepareSplit(){
    const source=[...root.children].filter(el=>el.matches('.intro-topline,.intro-scenery,.intro-slides,.intro-controls,.intro-bottomline'));
    const colors=getComputedStyle(root);
    for(const pane of panes){
      pane.replaceChildren();const scene=document.createElement('div');scene.className='split-scene is-smoked';scene.inert=true;scene.setAttribute('aria-hidden','true');
      for(const name of ['--member-accent','--member-glow','--member-deep'])scene.style.setProperty(name,colors.getPropertyValue(name));
      for(const el of source){const copy=el.cloneNode(true);for(const node of [copy,...copy.querySelectorAll('*')]){if(node.id==='intro-next')node.classList.add('split-next');node.removeAttribute('id');node.classList.remove('is-entering');if(node.matches('img'))node.removeAttribute('src');}scene.append(copy);}
      pane.append(scene);
    }
  }

  function prepareFragments(){
    fragments.replaceChildren();
    for(let i=0;i<edges.length;i++){
      const a=edges[i],b=edges[(i+1)%edges.length],pane=document.createElement('div');
      pane.className='icathia-shard';pane.inert=true;
      pane.style.clipPath=`polygon(${impact[0]}% ${impact[1]}%,${a[0]}% ${a[1]}%,${b[0]}% ${b[1]}%)`;
      const dx=(a[0]+b[0])/2-impact[0],dy=(a[1]+b[1])/2-impact[1],length=Math.hypot(dx,dy);
      pane.dataset.dx=dx/length;pane.dataset.dy=dy/length;
      const scene=volley.querySelector('.volley-stage').cloneNode(true);scene.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      pane.append(scene);fragments.append(pane);
    }
  }
  function clearEffects(){
    cancelAnimationFrame(raf);fx.classList.remove('is-running');
    for(const el of fx.querySelectorAll('*'))if(el instanceof SVGElement||el instanceof HTMLElement)el.removeAttribute('style');
    panes.forEach(p=>p.replaceChildren());fragments.replaceChildren();fx.removeAttribute('style');root.append(fx);
    slides.forEach(slide=>{slide.querySelector('.intro-portrait').removeAttribute('style');slide.querySelector('.intro-copy').removeAttribute('style');slide.querySelector('.intro-name').removeAttribute('style');const g=slide.querySelector('.intro-gesture');g.hidden=true;g.removeAttribute('src');slide.querySelector('.intro-poster').hidden=false;});
    $('intro-volley').removeAttribute('src');root.querySelectorAll(':scope > .intro-topline,:scope > .intro-controls,:scope > .intro-bottomline').forEach(n=>n.removeAttribute('style'));$('intro-rush').removeAttribute('src');phase='idle';syncIdle();
  }
  function scrollToArchive(){window.KDA_MOTION_COVER?.();}
  async function go(target){
    if(busy||target===current||target<0||target>4)return;
    const exit=target===4,p=profiles[current],slide=slides[current],token=++serial;
    if(!motion){if(exit)scrollToArchive();else show(target,false);return;}
    // Entry animations use fill-mode:both. Release them before ability effects
    // so the opacity, filter and transform timeline can control the character.
    slide.classList.remove('is-entering');
    lock(true);let switched=false,completed=false;
    const switchScene=()=>{if(switched)return;switched=true;if(exit)scrollToArchive();else show(target,true);};
    const finish=()=>{if(completed)return;completed=true;serial++;switchScene();clearEffects();lock(false);finishCurrent=null;window.KDA_MOTION_FINISH?.();};
    finishCurrent=finish;
    const files=[asset(p.slug),...(p.slug==='kaisa'?[asset('kaisa','rush'),asset('kaisa','volley')]:[])];
    const loaded=await Promise.all(files.map(preload));if(token!==serial)return;
    if(!loaded.every(Boolean)){window.kdaToast?.('Hiển thị phần giới thiệu nhân vật.');finish();return;}
    
    // Akali uses soft mist instead of the old smoke bomb and split panes.
    fx.classList.add('is-running');
    const gesture=slide.querySelector('.intro-gesture'),poster=slide.querySelector('.intro-poster'),idle=slide.querySelector('.intro-idle');
    const actorReady=await new Promise(resolve=>{
      const timeout=setTimeout(()=>done(false),8000);
      const done=ok=>{clearTimeout(timeout);gesture.onload=null;gesture.onerror=null;resolve(ok)};
      gesture.onload=()=>done(true);gesture.onerror=()=>done(false);gesture.src=asset(p.slug);
    });
    if(token!==serial)return;
    if(!actorReady){finish();return}
    gesture.hidden=false;poster.hidden=true;idle.hidden=true;idle.removeAttribute('src');
    let rushStarted=false,volleyStarted=false,fragmentsReady=false,lastSmoke=-1;
    const textBlocks=[slide.querySelector('.intro-name'),slide.querySelector('.intro-copy')];
    const furniture=[...root.querySelectorAll(':scope > .intro-topline,:scope > .intro-controls,:scope > .intro-bottomline')];
    const actor=slide.querySelector('.intro-portrait'),copy=slide.querySelector('.intro-copy');
    const bounds=root.getBoundingClientRect(),diagonal=Math.hypot(bounds.width,bounds.height),mobile=innerWidth<760;
    const began=performance.now();
    function tick(now){
      if(token!==serial)return;const t=now-began;if(t>=p.cover)switchScene();
      if(p.slug==='ahri'){
        phase=t<820?'ahri-r':'ahri-e';
        const dash=ease(range(t,90,600)),settle=range(t,600,870);
        const shift=(mobile?-42:-110)*dash;
        actor.style.transform=`translate(${shift}px,${-18*Math.sin(dash*Math.PI)}px) scale(${1+.12*dash-.045*settle})`;
        spirit.style.opacity=String(Math.sin(range(t,100,850)*Math.PI)*.8);
        spirit.style.transform=`translateX(${-100*dash}px)`;
        const grow=range(t,1080,2400),fade=1-range(t,2760,3700);
        heart.style.left=mobile?'48%':'61%';heart.style.top=mobile?'37%':'34%';
        heart.style.opacity=String(range(t,1040,1190)*fade);
        heart.style.transform=`translate(-50%,-50%) rotate(${-9+grow*9}deg) scale(${.12+Math.pow(grow,2.7)*diagonal/29})`;
        veil.style.background='#f6bfe6';veil.style.opacity=String(range(t,2080,2380)*fade);
      }else if(p.slug==='akali'){
        phase=t<1200?'akali-mist':t<2400?'akali-veiled':'akali-clear';
        const mist=range(t,250,1500)*(1-range(t,2420,3750));
        smoke.style.opacity='0';fog.style.opacity=String(mist*.62);
        fog.style.transform=`translateX(${-4+8*range(t,0,3800)}%)`;
        actor.style.opacity=String(1-mist*.72);
        actor.style.filter=`blur(${mist*9}px)`;
        blade.style.opacity='0';split.style.opacity='0';
      }else if(p.slug==='kaisa'){
        phase=t<880?'kaisa-e':t<2050?'kaisa-r':t<3500?'kaisa-q':'kaisa-shatter';
        actor.style.opacity=String(1-range(t,180,560));copy.style.opacity=String(1-range(t,450,780));
        veil.style.background='#080b19';veil.style.opacity=t<3500?String(range(t,420,800)):'0';
        energy.style.opacity=String((1-range(t,1800,2100))*range(t,180,300));
        rings.forEach((ring,i)=>{const q=range(t,220+i*100,1200+i*100),size=20+q*diagonal*1.5;ring.style.width=size+'px';ring.style.height=size+'px';ring.style.opacity=String(Math.sin(q*Math.PI)*.8);});
        if(t>=880&&!rushStarted){rushStarted=true;$('intro-rush').src=asset('kaisa','rush');}
        rush.style.opacity=String(range(t,880,990)*(1-range(t,2040,2180)));
        if(t>=2050&&!volleyStarted){volleyStarted=true;$('intro-volley').src=asset('kaisa','volley');}
        volley.style.opacity=String(range(t,2050,2180)*(1-range(t,3440,3500)));
        missiles.style.opacity=String(range(t,2440,2520)*(1-range(t,3830,4290)));
        for(let i=0;i<missilePaths.length;i++){
          const path=missilePaths[i],q=range(t,2460+i*48,3140+i*48),len=path.getTotalLength(),point=path.getPointAtLength(len*q),before=path.getPointAtLength(Math.max(0,len*q-5));
          path.style.strokeDashoffset=String(.14-q);path.style.opacity=String((1-range(t,3340,3610))*.95);
          missileHeads[i].setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${Math.atan2(point.y-before.y,point.x-before.x)*180/Math.PI})`);
          missileHeads[i].style.opacity=q>0&&q<1?'1':'0';
          cracks[i].style.strokeDashoffset=String(1-range(t,3030+i*40,3400+i*16));
        }
        if(t>=3400&&!fragmentsReady){fragmentsReady=true;prepareFragments();}
        fragments.style.opacity=t>=3400?'1':'0';
        [...fragments.children].forEach((pane,i)=>{
          const progress=range(t,3510+i*34,4850+i*20),q=progress*progress*(3-2*progress);
          pane.style.transform=`translate(${Number(pane.dataset.dx)*q*119}%,${Number(pane.dataset.dy)*q*119}%) rotate(${q*(i%2?11:-9)}deg)`;
          pane.style.opacity=String(1-range(t,4600,5070));
        });
      }else{
        phase=t<1450?'evelynn-stealth':'evelynn-e';
        const ghost=range(t,160,890),reveal=range(t,1450,1690);
        actor.style.opacity=String((1-ghost*.82)*(1-reveal)+reveal);
        actor.style.filter=`hue-rotate(${ghost*(1-reveal)*25}deg) saturate(${1-ghost*(1-reveal)*.45}) blur(${ghost*(1-reveal)*1.1}px)`;
        stealth.style.opacity=String(ghost*(1-range(t,1460,1900))*.8);
        lash.style.opacity=String(range(t,1640,1770)*(1-range(t,3000,3800)));
        const draw=ease(range(t,1650,2530));
        lashShadow.style.strokeDashoffset=String(4000*(1-draw));lashEdge.style.strokeDashoffset=String(4000*(1-draw));
        lashShadow.style.strokeWidth=String(35+Math.pow(range(t,2140,2680),3)*2400);lashEdge.style.strokeWidth=String(3+range(t,2140,2680)*13);
        cut.style.opacity=String(1-range(t,3090,3850));cut.style.transform=`translateX(${110-ease(range(t,2310,2700))*110}%) rotate(-28deg)`;
        veil.style.background='#180c20';veil.style.opacity=String(range(t,2580,2690)*(1-range(t,3180,3850)));
      }
      if(t>=p.total)finish();else raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  $('intro-next').addEventListener('click',()=>go(current+1));
  buttons.forEach(button=>{
    button.addEventListener('click',()=>go(Number(button.dataset.introIndex)));button.addEventListener('pointerenter',()=>warm(current));
    button.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();let i=buttons.indexOf(button);i=event.key==='Home'?0:event.key==='End'?3:(i+(event.key==='ArrowRight'?1:3))%4;buttons[i].focus();});
  });
  $('intro-skip-effect').addEventListener('click',()=>finishCurrent?.());
  $('intro-motion').addEventListener('click',()=>{motion=!motion;motionLabel();if(!motion)finishCurrent?.();else warm(current);syncIdle();});
  preference.addEventListener('change',event=>{motion=!event.matches;motionLabel();if(!motion)finishCurrent?.();syncIdle();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&busy)finishCurrent?.();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishCurrent?.();syncIdle();});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;syncIdle();},{threshold:0}).observe(root);
  root.querySelectorAll('[data-intro-model]').forEach(button=>button.addEventListener('click',()=>{finishCurrent?.();document.dispatchEvent(new CustomEvent('kda:select-member',{detail:{champion:button.dataset.introModel}}));}));
  let pointerFrame=0;
  root.addEventListener('pointermove',event=>{if(!motion||busy||event.pointerType==='touch'||innerWidth<1050||pointerFrame)return;pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;const r=root.getBoundingClientRect();root.style.setProperty('--pointer-x',((event.clientX-r.left)/r.width-.5)*12+'px');root.style.setProperty('--pointer-y',((event.clientY-r.top)/r.height-.5)*8+'px');});},{passive:true});
  root.addEventListener('pointerleave',()=>{root.style.setProperty('--pointer-x','0px');root.style.setProperty('--pointer-y','0px');});
  window.KdaIntro={go,skip:()=>finishCurrent?.(),get state(){return{member:profiles[current].slug,busy,motion,phase,idleVisible:!slides[current].querySelector('.intro-idle').hidden};}};
  motionLabel();
  window.KdaIntro.start=(slug)=>{const index=profiles.findIndex(p=>p.slug===slug);if(index<0)return;show(index,false);const poster=slides[index].querySelector('.intro-poster');poster.src=asset(slug,'poster');go(4);};
};
