(()=>{
 'use strict';
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const reader=$('#reader'),track=$('#track'),selector=$('#selector'),magazine=$('#magazine'),cursor=$('.gold-cursor'),gallery=$('.gallery'),host=$('#motion-host');
 const vertical=matchMedia('(max-width:760px),(max-height:570px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 host.setAttribute('aria-hidden','true');
 const years=['2018','2020','2026'],names={2018:'POP/STARS',2020:'ALL OUT',2026:'FIRESTARTER'},people={ahri:'Ahri',akali:'Akali',evelynn:'Evelynn',kaisa:'Kai’Sa'};
 const chapters={},scripts=new Map();
 let articlePromise=null,articleReady=false,year=null,frame=0,reveals=[],readMax=[],blocks=[],stories=[],activeBlock=0,lastVertical=vertical.matches,routeToken=0,lazy=null,lastLink=null,motionPromise=null,introToken=0,currentIntro=null,cursorFrame=0,point={x:0,y:0},lastReadPosition=0,readDirection='forward';
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const isReduced=()=>reduced.matches;
 const p=s=>'<p class="reveal">'+escape(s)+'</p>';
 const facts=rows=>rows?.length?`<dl class="reading-facts">${rows.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`:'';
 const imageSizes={"assets/editorial/2018-ahri-scene.webp":[1215,717],"assets/editorial/2018-ahri.webp":[252,680],"assets/editorial/2018-akali-scene.webp":[1215,717],"assets/editorial/2018-akali.webp":[371,675],"assets/editorial/2018-evelynn-scene.webp":[1215,717],"assets/editorial/2018-evelynn.webp":[433,586],"assets/editorial/2018-group.webp":[1800,1054],"assets/editorial/2018-kaisa-scene.webp":[1215,717],"assets/editorial/2018-kaisa.webp":[352,683],"assets/editorial/2018-worlds-stage.png":[920,613],"assets/editorial/2020-ahri-scene.webp":[1215,717],"assets/editorial/2020-ahri.webp":[560,694],"assets/editorial/2020-akali-scene.webp":[1215,717],"assets/editorial/2020-akali.webp":[451,483],"assets/editorial/2020-evelynn-scene.webp":[1215,717],"assets/editorial/2020-evelynn.webp":[333,685],"assets/editorial/2020-group.webp":[1800,999],"assets/editorial/2020-kaisa-scene.webp":[1215,717],"assets/editorial/2020-kaisa.webp":[524,717],"assets/editorial/2020-seraphine.jpg":[1215,717],"assets/editorial/2026-ahri-scene.webp":[1215,718],"assets/editorial/2026-ahri.webp":[766,475],"assets/editorial/2026-akali-scene.webp":[1280,720],"assets/editorial/2026-akali.webp":[528,608],"assets/editorial/2026-evelynn-scene.webp":[1215,718],"assets/editorial/2026-evelynn.webp":[1545,782],"assets/editorial/2026-group.webp":[1800,1013],"assets/editorial/2026-kaisa-scene.webp":[1215,718],"assets/editorial/2026-kaisa.webp":[442,607],"assets/kda/2018/popstars-concept-lineup.jpg":[1920,1042],"assets/kda/2020/the-baddest-akali-poster.webp":[1500,844],"assets/kda/2020/the-baddest-announcement.webp":[1500,844],"assets/kda/2020/the-baddest-four-posters.webp":[1500,808],"assets/kda/2026/ahri-symbol-chrome.webp":[320,400],"assets/kda/2026/akali-symbol-chrome.webp":[320,400],"assets/kda/2026/evelynn-symbol-chrome.webp":[320,400],"assets/kda/2026/firestarter-keyart-preview.webp":[640,337],"assets/kda/2026/kaisa-symbol-chrome.webp":[320,400],"assets/kda/2026/member-symbols-poster-preview.webp":[640,800],"assets/song-type/baddest-transparent.png":[1600,407],"assets/song-type/baddest.jpg":[1280,720],"assets/song-type/drum-transparent.png":[1600,599],"assets/song-type/drum.jpg":[1280,720],"assets/song-type/firestarter-transparent.png":[1600,262],"assets/song-type/firestarter.jpg":[1280,720],"assets/song-type/girls-transparent.png":[1600,568],"assets/song-type/girls.jpg":[1280,720],"assets/song-type/more-transparent.png":[1600,325],"assets/song-type/more.jpg":[1280,720],"assets/song-type/popstars-transparent.png":[1600,218],"assets/song-type/popstars.jpg":[1280,720],"assets/song-type/showyou-transparent.png":[1600,282],"assets/song-type/showyou.jpg":[1280,720],"assets/song-type/villain-transparent.png":[1600,542],"assets/song-type/villain.jpg":[1280,720],"assets/song-type/watchme-transparent.png":[1600,455],"assets/song-type/watchme.jpg":[1280,720]};
 const img=(src,alt,cls='')=>{
  const file=src.startsWith('assets/')?src:'assets/editorial/'+src,dimensions=imageSizes[file];
  return `<img class="${cls}" data-src="${escape(file)}"${dimensions?` width="${dimensions[0]}" height="${dimensions[1]}"`:''} alt="${escape(alt)}" decoding="async">`;
 };
 const emblemSheets={
  2018:{src:'assets/icons/2018-popstars-sheet.png',width:1774,height:887,crops:{ahri:[15,250,415,380],akali:[435,250,390,390],evelynn:[830,310,470,285],kaisa:[1305,290,460,330]}},
  2020:{src:'assets/icons/2020-baddest-reference.jpg',width:640,height:1136,crops:{ahri:[102,1002,77,78],akali:[462,1005,77,79],evelynn:[223,1004,72,77],kaisa:[342,1002,76,82]}},
  2026:{width:320,height:400,crops:{ahri:[21,99,280,217],akali:[77,5,166,395],evelynn:[42,68,238,266],kaisa:[41,54,238,292]}}
 };
 function emblem(era,member){
  const label='Biểu tượng '+people[member]+' · '+names[era]+' '+era,attr=`class="era-emblem emblem-${era}" data-emblem-era="${era}" data-emblem-member="${member}" role="img" aria-label="${escape(label)}"`;
  const sheet=emblemSheets[era],[x,y,w,h]=sheet.crops[member],scale=100/Math.max(w,h),src=era==='2026'?'assets/kda/2026/'+member+'-symbol-chrome.webp':sheet.src;
  return `<span ${attr}><span class="emblem-crop" style="width:${w*scale}%;height:${h*scale}%"><img data-src="${src}" alt="" decoding="async" style="width:${sheet.width/w*100}%;height:${sheet.height/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%"></span></span>`;
 }
 const identityHeading=(era,member,name)=>`<div class="identity-heading reveal">${emblem(era,member)}<h2>${escape(name)}</h2></div>`;
 const headlineArt={"2018-opening":{"width":837,"height":352,"text":"BƯỚC RA KHỎI MÀN HÌNH.","file":"assets/type-approved/2018-opening.webp","bytes":202214},"2018-voices":{"width":858,"height":285,"text":"AI ĐANG CẤT GIỌNG?","file":"assets/type-approved/2018-voices.webp","bytes":167560},"2018-identity":{"width":868,"height":288,"text":"NHÌN DÁNG. NHẬN RA CÁ TÍNH.","file":"assets/type-approved/2018-identity.webp","bytes":176334},"2018-music":{"width":835,"height":298,"text":"TRỞ LẠI ĐIỂM BẮT ĐẦU.","file":"assets/type-approved/2018-music.webp","bytes":163210},"2018-bridge":{"width":911,"height":235,"text":"TỪ MỘT CA KHÚC…","file":"assets/type-approved/2018-bridge.webp","bytes":129092},"2020-comeback":{"width":952,"height":266,"text":"MỘT NHÓM. NHIỀU CON ĐƯỜNG.","file":"assets/type-approved/2020-comeback.webp","bytes":107270},"2020-members":{"width":962,"height":160,"text":"BỐN CÂU CHUYỆN.","file":"assets/type-approved/2020-members.webp","bytes":61558},"2020-guest":{"width":977,"height":139,"text":"MỘT VỊ KHÁCH MỜI.","file":"assets/type-approved/2020-guest.webp","bytes":59108},"2020-ep":{"width":942,"height":268,"text":"NĂM CA KHÚC. NHIỀU GÓC NHÌN.","file":"assets/type-approved/2020-ep.webp","bytes":108694},"2020-bridge":{"width":930,"height":299,"text":"…ĐẾN MỘT DIỆN MẠO MỚI.","file":"assets/type-approved/2020-bridge.webp","bytes":108832},"2026-opening":{"width":1967,"height":750,"text":"THAY DIỆN MẠO. GIỮ DẤU ẤN.","file":"assets/type-approved/2026-opening.webp","bytes":84362},"2026-wardrobe":{"width":1967,"height":585,"text":"ĐƯỜNG CẮT VÀ TƯ THẾ.","file":"assets/type-approved/2026-wardrobe.webp","bytes":68350},"2026-identity":{"width":1959,"height":520,"text":"MỘT LOGO. BỐN BIỂU TƯỢNG.","file":"assets/type-approved/2026-identity.webp","bytes":73302},"2026-music":{"width":1967,"height":601,"text":"ĐỂ ÂM NHẠC LÊN TIẾNG.","file":"assets/type-approved/2026-music.webp","bytes":69544},"2026-bridge":{"width":1959,"height":571,"text":"BA GIAI ĐOẠN. MỘT DẤU ẤN.","file":"assets/type-approved/2026-bridge.webp","bytes":80292},"2020-hero":{"width":1600,"height":317,"text":"ALL OUT","file":"assets/headline-art/2020-v3/2020-hero-v3.webp","bytes":206528},"2026-hero":{"width":1600,"height":340,"text":"FIRESTARTER","file":"assets/headline-art/2026-hero.webp","bytes":251756},"2026-compare":{"width":1959,"height":570,"text":"BA GIAI ĐOẠN.","file":"assets/type-approved/2026-compare.webp","bytes":64360},"2026-end":{"width":1679,"height":610,"text":"THE END","file":"assets/type-approved/2026-end.webp","bytes":36926}};
 const artHeading=(id,label,cls='editorial-heading',tag='h2')=>{
  const art=headlineArt[id];
  return `<${tag} class="${cls} art-heading" aria-label="${escape(label)}"><span class="sr-only">${escape(label)}</span><img class="headline-art" data-title-id="${id}" data-src="${art.file}" width="${art.width}" height="${art.height}" alt="" decoding="async"></${tag}>`;
 };
 const sectionHeading=(lines,era)=>{
  const text=lines.join(' '),id=Object.keys(headlineArt).find(id=>id.startsWith(era+'-')&&headlineArt[id].text===text);
  return id?artHeading(id,text):`<h2 class="editorial-heading">${escape(text)}</h2>`;
 };
 const farewellWave=(member,poster=false)=>'assets/character-intros/2026/'+member+'/wave-'+(member==='akali'?'v3':'v2')+(poster?'-poster':'')+'.webp';
 const readingIdles={"2018-ahri":{"src":"assets/reading-idles/2018/ahri/idle.webp","aspect":"1024/710","height":"144.22535%","x":"0.14648%","y":"-21.97183%","frames":94,"bbox":[35,156,986,866]},"2018-akali":{"src":"assets/reading-idles/2018/akali/idle.webp","aspect":"1024/929","height":"110.22605%","x":"0.00000%","y":"-5.27449%","frames":35,"bbox":[336,49,688,978]},"2018-evelynn":{"src":"assets/reading-idles/2018/evelynn/idle.webp","aspect":"1024/816","height":"125.49020%","x":"-0.04883%","y":"-12.99020%","frames":95,"bbox":[42,106,983,922]},"2018-kaisa":{"src":"assets/reading-idles/2018/kaisa/idle.webp","aspect":"1024/939","height":"109.05218%","x":"0.00000%","y":"-4.15335%","frames":47,"bbox":[289,39,735,978]},"2020-ahri":{"src":"assets/intro-v2/ahri/idle.webp","aspect":"800/498","height":"160.64257%","x":"-0.31250%","y":"-30.12048%","frames":94,"bbox":[71,150,734,648]},"2020-akali":{"src":"assets/intro-v2/akali/idle.webp","aspect":"800/660","height":"121.21212%","x":"-0.12500%","y":"-10.30303%","frames":34,"bbox":[264,68,538,728]},"2020-evelynn":{"src":"assets/intro-v2/evelynn/idle.webp","aspect":"800/550","height":"145.45455%","x":"-0.12500%","y":"-22.72727%","frames":95,"bbox":[73,125,729,675]},"2020-kaisa":{"src":"assets/intro-v2/kaisa/idle.webp","aspect":"800/658","height":"121.58055%","x":"0.06250%","y":"-10.33435%","frames":47,"bbox":[233,68,566,726]},"2026-ahri":{"src":"assets/reading-idles/2026/ahri/idle.webp","aspect":"1024/726","height":"141.04683%","x":"0.00000%","y":"-20.38567%","frames":94,"bbox":[37,148,987,874]},"2026-akali":{"src":"assets/reading-idles/2026/akali/idle.webp","aspect":"1024/943","height":"108.58961%","x":"-0.39062%","y":"-4.24178%","frames":65,"bbox":[204,40,828,983]},"2026-evelynn":{"src":"assets/reading-idles/2026/evelynn/idle.webp","aspect":"1024/880","height":"116.36364%","x":"0.19531%","y":"-7.95455%","frames":47,"bbox":[44,70,976,950]},"2026-kaisa":{"src":"assets/reading-idles/2026/kaisa/idle.webp","aspect":"1024/945","height":"108.35979%","x":"0.09766%","y":"-4.12698%","frames":47,"bbox":[302,39,720,984]}};
 const characterPortrait=(era,member)=>era==='2020'?'assets/intro-v2/'+member+'/poster.png':'assets/character-intros/'+era+'/'+member+'/information.webp';
 const portraitFrame=(era,member,cls)=>`<span class="reading-crop" data-portrait="${era}-${member}">${img(characterPortrait(era,member),people[member]+' · '+(era==='2026'&&member==='evelynn'?'HITMAKER':names[era])+' '+era,cls)}</span>`;
 const songArt={
  "POP/STARS": [
    "popstars",
    1600,
    218
  ],
  "THE BADDEST": [
    "baddest",
    1600,
    407
  ],
  "MORE": [
    "more",
    1600,
    325
  ],
  "VILLAIN": [
    "villain",
    1600,
    542
  ],
  "DRUM GO DUM": [
    "drum",
    1600,
    599
  ],
  "I’LL SHOW YOU": [
    "showyou",
    1600,
    282
  ],
  "FIRESTARTER": [
    "firestarter",
    1600,
    262
  ],
  "WATCH ME": [
    "watchme",
    1600,
    455
  ],
  "GIRLS": [
    "girls",
    1600,
    568
  ]
};
 function songHeading(title){
  const art=songArt[title];if(!art)return `<h3 class="reveal event-wordmark">${escape(title)}</h3>`;
  const [name,w,h]=art;
  return `<h3 class="song-title song-${name} reveal" aria-label="${escape(title)}"><span class="song-art-window" aria-hidden="true" style="aspect-ratio:${w}/${h};--song-ratio:${w/h}"><img class="song-art" width="${w}" height="${h}" data-src="assets/song-type/${name}-transparent.png" alt="" decoding="async"></span></h3>`;
 }
 const heroWordmark=(era,title)=>era==='2018'
  ? `<h1 class="era-wordmark wordmark-2018 art-heading" aria-label="${escape(title)}"><span class="sr-only">${escape(title)}</span><img class="headline-art" data-src="assets/song-type/popstars-transparent.png" width="1600" height="218" alt="" decoding="async"></h1>`
  : artHeading(era+'-hero',title,'era-wordmark wordmark-'+era,'h1');

 // Artwork, emblems and stage framing carry the identity of each era.
 // These plates are decorative: the original titles and reading order remain semantic.
 const featureArt={
  2018:{default:'assets/editorial/2018-group.webp',voices:'assets/kda/2018/popstars-concept-lineup.jpg',identity:'assets/editorial/2018-akali-scene.webp'},
  2020:{default:'assets/editorial/2020-group.webp',members:'assets/kda/2020/the-baddest-four-posters.webp',seraphine:'assets/editorial/2020-seraphine.jpg',ep:'assets/kda/2020/the-baddest-four-posters.webp'},
  2026:{default:'assets/editorial/2026-group.webp',identity:'assets/kda/2026/firestarter-keyart-preview.webp',music:'assets/kda/2026/firestarter-keyart-preview.webp'}
 };
 const crestLine=era=>`<div class="feature-crests" aria-hidden="true">${['ahri','akali','evelynn','kaisa'].map(m=>emblem(era,m)).join('')}</div>`;
 function featurePanel(b,attr,era){
  const source=featureArt[era][b.id]||featureArt[era].default,wordmark=songArt[names[era]]?.[0];
  return `<section ${attr.replace('-block"','-block era-feature"')}><div class="feature-art" aria-hidden="true">${img(source,'','feature-image')}<span class="feature-edge"></span><span class="feature-brand">${wordmark?img('assets/song-type/'+wordmark+'-transparent.png','','feature-logo'):img(headlineArt['2020-hero'].file,'','feature-logo')}</span>${crestLine(era)}</div><div class="feature-copy"><span class="feature-edition" aria-hidden="true">K/DA <span>${era}</span></span>${sectionHeading(b.lines,era)}<p class="deck reveal">${escape(b.deck||b.text)}</p><span class="feature-cut" aria-hidden="true"></span></div></section>`;
 }

 // Compose related material into a single spread; the chapter data remains intact.
 function composeChapter(data,era){
  const out=[],source=data.blocks;
  for(let i=0;i<source.length;i++){
   const b={...source[i]},next=source[i+1],after=source[i+2];
   if(b.type==='title'&&b.musicOverview){b.type='music-overview'}
   else if(b.type==='track'){b.type='music';b.tracks=[{...source[i]}]}
   else if(b.type==='title'&&next?.type==='voices'){b.layout='voices';b.voices=next.items;i++}
   else if(b.type==='title'&&next?.type==='prose'){
    b.layout='spread';b.copy=[next];i++;
    if(after?.type==='figure'){b.visual=after;i++}
    if(era==='2018'&&!b.id)b.visual={src:'assets/editorial/2018-worlds-stage.png',alt:'K/DA biểu diễn cùng các ca sĩ qua AR tại Worlds 2018',caption:'Worlds 2018 · Hình ảnh phát sóng / Riot Games.'};
    if(era==='2026'&&b.id==='identity')b.layout='symbols';
   }else if(b.type==='prose'&&next?.type==='figure'){
    b.layout='spread';b.copy=[{...b}];b.visual=next;i++;
   }else if(b.type==='figure'&&next?.type==='prose'){
    b.layout='spread';b.copy=[next];b.visual={...b};b.heading=next.heading;i++;
   }else if(b.type==='prose'&&era==='2020'&&source[i-1]?.type==='member'){
    const related={ahri:['showyou','Ahri trong I’LL SHOW YOU'],kaisa:['drum','Bailey Sok trong DRUM GO DUM'],evelynn:['villain','VILLAIN · Evelynn']}[source[i-1].member];
    if(related){b.layout='spread';b.copy=[{...b}];b.visual={src:'assets/song-type/'+related[0]+'.jpg',alt:related[1],caption:related[1]+' / Riot Games.',contain:true}}
   }else if(b.type==='title'&&['members','identity'].includes(b.id))b.layout='members';
   out.push(b);
  }
  let visualIndex=0;
  out.forEach(b=>{if(b.layout==='spread'){b.visualFirst=visualIndex++%2===1;b.panorama=!b.lines&&!!b.visual?.contain&&b.visual?.shape==='panorama'}});
  return out;
 }
 function spreadPanel(b,attr,era){
  const flags=b.layout,source=b.visual?.src||b.visual?.image||featureArt[era][b.id]||featureArt[era].default;
  const heading=b.lines?sectionHeading(b.lines,era):`<h2 class="spread-subject reveal">${escape(b.heading)}</h2>`;
  const memberOrder=['ahri','akali','evelynn','kaisa'];
  const body=b.copy?b.copy.map(c=>`<div class="spread-paragraphs">${c.paragraphs.map(p).join('')}${c.note?`<aside class="editor-note">${escape(c.note)}</aside>`:''}</div>`).join(''):`<p class="deck reveal">${escape(b.deck)}</p>`;
  const caption=b.visual?.caption||({2018:'POP/STARS / Riot Games',2020:'ALL OUT / Riot Games',2026:'FIRESTARTER / Riot Games'})[era];
  const visual=flags==='voices'?`<div class="voice-pairs">${b.voices.map((v,i)=>`<article class="voice-pair">${emblem(era,memberOrder[i])}<div><small>${escape(v[0])}</small><h3>${escape(v[1])}</h3><p>${escape(v[2])}</p></div></article>`).join('')}</div>`
   :['symbols','members'].includes(flags)?`<div class="member-index">${memberOrder.map(m=>`<button data-jump="${era}-${m}" aria-label="Xem ${people[m]} ${era}">${emblem(era,m)}<span>${people[m]}</span></button>`).join('')}</div>`
   :`<figure class="spread-visual ${b.visual?.contain?'is-contained':''}">${img(source,b.visual?.alt||names[era]+' · '+era,'spread-image')}<figcaption>${escape(caption)}</figcaption></figure>`;
  const cls=attr.replace('-block"',`-block editorial-spread spread-${flags}${b.visualFirst?' visual-first':''}${b.panorama?' spread-panorama':''}"`);
  return `<section ${cls}><div class="spread-copy"><span class="spread-edition">${era} <span>${escape(names[era])}</span></span>${heading}${body}</div>${visual}</section>`;
 }
 const stageMark=(era,member)=>`<span class="stage-mark" aria-hidden="true">${emblem(era,member)}</span><span class="stage-floor" aria-hidden="true"></span>`;
 function trackScene(b){
  const art=songArt[b.title];
  const source=art?'assets/song-type/'+art[0]+'.jpg':'assets/editorial/2018-worlds-stage.png';
  const alt=art?'Ảnh bìa '+b.title+' · K/DA':'Sân khấu POP/STARS tại Worlds 2018';
  return `<div class="track-scene song-poster">${img(source,alt,'track-scene-image')}</div>`;
 }
 function musicPanel(b,attr,era){
  const opening=b.musicOpening,mode=opening?'opening':b.tracks.length===2?'pair':'single';
  const intro=opening?`<header class="music-introduction"><span class="spread-edition">${era}<span>${escape(names[era])}</span></span>${sectionHeading(b.lines,era)}<p class="deck reveal">${escape(b.deck)}</p></header>`:'';
  const cards=b.tracks.map(t=>`<article class="track-block" aria-label="${escape(t.title)}"><div class="track-content">${trackScene(t)}<div class="song-details">${songHeading(t.title)}<p class="track-credit reveal">${escape(t.credit)}</p>${p(t.description)}${t.detail?p(t.detail):''}${facts(t.facts)}</div></div></article>`).join('');
  return `<section ${attr.replace('music-block','music-block music-spread music-'+mode)}>${intro}${cards}</section>`;
 }
 function dossierPanel(b,attr,era){
  const music=b.type==='music-overview',data=music?b.musicOverview:b;
  return `<section ${attr.replace('-block"','-block dossier-page"')} aria-label="${escape(music?'Danh mục '+names[era]:b.heading)}"><header class="dossier-intro"><span class="spread-edition">${era}<span>${escape(names[era])}</span></span>${music?sectionHeading(b.lines,era):`<h2 class="dossier-heading">${escape(b.heading)}</h2>`}${p(data.intro)}</header><ol class="dossier-list ${music?'release-list':''}">${data.items.map((item,i)=>music?`<li><span class="dossier-number">${String(i+1).padStart(2,'0')}</span><div><h3>${escape(item[0].replace(/^\d+ · /,''))}</h3><p>${escape(item[1])}</p></div></li>`:`<li><span class="dossier-date">${escape(item[0])}</span><div><h3>${escape(item[1])}</h3><p>${escape(item[2])}</p></div></li>`).join('')}</ol></section>`;
 }

 let activeCover=null,coverEntered=0,sceneRoot=null,sceneCanvas=null,touchOrigin=null;
 const tabs=(action)=>`<div class="member-tabs" aria-label="Chọn nhân vật">${Object.entries(people).map(([key,name])=>`<button data-${action}="${key}" aria-pressed="${key==='ahri'}">${name}</button>`).join('')}</div>`;
 window.registerChapter=(key,data)=>{chapters[key]=data};
 function loadScript(src){if(scripts.has(src))return scripts.get(src);const pending=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{scripts.delete(src);script.remove();reject(new Error('Chưa tải được nội dung'))};document.head.append(script)});scripts.set(src,pending);return pending}
 function renderBlock(b,index,key){
  const attr=`class="block ${b.type}-block" data-block="${index}" ${b.id?`id="section-${key}-${b.id}" data-section="${b.id}"`:''}`;
  if(b.type==='dossier'||b.type==='music-overview')return dossierPanel(b,attr,key);
  if(b.type==='music')return musicPanel(b,attr,key);
  if(b.layout)return spreadPanel(b,attr,key);
  if(b.type==='hero')return `<figure ${attr}>${img(b.image,b.alt)}<div class="hero-type">${heroWordmark(key,b.title)}</div><figcaption>${escape(b.caption)}</figcaption></figure>`;
  if(b.type==='title')return featurePanel(b,attr,key);
  if(b.type==='prose')return `<section ${attr}><h3 class="reveal">${escape(b.heading)}</h3>${b.paragraphs.map(p).join('')}${b.note?`<div class="editor-note reveal">${escape(b.note)}</div>`:''}</section>`;
  if(b.type==='figure')return `<figure ${attr.replace('figure-block',`image-block ${b.shape||''} ${b.contain?'contain':''}`)}>${img(b.src||b.image,b.alt)}<figcaption>${escape(b.caption)}</figcaption></figure>`;
  if(b.type==='quote')return `<aside ${attr}><p class="reveal">${escape(b.text)}</p><small class="reveal">${escape(b.credit)}</small></aside>`;
  if(b.type==='voices')return `<section ${attr} aria-label="Giọng hát trong POP/STARS">${b.items.map(v=>`<div class="voice"><small class="reveal">${v[0]}</small><h3 class="reveal">${v[1]}</h3>${p(v[2])}</div>`).join('')}</section>`;
  if(b.type==='member')return `<section ${attr} data-member="${b.member}" data-identity-member="${b.member}" data-identity-era="${key}"><figure class="character-stage">${stageMark(key,b.member)}${portraitFrame(key,b.member,'character-still')}</figure><div class="member-caption">${identityHeading(key,b.member,b.name)}${p(b.summary)}${facts(b.facts)}</div></section>`;
  if(b.type==='profile')return `<section ${attr} data-identity-member="${b.member}" data-identity-era="${key}"><figure class="profile-portrait">${stageMark(key,b.member)}${portraitFrame(key,b.member,'profile-art')}</figure><div class="profile-copy">${identityHeading(key,b.member,people[b.member].toUpperCase())}${b.paragraphs.map(p).join('')}${facts(b.facts)}</div></section>`;
  if(b.type==='quiz')return `<section ${attr}><div class="quiz-visual">${img('2018-ahri.webp','Bóng nhân vật K/DA cần nhận diện','quiz-image')}</div><div class="quiz-copy"><p class="kicker reveal">NHẬN DIỆN / POP/STARS</p><h2 class="reveal">BẠN NHẬN<br>RA AI?</h2>${p('Nhìn đường viền của dáng người, rồi chọn tên thành viên.')}<div class="choice-row">${Object.entries(people).map(([k,n])=>`<button data-guess="${k}">${n}</button>`).join('')}</div><p class="quiz-result" role="status" aria-live="polite">Một dáng hình, một cá tính.</p><button class="text-button" data-next-quiz>Dáng hình tiếp theo</button></div></section>`;
  if(b.type==='comparison')return `<section ${attr}>${artHeading('2026-compare','BA GIAI ĐOẠN.','comparison-heading')}${tabs('compare')}<div class="compare-grid">${years.map(y=>`<figure><div class="compare-figure">${portraitFrame(y,'ahri','compare-portrait')}</div><figcaption>${emblem(y,'ahri')}<span><strong>${y}</strong>${names[y]}</span></figcaption></figure>`).join('')}</div><p class="compare-note" aria-live="polite"></p></section>`;
  if(b.type==='track')return `<section ${attr}><div class="track-content">${trackScene(b,key)}${songHeading(b.title)}<p class="track-credit reveal">${escape(b.credit)}</p>${p(b.description)}</div></section>`;
  if(b.type==='bridge')return featurePanel(b,attr,key);
  return '';
 }
 async function loadArticle(){
  if(articleReady)return;if(articlePromise)return articlePromise;
  articlePromise=(async()=>{
   await Promise.all(years.map(key=>loadScript('chapters/'+key+'.js?v=20261210-reading-pages')));
   let index=0;track.innerHTML=years.map(key=>`<section class="chapter-strip" data-chapter="${key}" aria-label="${key} · ${names[key]}">${composeChapter(chapters[key],key).map(b=>renderBlock(b,index++,key)).join('')}</section>`).join('');
   setupStories();
   blocks=$$('#track .block');setupPages();reveals=$$('#track .reveal');readMax=reveals.map(()=>0);
   reveals.forEach(el=>el.dataset.revealOffset=[...el.closest('.block').querySelectorAll('.reveal')].indexOf(el)*14);
   $('#toc-list').innerHTML=years.map(key=>`<section class="toc-year"><h3>${key} · ${names[key]}</h3>${chapters[key].sections.map(([id,name])=>`<button data-jump="${key}-${id}">${escape(name)}</button>`).join('')}</section>`).join('');
   articleReady=true;updateCompare('ahri',false);
  })().catch(error=>{articlePromise=null;throw error});return articlePromise;
 }
 function setYear(key){if(year===key)return;year=key;document.body.dataset.era=key;document.title='K/DA — '+names[key];$$('.era-switch [data-route]').forEach(b=>b.setAttribute('aria-current',b.dataset.route===key?'page':'false'))}
 function navigate(key){const hash=key?'#giai-doan-'+key:'#chon-giai-doan';if(location.hash!==hash)history.pushState(null,'',hash);syncRoute()}
 async function syncRoute(){
  cancelAnimationFrame(pageTween);pageBusy=false;
  const key=location.hash.match(/^#giai-doan-(2018|2020|2026)$/)?.[1],token=++routeToken;closeToc();finishIntro();stopCoverIdle();updateReadingIdles(true);activeCover=null;
  if(!key){magazine.hidden=true;selector.hidden=false;document.body.classList.remove('reading');delete document.body.dataset.era;year=null;cancelAnimationFrame(frame);frame=0;lastLink?.focus({preventScroll:true});document.title='K/DA — Ba giai đoạn';return}
  selector.hidden=true;magazine.hidden=false;document.body.classList.add('reading');setYear(key);
  if(!articleReady)track.innerHTML='<p class="load-message" role="status">Đang mở câu chuyện K/DA…</p>';
  try{await loadArticle();if(token!==routeToken)return;lastVertical=vertical.matches;jumpTo(key+'-opening');initObservers();syncMotion();reader.focus({preventScroll:true});$('#app-status').textContent='Đã đến '+key+' '+names[key]}
  catch(error){track.innerHTML='<div class="load-message"><p>Chưa tải được bài viết. Hãy mở lại bằng MO_WEBSITE.cmd trong thư mục đầy đủ.</p><button class="text-button" data-home>Về trang chọn</button></div>'}
 }
 let typographyObserver=null,contentObserver=null,imageObserver=null;
 function revealAgain(entry,className){
  if(entry.isIntersecting){
   if(!entry.target.classList.contains(className))entry.target.dataset.entryDirection=readDirection;
   entry.target.classList.add(className);
  }else{
   const r=entry.boundingClientRect,b=reader.getBoundingClientRect();
   if(vertical.matches?r.bottom<=b.top||r.top>=b.bottom:r.right<=b.left||r.left>=b.right)entry.target.classList.remove(className);
  }
 }
 function initObservers(){
  lazy?.disconnect();lazy=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const im=entry.target;if(im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}lazy.unobserve(im)}},{root:reader,rootMargin:vertical.matches?'80% 0px':'0px 80%'});$$('#track img[data-src]').forEach(im=>lazy.observe(im));
  typographyObserver?.disconnect();
  typographyObserver=new IntersectionObserver(entries=>{for(const entry of entries)revealAgain(entry,'is-typeset')},{root:reader,threshold:[0,.16]});
  $$('#track .editorial-heading,#track .era-wordmark,#track .song-title,#track .identity-heading,#track .art-heading,#track .quote-block>p').forEach(el=>{el.classList.add('type-entrance');typographyObserver.observe(el)});
  contentObserver?.disconnect();
  contentObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)revealAgain(entry,'is-reading')
  },{root:reader,threshold:[0,.16]});
  $$('#track .prose-block:not(.editorial-spread),#track .song-details,#track .music-introduction,#track .feature-copy,#track .spread-paragraphs,#track .voice-pair,#track .voice,#track .profile-copy,#track .member-caption').forEach(group=>{
   group.classList.add('reading-content');
   [...group.children].filter(el=>el.matches('p,.editor-note,small,h3:not(.song-title)')).forEach((el,i)=>{
    el.classList.add('content-rise');el.style.setProperty('--read-delay',(group.closest('.character-information')?0:Math.min(i,3)*180)+'ms');
   });
   contentObserver.observe(group);
  });
  imageObserver?.disconnect();imageObserver=new IntersectionObserver(entries=>{for(const entry of entries)revealAgain(entry,'is-framed')},{root:reader,threshold:[0,.16]});
  $$('#track .spread-visual,#track .song-poster').forEach(el=>{el.classList.add('image-entrance');imageObserver.observe(el)});
 }
 function schedule(){if(!frame&&!document.hidden&&!magazine.hidden&&articleReady)frame=requestAnimationFrame(updateReading)}
 function updateReading(){
  frame=0;if(magazine.hidden||document.hidden)return;const v=vertical.matches,box=reader.getBoundingClientRect(),extent=v?box.height:box.width,start=v?box.top:box.left;
  const current=v?reader.scrollTop:reader.scrollLeft,total=v?reader.scrollHeight-reader.clientHeight:reader.scrollWidth-reader.clientWidth,progress=readingProgress();
  if(Math.abs(current-lastReadPosition)>1){readDirection=current<lastReadPosition?'backward':'forward';reader.dataset.readDirection=readDirection}lastReadPosition=current;
  reveals.forEach((el,i)=>{
   const rect=el.getBoundingClientRect(),near=(v?rect.top:rect.left)-start,far=(v?rect.bottom:rect.right)-start,outside=far<-20||near>extent+20;
   const entered=readDirection==='backward'?far-24:extent-24-near;
   let amount=isReduced()?1:Math.max(0,Math.min(1,entered/Math.min(extent*.22,180)));
   amount=outside&&!isReduced()?0:Math.max(readMax[i]||0,amount);readMax[i]=amount;
   el.style.setProperty('--reveal',amount.toFixed(4));el.style.setProperty('--reveal-x',((1-amount)*16).toFixed(2)+'px');
  });
  const progressLine=$('.progress-line');progressLine.style.setProperty('--read-progress',(progress*100).toFixed(3)+'%');progressLine.style.setProperty('--progress-visible',progress>.0005?'1':'0');progressLine.setAttribute('aria-valuenow',(progress*100).toFixed(2));
  const page=blocks[pageIndex],activeYear=page?.closest('.chapter-strip').dataset.chapter||years[0];setYear(activeYear);updateProgressMaterial(progress,activeYear);
  activeBlock=pageIndex;
  const end=$('#section-2026-end')?.getBoundingClientRect();
  document.body.classList.toggle('at-the-end',!!end&&Math.abs((v?end.top:end.left)-start)<extent*.08);
  updateIntros();
 }
 // Three materials with distinct silhouettes: branching electricity, refracting glass and turbulent fire.
 const progressSurface=$('.progress-line'),progressCanvas=document.createElement('canvas');
 const progressInk=progressCanvas.getContext('2d'),fireSurface=document.createElement('canvas'),fireInk=fireSurface.getContext('2d');
 let progressWidth=0,progressValue=0,progressEra='2018',progressFrame=0,progressPaintAt=0,progressEnergy=0,firePixels=null;
 const progressHeight=64,progressY=60;
 progressCanvas.className='progress-material';progressCanvas.setAttribute('aria-hidden','true');
 if(progressInk){progressSurface.append(progressCanvas);progressSurface.classList.add('has-material')}
 function sizeProgress(){
  const width=Math.round(progressSurface.clientWidth),dpr=Math.min(devicePixelRatio||1,2);
  if(width===progressWidth&&progressCanvas.width===Math.round(width*dpr))return;
  progressWidth=width;progressCanvas.width=Math.round(width*dpr);progressCanvas.height=progressHeight*dpr;
  progressInk?.setTransform(dpr,0,0,dpr,0,0);
  fireSurface.width=Math.ceil(Math.min(width/2,720));fireSurface.height=32;
  if(fireSurface.width&&fireInk)firePixels=fireInk.createImageData(fireSurface.width,fireSurface.height);
 }
 function materialHash(x,y=0){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
 function materialNoise(x,y){
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const a=materialHash(ix,iy),b=materialHash(ix+1,iy),c=materialHash(ix,iy+1),d=materialHash(ix+1,iy+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
 }
 function materialStroke(points,color,width,blur=0){
  const c=progressInk;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.shadowColor=color;c.shadowBlur=blur;c.stroke();c.shadowBlur=0;
 }
 function materialGlow(x,y,r,color,alpha=1){
  const c=progressInk,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
 }
 function materialFace(points,color){const c=progressInk;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
 function drawElectric(end,t){
  const c=progressInk,y=progressY;
  c.fillStyle='#70522c';c.fillRect(0,y-1,end,3);
  materialStroke([[0,y],[end,y]],'#dfb963',1,3);
  // Fixed geometry during each discharge; branching leaders and brief restrikes.
  function bolt(a,b,seed,spread,depth=0){
   if(depth===5)return [a,b];
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
   const offset=(materialHash(seed,depth)-.5)*spread;
   const mid=[(a[0]+b[0])/2-dy/len*offset,(a[1]+b[1])/2+dx/len*offset];
   return bolt(a,mid,seed*2+1,spread*.54,depth+1).slice(0,-1).concat(bolt(mid,b,seed*2+2,spread*.54,depth+1));
  }
  function strokeBolt(points,alpha,scale=1){
   c.globalAlpha=alpha*.23;materialStroke(points,'#6a2df7',7*scale,10);
   c.globalAlpha=alpha*.75;materialStroke(points,'#ac79ff',2.6*scale,4);
   c.globalAlpha=alpha;materialStroke(points,'#f9f3ff',.9*scale);
  }
  const count=Math.min(4,Math.ceil(end/260));
  for(let k=0;k<count;k++){
   const cycle=t*(1.08+k*.071)+k*.71,epoch=Math.floor(cycle),age=cycle-epoch,seed=epoch*101+k*997;
   const attack=Math.min(1,age/.025),decay=Math.exp(-age*13);
   const restrike=.65*Math.exp(-Math.pow((age-.17)*42,2));
   const pulse=.18+.82*Math.min(1,attack*decay+restrike);
   if(pulse<.018)continue;
   const right=k===0?end-2:end*(.22+k*.19),span=Math.min(right,145+materialHash(seed,1)*120);
   if(span<12)continue;
   const left=right-span;
   const path=bolt([left,y-3],[right,y-3],seed,44+progressEnergy*12).map(([x,py])=>[x,Math.max(8,Math.min(y-2,py-7))]);
   path[0][1]=y-2;path[path.length-1][1]=y-2;
   strokeBolt(path,pulse);
   for(let j=0;j<3;j++){
    const at=6+j*8,origin=path[at],direction=j===1?-1:1;
    const tip=[Math.max(left,Math.min(right,origin[0]+direction*(18+materialHash(seed,j+3)*42))),Math.max(5,origin[1]-15-materialHash(seed,j+7)*20)];
    const branch=bolt(origin,tip,seed+j*31,16).filter((_,i)=>i%2===0);
    strokeBolt(branch,pulse*(.65-j*.12),.55);
    if(j===0)strokeBolt(bolt(branch[8],[branch[8][0]-13,Math.max(4,branch[8][1]-12)],seed+83,8),pulse*.3,.35);
   }
   materialGlow(right,y-2,15,'#ceb0ff',pulse*.48);
   c.globalAlpha=pulse*.8;materialStroke([[right-4,y-2],[right+3,y-2]],'#fff7dd',1.4,6);
   for(let j=0;j<4;j++){
    const life=Math.min(1,age*3),sx=right-(8+materialHash(seed,j)*35)*life,sy=y-3-(12+materialHash(seed,j+8)*24)*life+16*life*life;
    c.globalAlpha=Math.max(0,1-life)*pulse;c.fillStyle=j%2?'#ffe3a2':'#e3cdff';c.fillRect(sx,sy,1,1.8);
   }
  }
  c.globalAlpha=1;materialGlow(end-2,y-1,7,'#e1c8ff',.22+progressEnergy*.25);
 }
 function drawCrystal(end,t){
  const c=progressInk,y=progressY;
  const silver=c.createLinearGradient(0,y-4,0,y+2);silver.addColorStop(0,'#d6f1ff');silver.addColorStop(.36,'#87b4d5');silver.addColorStop(.6,'#586f98');silver.addColorStop(1,'#e0ecff');
  c.fillStyle=silver;c.fillRect(0,y-4,end,6);
  c.save();c.beginPath();c.rect(0,0,end,64);c.clip();
  const light=(t*.13%1)*(end+240)-120,g=c.createLinearGradient(light-85,0,light+85,0);
  g.addColorStop(0,'#c5f8ff00');g.addColorStop(.4,'#9ef2f790');g.addColorStop(.52,'#ffffff');g.addColorStop(.63,'#d7bbff88');g.addColorStop(1,'#c5f8ff00');c.fillStyle=g;c.fillRect(light-85,y-4,170,6);c.restore();
  // A few differently cut crystals at the reading edge; no repeated triangular ribbon.
  for(let i=0;i<5;i++){
   const seed=materialHash(i+19,8),x=end-5-i*(16+seed*5);if(x<10)continue;
   const w=9+seed*9,h=12+materialHash(i+3,9)*21,tilt=(seed-.45)*13,top=[x+tilt,y-h],left=[x-w*.65,y-1],right=[x+w*.35,y-1],ridge=[x+tilt*.3,y-h*.2];
   const face=c.createLinearGradient(x-w,y,x+w,y-h);face.addColorStop(0,'#63729bbd');face.addColorStop(.42,'#c1e8f8c7');face.addColorStop(.7,'#ecf7ffdc');face.addColorStop(1,'#8ba7d9bd');
   materialFace([left,top,right],face);materialFace([top,ridge,right],`rgba(157,170,230,${.45+.22*Math.sin(t*1.5+i)})`);materialFace([left,top,ridge],'#d7fdff67');
   materialStroke([left,top,right],'#c2eaffb8',.65);materialStroke([top,ridge],'#ffffffa1',.5);
   const glint=Math.pow(Math.max(0,Math.sin(t*1.3+i*1.7)),12);
   if(glint>.02){materialGlow(top[0],top[1],9,'#cbf8ff',glint*.45);c.globalAlpha=glint;materialStroke([[top[0]-5,top[1]],[top[0]+5,top[1]]],'#fff',.65);materialStroke([[top[0],top[1]-7],[top[0],top[1]+7]],'#fff',.5);c.globalAlpha=1}
  }
 }
 function drawFire(end,t){
  const c=progressInk,y=progressY;
  if(!firePixels||!fireInk)return;
  // Advected multi-scale noise produces soft translucent tongues, split tips and changing gaps.
  // Pixel density is bounded independently of device DPR to keep animation light.
  const fw=fireSurface.width,fh=fireSurface.height,data=firePixels.data,sx=progressWidth/fw,sy=64/fh,last=Math.min(fw,Math.ceil(end/sx));
  data.fill(0);
  for(let px=0;px<last;px++){
   const x=px*sx,front=Math.exp(-Math.pow((end-x)/100,2)),edge=Math.min(1,(end-x)/24),height=(22+front*18+progressEnergy*5)*(.28+.72*Math.sqrt(edge));
   for(let py=0;py<fh;py++){
    const rise=y-py*sy;if(rise<0||rise>height+8)continue;
    const wind=(materialNoise(x*.018,t*.5+rise*.055)-.5)*15*(rise/height);
    const nx=(x+wind)*.038,ny=rise*.072-t*1.8;
    const turbulence=materialNoise(nx,ny)*.57+materialNoise(nx*2.03+8,ny*1.9)*.29+materialNoise(nx*4.1,ny*3.8)*.14;
    const d=Math.max(0,Math.min(1,1-rise/height+(turbulence-.5)*1.5));if(d<.06)continue;
    const hot=Math.pow(d,1.6),alpha=Math.min(.96,Math.pow(d,.7)*1.24)*Math.min(1,(end-x)/15),index=(py*fw+px)*4;
    // Burgundy/pink edges, amber body, pale hot core: campaign palette with flame luminance.
    data[index]=Math.min(255,175+hot*140);data[index+1]=Math.min(242,26+hot*255);data[index+2]=Math.min(205,69+hot*140);data[index+3]=alpha*255;
   }
  }
  fireInk.putImageData(firePixels,0,0);c.imageSmoothingEnabled=true;c.drawImage(fireSurface,0,0,progressWidth,64);
  const seam=c.createLinearGradient(0,y-3,0,y+2);seam.addColorStop(0,'#ffe0bd');seam.addColorStop(.45,'#f98283');seam.addColorStop(1,'#84233e');c.fillStyle=seam;c.fillRect(0,y-2,end,4);
  for(let i=0;i<16;i++){
   const cycle=t*(.35+materialHash(i,2)*.3)+i*.618,age=cycle%1,seed=Math.floor(cycle)+i*41,origin=end-4-materialHash(seed,5)*Math.min(end-4,200);
   if(origin<2)continue;
   const x=origin+Math.sin(age*3+seed)*age*14,py=y-age*(24+materialHash(seed,7)*32),alpha=Math.sin(age*Math.PI)*.8;
   c.globalAlpha=alpha;c.fillStyle='#ffd7a9';c.shadowColor='#ff684a';c.shadowBlur=3;c.beginPath();c.ellipse(x,py,.45+materialHash(i,8)*.45,1.1,age*.6,0,Math.PI*2);c.fill();
  }c.globalAlpha=1;c.shadowBlur=0;
 }
 function paintProgress(now){
  progressFrame=0;if(!progressInk||magazine.hidden||document.hidden||document.body.classList.contains('at-the-end'))return;
  if(now-progressPaintAt>=32||isReduced()){
   const elapsed=Math.min(200,now-progressPaintAt);progressPaintAt=now;progressEnergy*=Math.exp(-elapsed/650);
   sizeProgress();progressInk.clearRect(0,0,progressWidth,progressHeight);
   progressInk.fillStyle=progressEra==='2020'?'#64718630':'#c8b9c426';progressInk.fillRect(0,progressY,progressWidth,1);
   const end=progressWidth*progressValue,t=isReduced()?2.4:now/1000;
   progressInk.save();progressInk.beginPath();progressInk.rect(0,0,Math.min(progressWidth,end+5),64);progressInk.clip();
   if(end>.5){if(progressEra==='2018')drawElectric(end,t);else if(progressEra==='2020')drawCrystal(end,t);else drawFire(end,t)}
   progressInk.restore();
  }
  if(!isReduced())progressFrame=requestAnimationFrame(paintProgress);
 }
 function updateProgressMaterial(value,era){
  if(era===progressEra)progressEnergy=Math.min(1,progressEnergy+Math.abs(value-progressValue)*90);else progressEnergy=0;
  progressValue=value;progressEra=era;progressSurface.dataset.readProgress=value.toFixed(6);
  progressCanvas.dataset.effect=({2018:'branching-lightning',2020:'refractive-crystals',2026:'turbulent-fire'})[era];
  if(!progressFrame&&progressInk)progressFrame=requestAnimationFrame(paintProgress);
 }

 // Reading advances only in response to input. Each gesture owns one passage.
 const pageReads=new WeakMap();
 let pageIndex=0,pageBusy=false,pageTween=0,wheelAt=0,wheelDirection=0,wheelGesture={};
 function setupPages(){
  blocks.forEach((block,i)=>{
   block.classList.add('reader-page');block.dataset.pageIndex=i;
   if(block.matches('.character-information:not(.farewell-information),.editorial-spread,.dossier-page,.music-spread,.comparison-block')){
    const era=block.closest('.chapter-strip').dataset.chapter;
    const song=block.querySelector('.song-poster img');
    const artwork=song?.dataset.src||song?.getAttribute('src')||featureArt[era].default;
    block.classList.add('art-backed');block.dataset.backdropEra=era;
    block.style.setProperty('--page-art',`url("${artwork}")`);
   }
   const heading=block.querySelector('h1,h2,h3');
   block.dataset.pageTitle=block.getAttribute('aria-label')||heading?.getAttribute('aria-label')||heading?.textContent.trim()||'K/DA';
   if(block.classList.contains('character-information')&&block.dataset.member)block.dataset.pageTitle=people[block.dataset.member]+' · hồ sơ';
   if(block.classList.contains('character-cover'))block.dataset.pageTitle=block.closest('.character-story').dataset.farewell?'Lời chào kết':people[block.closest('.character-story').dataset.storyMember];
   const steps=block.classList.contains('character-information')?[]:[...block.querySelectorAll('.spread-paragraphs>p,.spread-copy>.deck,.profile-copy>p,.member-caption>p,.song-details>p,.feature-copy>.deck,.dossier-intro>p,.dossier-list>li,.reading-facts>div,.voice-pair,.compare-note')];
   steps.forEach(el=>el.classList.add('page-step'));
   // One scroll beat reveals the whole content group after its heading.
   pageReads.set(block,{steps:steps.length?[steps[0]]:[],targets:steps,cursor:0});paintRead(block);
   block.addEventListener('scroll',()=>{if(i===pageIndex)schedule()},{passive:true});
  });
  reader.classList.add('paged-reader');
 }
 function paintRead(page){
  const state=pageReads.get(page);if(!state)return;
  state.targets.forEach(el=>{
   const value=Math.max(0,Math.min(1,state.cursor));
   el.style.setProperty('--step-reveal',value.toFixed(4));el.dataset.readAmount=value.toFixed(4);
   el.classList.toggle('step-shown',value>=1);el.inert=value===0;
   el.setAttribute('aria-hidden',String(value===0));
  });
  page.dataset.readCursor=state.cursor.toFixed(4);page.dataset.readSteps=state.steps.length;
  page.classList.toggle('page-ready',state.cursor>=state.steps.length);
  schedule();
 }
 function beginPage(index,direction='forward',reset=false){
  warmNearbyCharacters(index);
  pageIndex=Math.max(0,Math.min(blocks.length-1,index));activeBlock=pageIndex;
  readDirection=direction;reader.dataset.readDirection=direction;
  blocks.forEach((b,i)=>{b.inert=i!==pageIndex;b.classList.toggle('page-active',i===pageIndex)});
  const page=blocks[pageIndex],state=pageReads.get(page);
  page.dataset.entryDirection=direction;
  if(reset){page.scrollTop=0;state.cursor=0}
  paintRead(page);page.dataset.visited='true';setYear(page.closest('.chapter-strip').dataset.chapter);
  $('#app-status').textContent=`Trang ${pageIndex+1}/${blocks.length}: ${page.dataset.pageTitle}`;
  schedule();
 }
 function pagePosition(el){const r=el.getBoundingClientRect(),b=reader.getBoundingClientRect();return (vertical.matches?reader.scrollTop:reader.scrollLeft)+(vertical.matches?r.top-b.top:r.left-b.left)}
 function placePage(el){reader.scrollTo({[vertical.matches?'top':'left']:pagePosition(el),behavior:'instant'})}
 function scrollBlock(el){
  if(!el)return;cancelAnimationFrame(pageTween);pageBusy=false;
  const target=el.closest('.reader-page')||el,index=blocks.indexOf(target),previous=pageIndex;
  placePage(target);
  if(index>=0){pageIndex=index;activeBlock=index;if(!currentIntro)beginPage(index,index<previous?'backward':'forward',true)}
  schedule();
 }
 function movePage(index,direction){
  if(index<0||index>=blocks.length||pageBusy||currentIntro)return;
  const target=blocks[index],from=vertical.matches?reader.scrollTop:reader.scrollLeft,to=pagePosition(target),started=performance.now(),duration=isReduced()?0:520;
  pageBusy=true;readDirection=direction;reader.dataset.readDirection=direction;stopCoverIdle();activeCover=null;
  if(direction==='forward')target.scrollTop=0;
  else if(target.dataset.visited)target.scrollTop=target.scrollHeight-target.clientHeight;
  const animate=now=>{
   const t=duration?Math.min(1,(now-started)/duration):1,ease=1-Math.pow(1-t,4);
   reader.scrollTo({[vertical.matches?'top':'left']:from+(to-from)*ease,behavior:'instant'});
   if(t<1)pageTween=requestAnimationFrame(animate);
   else{pageBusy=false;beginPage(index,direction);reader.focus({preventScroll:true})}
  };pageTween=requestAnimationFrame(animate);
 }
 function pageCanScroll(direction){const p=blocks[pageIndex];return p&&(direction>0?p.scrollTop+p.clientHeight<p.scrollHeight-3:p.scrollTop>3)}
 function requestPage(direction){
  if(pageBusy||currentIntro)return;
  const page=blocks[pageIndex],state=pageReads.get(page);if(!page)return;
  if(direction>0&&state.cursor<state.steps.length)return;
  if(direction<0&&page.classList.contains('character-information')){returnToCover(page.closest('.character-story'));return}
  if(direction>0&&page.classList.contains('character-cover')){startIntro(page.closest('.character-story'));return}
  movePage(pageIndex+direction,direction>0?'forward':'backward');
 }
 function readInput(direction,amount,gesture){
  if(gesture.used||pageBusy||currentIntro)return;
  const page=blocks[pageIndex],state=pageReads.get(page);if(!state)return;
  const index=direction>0?Math.floor(state.cursor):Math.ceil(state.cursor)-1,step=state.steps[index],box=page.getBoundingClientRect();
  const r=step?.getBoundingClientRect();
  // Bring the next passage into view before revealing it; never scroll through hidden copy.
  const approach=step&&(direction>0?r.top>box.top+page.clientHeight*.62:r.bottom<box.top+page.clientHeight*.38);
  if(!gesture.kind)gesture.kind=approach&&pageCanScroll(direction)?'approach':step?'reveal':pageCanScroll(direction)?'scroll':'page';
  const distance=Math.min(Math.abs(amount),160);
  if(gesture.kind==='approach'||gesture.kind==='scroll'){
   let delta=distance;
   if(gesture.kind==='approach'&&step){delta=Math.min(delta,Math.max(0,direction>0?r.top-box.top-page.clientHeight*.55:box.top+page.clientHeight*.45-r.bottom))}
   page.scrollTop+=direction*delta;
   const rr=step?.getBoundingClientRect();
   if(!pageCanScroll(direction)||gesture.kind==='approach'&&rr&&(direction>0?rr.top<=box.top+page.clientHeight*.62:rr.bottom>=box.top+page.clientHeight*.38))gesture.used=true;
   schedule();return;
  }
  if(gesture.kind==='reveal'&&step){
   const cost=Math.max(150,Math.min(380,step.offsetHeight*1.35+90));
   const limit=direction>0?index+1:index;
   state.cursor=direction>0?Math.min(limit,state.cursor+distance/cost):Math.max(limit,state.cursor-distance/cost);
   if(Math.abs(state.cursor-limit)<.0001){state.cursor=limit;gesture.used=true}
   paintRead(page);return;
  }
  gesture.total=(gesture.total||0)+distance;
  if(gesture.total>=48){gesture.used=true;requestPage(direction)}
 }
 function readingProgress(){
  const page=blocks[pageIndex],state=pageReads.get(page);if(!page||!state)return 0;
  const range=page.scrollHeight-page.clientHeight,position=range>3?page.scrollTop/range:1;
  const fraction=state.steps.length?state.cursor/state.steps.length*(.8+.2*position):0;
  return Math.max(0,Math.min(1,(pageIndex+fraction)/Math.max(1,blocks.length-1)));
 }
 reader.addEventListener('scroll',schedule,{passive:true});
 reader.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.target.closest('dialog,select,input,textarea'))return;
  e.preventDefault();const now=performance.now(),raw=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX,amount=raw*(e.deltaMode===1?24:e.deltaMode===2?reader.clientHeight:1),direction=Math.sign(amount);
  if(!direction)return;
  if(now-wheelAt>180||direction!==wheelDirection)wheelGesture={};
  wheelAt=now;wheelDirection=direction;
  if(currentIntro||pageBusy){wheelGesture.used=true;return}
  readInput(direction,amount,wheelGesture);
 },{passive:false});
 reader.addEventListener('touchstart',e=>{
  const t=e.touches.length===1?e.touches[0]:null;
  touchOrigin=t?{x:t.clientX,y:t.clientY,gesture:{},direction:0}:null;
 },{passive:true});
 reader.addEventListener('touchmove',e=>{
  if(!touchOrigin||e.touches.length!==1)return;
  e.preventDefault();const t=e.touches[0],dx=touchOrigin.x-t.clientX,dy=touchOrigin.y-t.clientY,delta=vertical.matches?dy:Math.abs(dx)>Math.abs(dy)?dx:dy,direction=Math.sign(delta);
  touchOrigin.x=t.clientX;touchOrigin.y=t.clientY;
  if(!direction)return;
  if(touchOrigin.direction&&direction!==touchOrigin.direction)touchOrigin.gesture={};
  touchOrigin.direction=direction;
  if(currentIntro||pageBusy){touchOrigin.gesture.used=true;return}
  readInput(direction,delta*1.5,touchOrigin.gesture);
 },{passive:false});
 reader.addEventListener('touchend',()=>{touchOrigin=null},{passive:true});
 reader.addEventListener('keydown',e=>{
  if(e.target.closest('button,a,input,textarea,select'))return;
  const forward=['ArrowRight','ArrowDown','PageDown',' '],back=['ArrowLeft','ArrowUp','PageUp'];
  if(e.key==='Home'||e.key==='End'){e.preventDefault();if(!currentIntro)movePage(e.key==='Home'?0:blocks.length-1,e.key==='Home'?'backward':'forward');return}
  if(!forward.includes(e.key)&&!back.includes(e.key))return;
  e.preventDefault();if(currentIntro||pageBusy)return;
  const direction=back.includes(e.key)||e.key===' '&&e.shiftKey?-1:1;
  if(e.repeat)return;
  readInput(direction,e.key.startsWith('Arrow')?90:160,{});
 });
 window.addEventListener('resize',()=>{
  if(!articleReady||magazine.hidden)return;finishIntro();cancelAnimationFrame(pageTween);pageBusy=false;
  const anchor=blocks[pageIndex];lastVertical=vertical.matches;reader.scrollTop=0;reader.scrollLeft=0;placePage(anchor);initObservers();schedule();
 },{passive:true});

 function jumpTo(id){finishIntro();scrollBlock($('#section-'+id))}
 function syncMotion(){document.body.classList.toggle('no-motion',isReduced());if(isReduced()){finishIntro();stopCoverIdle();stories.forEach(openStory)}syncPosters();schedule()}
 reduced.addEventListener('change',syncMotion);
 function closeToc(){const dialog=$('#toc-dialog');if(dialog.open){dialog.close();document.body.append(cursor);$('#toc-open').focus({preventScroll:true})}}
 $('#toc-open').addEventListener('click',()=>{$('#toc-dialog').showModal();$('#toc-dialog').append(cursor)});$('#toc-dialog').addEventListener('cancel',e=>{e.preventDefault();closeToc()});$('#back-selector').addEventListener('click',()=>navigate(null));
 let quizIndex=0;const quizPeople=['ahri','akali','evelynn','kaisa'],quizClues={ahri:'Ahri — đôi tai cáo giữ nét nhận diện ở đường viền phần đầu.',akali:'Akali — chiếc mũ và khối áo khoác phồng gợi chất đường phố.',evelynn:'Evelynn — tư thế ngồi và đường nét sắc tạo nên dáng hình riêng.',kaisa:'Kai’Sa — dáng đứng, tóc búi và trang phục ôm cơ thể.'};
 function guess(key){const answer=quizPeople[quizIndex];if(key===answer){$('.quiz-visual').classList.add('is-revealed');$('.quiz-result').textContent='Đúng rồi. '+quizClues[answer];$('.quiz-image').alt=people[answer]+' POP/STARS'}else $('.quiz-result').textContent='Chưa đúng. Thử nhìn đường viền đầu và phom trang phục.'}
 function nextQuiz(){quizIndex=(quizIndex+1)%4;const im=$('.quiz-image');im.src='assets/editorial/2018-'+quizPeople[quizIndex]+'.webp';delete im.dataset.src;im.alt='Bóng nhân vật K/DA cần nhận diện';$('.quiz-visual').classList.remove('is-revealed');$('.quiz-result').textContent='Một dáng hình, một cá tính.'}
 const comparisonNotes={"ahri":"Ahri mặc đồ đen viền vàng năm 2018, đổi sang bạc xanh và tóc hồng trong ALL OUT, rồi đỏ đen ở FIRESTARTER. Đôi tai cáo và chín chiếc đuôi xuất hiện trong cả ba tạo hình.","akali":"Akali từ mũ lưỡi trai và áo khoác rộng năm 2018 chuyển sang tóc nhiều màu, áo ngắn năm 2020. Đến FIRESTARTER, cô mặc quần rộng và bộ đồ đỏ đen.","evelynn":"Evelynn có tóc tím và kính râm trong POP/STARS, tóc bạc ở ALL OUT, rồi tóc đỏ trong tạo hình Hitmaker. Hai sợi roi được giữ lại qua cả ba mùa.","kaisa":"Kai’Sa đổi từ tím đen sang bạc xanh, rồi đỏ đen. Cặp vũ khí sau vai cũng thay chất liệu: nổi bật nhất là bản pha lê của ALL OUT."};
 function updateCompare(member,load=true){const section=$('.comparison-block');if(!section)return;section.querySelectorAll('[data-compare]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.compare===member)));section.querySelectorAll('.compare-portrait').forEach((im,i)=>{const src=characterPortrait(years[i],member);im.closest('.reading-crop').dataset.portrait=years[i]+'-'+member;if(load){im.src=src;delete im.dataset.src}else im.dataset.src=src;im.alt=people[member]+' · '+years[i]+' '+names[years[i]]});if(load)section.querySelectorAll('.compare-grid figcaption').forEach((caption,i)=>{const old=caption.querySelector('.era-emblem');old.querySelectorAll('img').forEach(im=>lazy?.unobserve(im));old.outerHTML=emblem(years[i],member);caption.querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;delete im.dataset.src})});section.querySelector('.compare-note').textContent=comparisonNotes[member]}
 async function ensureMotion(){if(motionPromise)return motionPromise;motionPromise=(async()=>{await loadScript('motion-template.js');await new Promise((resolve,reject)=>{const link=document.createElement('link');link.rel='stylesheet';link.href='motion.css';link.onload=resolve;link.onerror=()=>{link.remove();reject(new Error('Không tải được chuyển động'))};document.head.append(link)});host.innerHTML=window.KDA_MOTION_TEMPLATE;await loadScript('motion.js?v=20261210-smooth-intro');window.mountKdaMotion()})().catch(e=>{motionPromise=null;throw e});return motionPromise}
 function setupStories(){
  for(const stage of $$('[data-identity-member]')){
   const era=stage.dataset.identityEra,member=stage.dataset.identityMember,story=document.createElement('div'),info=document.createElement('section'),cover=document.createElement('section');
   story.className='character-story story-'+era;story.dataset.storyEra=era;story.dataset.storyMember=member;story.dataset.introState='waiting';
   cover.className='block character-cover';cover.id=stage.id;cover.dataset.section=stage.dataset.section||member;cover.setAttribute('aria-label',people[member]+' · '+era+' · giới thiệu');
   const poster=era==='2020'?'assets/intro-v2/'+member+'/poster.png':'assets/character-intros/'+era+'/'+member+'/poster.webp';
   cover.innerHTML=`<button class="cover-action" data-enter-character aria-label="Mở thông tin ${people[member]} ${era}"><span class="cover-aura" aria-hidden="true"></span><span class="cover-portrait">${img(poster,people[member]+' · '+era,'cover-poster')}<img class="cover-idle" alt="" hidden></span><span class="cover-signature">${emblem(era,member)}<span><strong>${people[member]}</strong></span></span></button>`;
   info.className='block character-information';info.id=stage.id+'-information';info.dataset.member=member;
   stage.id=stage.id+'-profile';stage.classList.remove('block');stage.removeAttribute('data-section');
   stage.before(story);story.append(cover,info);info.append(stage);
   // Extended 2020 copy follows the full-viewport portrait on the same article.
  }
  const ending=$('.chapter-strip[data-chapter="2026"]>.bridge-block:last-child');
  if(ending){
   const finale=document.createElement('div');finale.className='character-story story-2026 farewell-story';finale.dataset.storyEra='2026';finale.dataset.storyMember='evelynn';finale.dataset.farewell='true';finale.dataset.introState='waiting';
   finale.innerHTML=`<section class="block character-cover farewell-cover" id="section-2026-farewell" data-section="farewell" aria-label="Evelynn · màn chào kết"><button class="cover-action" data-enter-character aria-label="Evelynn gọi bốn thành viên chào kết"><span class="cover-aura" aria-hidden="true"></span><span class="cover-portrait">${img('assets/character-intros/2026/evelynn/poster.webp','Evelynn · màn chào kết','cover-poster')}<img class="cover-idle" alt="" hidden></span></button></section><section class="block character-information farewell-information" id="section-2026-farewell-information" aria-label="Bốn thành viên K/DA chào tạm biệt"><div class="farewell-lineup">${['ahri','akali','kaisa','evelynn'].map(m=>`<figure data-farewell-member="${m}"><div class="farewell-performer"><span class="farewell-crop">${img(farewellWave(m,true),people[m]+' · K/DA 2026','farewell-poster')}<img class="farewell-idle" alt="" hidden></span></div></figure>`).join('')}</div></section>`;
   ending.after(finale);
   finale.insertAdjacentHTML('afterend',`<section class="block end-block" id="section-2026-end" aria-label="The End">${artHeading('2026-end','THE END','end-wordmark')}</section>`);
  }
  stories=$$('.character-story');
  sceneRoot=document.createElement('div');sceneRoot.className='character-scene-layer';sceneRoot.hidden=true;sceneRoot.innerHTML='<div class="scene-canvas" aria-hidden="true"></div>';
  magazine.append(sceneRoot);sceneCanvas=sceneRoot.querySelector('.scene-canvas');
 }
 function openStory(story){story.dataset.introState='reading';story.classList.add('is-revealed')}
 function stopCoverIdle(){
  for(const im of $$('.cover-idle[src]')){im.onload=null;im.onerror=null;im.removeAttribute('src');im.hidden=true;im.closest('.character-cover').classList.remove('has-idle')}
  for(const im of $$('.farewell-idle[src]')){im.onload=null;im.removeAttribute('src');im.hidden=true;im.parentElement.classList.remove('has-idle')}
 }
 function setReadingIdle(info,enabled){
  const crop=info.querySelector('.reading-crop'),im=crop?.querySelector('img');if(!im)return;
  const key=crop.dataset.portrait,data=readingIdles[key];if(!data)return;
  if(enabled){
   if(crop.dataset.idle==='true')return;
   crop.dataset.idle='true';
   for(const name of ['aspect','height','x','y'])crop.style.setProperty('--portrait-'+name,data[name]);
   lazy?.unobserve(im);im.src=data.src;delete im.dataset.src;
  }else if(crop.dataset.idle==='true'){
   crop.dataset.idle='false';crop.removeAttribute('style');
   const [era,member]=key.split('-');im.src=characterPortrait(era,member);
  }
 }
 function updateReadingIdles(forceOff=false){
  const box=reader.getBoundingClientRect(),v=vertical.matches;
  for(const info of $$('.character-information:not(.farewell-information)')){
   const r=info.getBoundingClientRect();
   const visible=v?r.bottom>box.top+40&&r.top<box.bottom-40:r.right>box.left+80&&r.left<box.right-80;
   setReadingIdle(info,!forceOff&&visible&&!isReduced()&&!document.hidden&&!magazine.hidden);
  }
 }
 function updateFarewellIdle(){
  const info=$('.farewell-information');if(!info)return;
  const r=info.getBoundingClientRect(),b=reader.getBoundingClientRect(),visible=vertical.matches?Math.abs(r.top-b.top)<b.height*.5:Math.abs(r.left-b.left)<b.width*.5;
  for(const im of info.querySelectorAll('.farewell-idle')){
   if(visible&&!document.hidden&&!isReduced()){
    if(!im.hasAttribute('src')){im.onload=()=>{im.hidden=false;im.parentElement.classList.add('has-idle')};im.src=farewellWave(im.closest('[data-farewell-member]').dataset.farewellMember)}
   }else if(im.hasAttribute('src')){im.onload=null;im.removeAttribute('src');im.hidden=true;im.parentElement.classList.remove('has-idle')}
  }
 }
 function playCoverIdle(story){
  if(isReduced()||document.hidden||currentIntro)return;
  const cover=story.firstElementChild,im=cover.querySelector('.cover-idle');if(im.hasAttribute('src'))return;
  const era=story.dataset.storyEra,member=story.dataset.storyMember;
  im.onload=()=>{if(activeCover===story&&!currentIntro){im.hidden=false;cover.classList.add('has-idle')}};
  im.onerror=()=>{im.hidden=true;cover.classList.remove('has-idle')};
  im.src=era==='2020'?'assets/intro-v2/'+member+'/idle.webp':'assets/character-intros/'+era+'/'+member+'/idle.webp';
 }
 const warmedClips=new Map();
 function warmClip(src){
  if(!src||warmedClips.has(src))return;
  const pending=fetch(src,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(()=>true).catch(()=>{warmedClips.delete(src);return false});
  warmedClips.set(src,pending);
 }
 function warmNearbyCharacters(index){
  if(isReduced())return;
  const nearby=new Set(blocks.slice(Math.max(0,index-2),index+4).map(b=>b.closest('.character-story')).filter(Boolean));
  for(const story of nearby){
   const era=story.dataset.storyEra,member=story.dataset.storyMember;
   const base=era==='2020'?'assets/intro-v2/'+member+'/':'assets/character-intros/'+era+'/'+member+'/';
   warmClip(base+'idle.webp');warmClip(base+(era==='2020'?'gesture.webp':'entrance.webp'));
   warmClip(readingIdles[era+'-'+member]?.src);
   if(era==='2020'){
    ensureMotion().catch(()=>{});
    if(member==='kaisa'){warmClip(base+'rush.webp');warmClip('assets/intro-v3/kaisa/volley.webp')}
   }else{loadScript('assets/character-intros/scenes.js').catch(()=>{});loadScript('assets/character-intros/motion-data.js').catch(()=>{})}
  }
 }
 function finishIntro(){
  if(!currentIntro)return;const intro=currentIntro;currentIntro=null;introToken++;
  intro.timers.forEach(clearTimeout);intro.cancelScene?.();if(intro.actorImage){intro.actorImage.onload=null;intro.actorImage.onerror=null;intro.actorImage.removeAttribute('src')}
  window.KDA_MOTION_COVER=null;window.KDA_MOTION_FINISH=null;window.KdaIntro?.skip();host.hidden=true;host.classList.remove('has-revealed');host.querySelectorAll('img').forEach(im=>im.removeAttribute('src'));document.body.append(host);
  openStory(intro.story);sceneRoot.hidden=true;sceneCanvas.replaceChildren();delete sceneRoot.dataset.direction;reader.classList.remove('scene-locked');intro.story.classList.remove('is-introducing');
  if(intro.direction==='backward'){activeCover=intro.story;coverEntered=performance.now()}
  beginPage(pageIndex,intro.direction||'forward',intro.direction!=='backward');reader.focus({preventScroll:true});schedule();
 }
 function returnFromInformation(){
  if(currentIntro)return false;
  const box=reader.getBoundingClientRect(),v=vertical.matches,extent=v?box.height:box.width;
  const story=stories.find(s=>{const r=s.querySelector('.character-information').getBoundingClientRect();return Math.abs((v?r.top:r.left)-(v?box.top:box.left))<Math.min(38,extent*.06)});
  if(!story)return false;returnToCover(story);return true;
 }
 async function returnToCover(story){
  const cover=story.firstElementChild,info=story.querySelector('.character-information'),era=story.dataset.storyEra,member=story.dataset.storyMember;
  if(isReduced()){scrollBlock(cover);return}
  const intro=currentIntro={story,stage:info,era,member,direction:'backward',timers:[],token:++introToken};
  const colors=getComputedStyle(story);for(const key of ['--paper','--ink','--accent','--rule'])sceneRoot.style.setProperty(key,colors.getPropertyValue(key));
  sceneRoot.dataset.era=era;sceneRoot.dataset.direction='backward';sceneRoot.hidden=false;reader.classList.add('scene-locked');
  const shot=document.createElement('div');shot.className='chapter-strip scene-return';shot.dataset.chapter=era;
  const clone=info.cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  clone.querySelectorAll('.reveal,.type-entrance,.reading-content').forEach(el=>el.classList.add('return-visible'));
  shot.append(clone);sceneCanvas.replaceChildren(shot);
  intro.timers.push(setTimeout(()=>{if(currentIntro===intro){scrollBlock(cover);finishIntro()}},4000));
  const idle=cover.querySelector('.cover-idle');
  idle.src=era==='2020'?'assets/intro-v2/'+member+'/idle.webp':'assets/character-intros/'+era+'/'+member+'/idle.webp';
  await Promise.race([idle.decode().catch(()=>{}),new Promise(resolve=>intro.timers.push(setTimeout(resolve,1300)))]);
  if(currentIntro!==intro)return;
  if(idle.complete&&idle.naturalWidth){idle.hidden=false;cover.classList.add('has-idle')}
  scrollBlock(cover);shot.classList.add('is-returning');
  intro.timers.push(setTimeout(()=>{if(currentIntro===intro)finishIntro()},850));
 }
 async function startIntro(story){
  if(currentIntro)return;const cover=story.firstElementChild,information=story.querySelector('.character-information'),era=story.dataset.storyEra,member=story.dataset.storyMember;
  const waitingPortrait=cover.querySelector('.cover-action').innerHTML,waitingHasIdle=cover.classList.contains('has-idle');
  stopCoverIdle();activeCover=null;
  if(isReduced()){openStory(story);scrollBlock(information);return}
  const token=++introToken,intro=currentIntro={story,stage:cover,era,member,timers:[],token};story.dataset.introState='running';story.classList.add('is-introducing');
  const colors=getComputedStyle(story);for(const key of ['--paper','--ink','--accent','--rule'])sceneRoot.style.setProperty(key,colors.getPropertyValue(key));
  sceneRoot.dataset.era=era;sceneRoot.hidden=false;sceneCanvas.innerHTML='<div class="scene-wait '+(waitingHasIdle?'has-idle':'')+'">'+waitingPortrait+'</div>';sceneCanvas.querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;delete im.dataset.src});
  scrollBlock(information);reader.classList.add('scene-locked');if(story.dataset.farewell)updateFarewellIdle();
  // Decode the reading scene while it is still fully concealed, so neither
  // its portrait nor its emblem can pop in after the screen has opened.
  setReadingIdle(information,true);
  const readingReady=Promise.all([...information.querySelectorAll('img')].filter(im=>!im.classList.contains('farewell-idle')).map(im=>{if(im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}return im.decode().catch(()=>{})}));
  intro.timers.push(setTimeout(()=>{if(currentIntro===intro)finishIntro()},14000));
  if(era!=='2020'){
   try{
    await Promise.all([loadScript('assets/character-intros/scenes.js'),loadScript('assets/character-intros/motion-data.js'),readingReady]);if(currentIntro!==intro)return;
    const im=intro.actorImage=new Image();im.alt='';im.onload=()=>{if(currentIntro!==intro||token!==introToken)return;im.onload=null;intro.cancelScene=window.playCharacterScene({layer:sceneCanvas,era,member,image:im,farewell:!!story.dataset.farewell,onReveal:()=>{if(currentIntro===intro)openStory(story)},onFinish:()=>{if(currentIntro===intro)finishIntro()}})};
    im.onerror=()=>{if(currentIntro===intro)finishIntro()};im.src='assets/character-intros/'+era+'/'+member+'/entrance.webp';
   }catch(error){if(currentIntro===intro)finishIntro()}return;
  }
  try{
   await Promise.all([ensureMotion(),readingReady]);if(currentIntro!==intro||token!==introToken)return;
   sceneCanvas.innerHTML='<div class="scene-backdrop"></div>';sceneCanvas.append(host);
   const w=sceneCanvas.clientWidth,h=sceneCanvas.clientHeight;for(const [key,value] of Object.entries({x:w*.12,y:h*.04,w:w*.76,h:h*.89}))host.style.setProperty('--actor-'+key,value+'px');
   host.hidden=false;
   window.KDA_MOTION_COVER=()=>{if(currentIntro===intro){openStory(story);host.classList.add('has-revealed');sceneCanvas.querySelector('.scene-backdrop').classList.add('is-open')}};
   window.KDA_MOTION_FINISH=()=>{if(currentIntro===intro)finishIntro()};window.KdaIntro.start(member);
  }catch(error){if(currentIntro===intro)finishIntro()}
 }
 function updateIntros(){
  if(magazine.hidden||document.hidden||!articleReady||currentIntro||pageBusy)return;
  const v=vertical.matches,box=reader.getBoundingClientRect(),start=v?box.top:box.left,extent=v?box.height:box.width;
  const next=stories.find(story=>story.firstElementChild===blocks[pageIndex]);
  if(next!==activeCover){stopCoverIdle();activeCover=next||null;if(next)coverEntered=performance.now()}
  if(activeCover)playCoverIdle(activeCover);
  updateFarewellIdle();updateReadingIdles();
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&currentIntro)finishIntro()});
 document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.hasAttribute('data-enter-character')){startIntro(b.closest('.character-story'))}else if(b.matches('.era-link')){e.preventDefault();lastLink=b;navigate(b.closest('.era').dataset.year)}else if(b.dataset.route)navigate(b.dataset.route);else if(b.hasAttribute('data-home'))navigate(null);else if(b.dataset.jump){closeToc();jumpTo(b.dataset.jump);reader.focus({preventScroll:true})}else if(b.dataset.close==='toc-dialog')closeToc();else if(b.dataset.guess)guess(b.dataset.guess);else if(b.hasAttribute('data-next-quiz'))nextQuiz();else if(b.dataset.compare)updateCompare(b.dataset.compare)});
 function scrollToEra(key){const era=$('.era[data-year="'+key+'"]');if(gallery.scrollWidth<=gallery.clientWidth+2)return;gallery.scrollTo({left:era.offsetLeft-gallery.offsetLeft-(gallery.clientWidth-era.clientWidth)/2,behavior:isReduced()?'instant':'smooth'})}
 $$('[data-scroll-era]').forEach(b=>b.addEventListener('click',()=>scrollToEra(b.dataset.scrollEra)));
 const pager=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>.6)$$('[data-scroll-era]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scrollEra===e.target.dataset.year)))},{root:gallery,threshold:[.6,.8]});$$('.era').forEach(el=>pager.observe(el));
 function syncPoster(era){const link=era.querySelector('.era-link'),open=!fine.matches||isReduced()||link.matches(':hover,:focus-visible');era.classList.toggle('is-active',open&&fine.matches);era.querySelector('.poster').classList.toggle('is-open',open)}
 function syncPosters(){$$('.era').forEach(syncPoster)}
 $$('.era').forEach(era=>{const link=era.querySelector('.era-link');['pointerenter','pointerleave','focus','blur'].forEach(type=>link.addEventListener(type,()=>syncPoster(era)))});
 $$('.era-link').forEach((a,i,all)=>a.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:2))%3;all[next].focus({preventScroll:true});scrollToEra(all[next].closest('.era').dataset.year)}}));
 const hideCursor=()=>document.body.classList.remove('cursor-ready');document.addEventListener('pointermove',e=>{if(!fine.matches||e.pointerType==='touch'){hideCursor();return}point={x:e.clientX,y:e.clientY};if(!cursorFrame)cursorFrame=requestAnimationFrame(()=>{cursor.style.transform=`translate3d(${point.x-5}px,${point.y-4}px,0)`;document.body.classList.add('cursor-ready');cursorFrame=0})},{passive:true});document.documentElement.addEventListener('pointerleave',hideCursor);window.addEventListener('blur',hideCursor);document.addEventListener('keydown',e=>{if(e.key==='Tab')hideCursor()});fine.addEventListener('change',()=>{hideCursor();syncPosters()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;hideCursor();finishIntro();stopCoverIdle();updateReadingIdles(true)}else schedule()});
 window.addEventListener('popstate',syncRoute);window.addEventListener('hashchange',syncRoute);
 window.KDAReader={get state(){return{year,vertical:vertical.matches,reduced:isReduced(),activeBlock,revealed:readMax.slice(),motion:window.KdaIntro?.state||null,intro:currentIntro?{era:currentIntro.era,member:currentIntro.member,phase:currentIntro.story.dataset.introState}:null,cover:activeCover?{era:activeCover.dataset.storyEra,member:activeCover.dataset.storyMember}:null,continuous:true,paged:true,page:pageIndex+1,pages:blocks.length}},go:key=>navigate(key)};
 syncMotion();syncRoute();
})();
