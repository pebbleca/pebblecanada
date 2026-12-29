(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(q,r){return (r||document).querySelector(q);} function $$(q,r){return [].slice.call((r||document).querySelectorAll(q));}

  /* nav */
  var nav=$('#nav'), logo=$('#navlogo'), slider=$('#slider');
  function navState(){
    if(slider){var light=slider.getBoundingClientRect().bottom<64; nav.classList.toggle('light',light); if(logo) logo.src=logo.src.replace(/logo-(dark|light)/, light?'logo-dark':'logo-light');}
    nav.classList.toggle('scrolled',scrollY>8);
  }
  addEventListener('scroll',navState,{passive:true}); navState();

  /* every arrow button gets the same leave-and-return hover: it needs two arrows inside */
  $$('.arr').forEach(function(el){var g=el.querySelectorAll('svg'); if(g.length===1) el.appendChild(g[0].cloneNode(true));});

  /* reveal on scroll */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  $$('.rv').forEach(function(el,i){el.style.transitionDelay=(i%4)*60+'ms';io.observe(el);});

  /* tilt tiles */
  if(!reduce) $$('.tilt').forEach(function(t){
    t.addEventListener('pointermove',function(e){var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.transform='perspective(900px) rotateY('+(x*5)+'deg) rotateX('+(-y*5)+'deg)';});
    t.addEventListener('pointerleave',function(){t.style.transform='';});
  });

  /* predict demo: shimmer, then the line */
  var nl=$('#nextline');
  function predict(){ if(!nl) return; nl.innerHTML='<small>Your next line</small><p class="shimmer">Listening\u2026</p>';
    setTimeout(function(){nl.innerHTML='<small>Your next line</small><p style="opacity:0;transform:translateY(6px);animation:rise .5s var(--spring) forwards">"Would it help if I walked you through what your first 30 days would look like?"</p>';},1600);}
  if(nl && !slider) predict();

  /* RSVP blob */
  var rs=$('#rsvp');
  if(rs){ var bl=$('.bl',rs), rb=$$('button',rs), cols=['var(--lime)','#fdc270','#ff8a8a'];
    var rsv=function(i){rb.forEach(function(b,j){b.classList.toggle('on',i===j);});bl.style.left=rb[i].offsetLeft+'px';bl.style.width=rb[i].offsetWidth+'px';bl.style.background=cols[i];};
    rb.forEach(function(b,i){b.addEventListener('click',function(){rsv(i);});});
    requestAnimationFrame(function(){rsv(0);}); addEventListener('resize',function(){rsv(rb.findIndex(function(b){return b.classList.contains('on');}));});
  }

  /* search + Help me choose (option A) */
  var form=$('#search');
  if(form){
    var routes=[
      {k:/(friend|buddies|plan|weekend|night|dinner|meet|trip|hang|party|together)/i,href:'connect.html',name:'aKlick',kick:'Connect',why:'Make the plan, invite everyone, see who\u2019s in.'},
      {k:/(interview|sales|call|pitch|present|meeting|negotiat|say|speak|talk)/i,href:'predict.html',name:'inAnticipation',kick:'Predict',why:'Your next line, before the moment passes.'},
      {k:/(bot|fake|troll|spam|thread|comment|misinfo|account|social|youtube|twitter|\bx\b)/i,href:'protect.html',name:'unsocial.ai',kick:'Protect',why:'Score every account and see the networks.'},
      {k:/(buy|shop|canad|made|product|brand|coat|gift|local)/i,href:'direct.html',name:'Made by Canadians',kick:'Discover',why:'Find the Canadian-owned option first.'}
    ];
    var q=$('#q'), ans=$('#answer'), chips=$$('.chip');
    var ARR='<span class="arr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg></span>';
    var ask=function(text){
      if(!text.trim()){q.focus();return;}
      var r=routes.filter(function(x){return x.k.test(text);})[0]||routes[0];
      form.classList.add('busy'); ans.innerHTML='<div class="shimmer">Finding the right product\u2026</div>';
      setTimeout(function(){ form.classList.remove('busy');
        ans.innerHTML='<a class="reply go" href="'+r.href+'"><div><small>'+r.kick+'</small><b>'+r.name+'</b> \u2014 '+r.why+'</div>'+ARR+'</a>';
        var a=$('.reply',ans); requestAnimationFrame(function(){a.classList.add('in');}); },1400);
    };
    form.addEventListener('submit',function(e){e.preventDefault();chips.forEach(function(c){c.classList.remove('on');});ask(q.value);});
    chips.forEach(function(c){c.addEventListener('click',function(e){
      var r=c.getBoundingClientRect(), f=$('.fill',c); f.style.left=(e.clientX-r.left-5)+'px'; f.style.top=(e.clientY-r.top-5)+'px';
      chips.forEach(function(o){if(o!==c)o.classList.remove('on');}); c.classList.add('on'); q.value=c.dataset.q; ask(c.dataset.q);
    });});
  }

  /* slider (option B) */
  if(slider){
    var slides=$$('.slide',slider), bars=$$('.sl-bar',slider), now=$('#slNow'), cur=0, DUR=6500, timer, paused=false;
    slider.style.setProperty('--dur',DUR+'ms');
    var show=function(i){
      cur=(i+slides.length)%slides.length;
      slides.forEach(function(s,j){s.classList.toggle('on',j===cur);});
      bars.forEach(function(b,j){b.classList.remove('on'); if(j===cur){void b.offsetWidth; b.classList.add('on');}});
      now.textContent=('0'+(cur+1)).slice(-2);
      if(typeof paintEdges==='function') paintEdges();
      if(slides[cur].querySelector('#nextline')) predict();
      clearTimeout(timer); if(!paused && !reduce) timer=setTimeout(function(){show(cur+1);},DUR);
    };
    /* phone browser bars: carry the slide colour to the very top and bottom edge */
    var EDGE={'t-connect':['#026b9d','#a4997f'],'t-canada':['#b93a26','#a30850'],'t-protect':['#f08a1f','#8f2d08'],'t-predict':['#362778','#0e0b20']};
    var edgeT=document.createElement('div'), edgeB=document.createElement('div'), tc=document.querySelector('meta[name="theme-color"]');
    edgeT.className='edge edge-t'; edgeB.className='edge edge-b'; edgeT.setAttribute('aria-hidden','true'); edgeB.setAttribute('aria-hidden','true');
    document.body.appendChild(edgeT); document.body.appendChild(edgeB);
    if(!tc){tc=document.createElement('meta'); tc.name='theme-color'; document.head.appendChild(tc);}
    var paintEdges=function(){
      var c=['#ffffff','#ffffff'], k, open=document.body.classList.contains('sheet-open'), top=scrollY<120, atTop=scrollY<8;
      for(k in EDGE){ if(slides[cur].classList.contains(k)) c=EDGE[k]; }
      if(open) c=['#151515','#151515'];
      if(edgeT.getAttribute('data-c')!==c[0]+c[1]){
        /* Safari only samples a bar colour when the element appears, so swap in fresh strips */
        var nt=edgeT.cloneNode(false), nb=edgeB.cloneNode(false);
        nt.style.backgroundColor=c[0]; nb.style.backgroundColor=c[1]; nt.setAttribute('data-c',c[0]+c[1]);
        edgeT.parentNode.replaceChild(nt,edgeT); edgeB.parentNode.replaceChild(nb,edgeB); edgeT=nt; edgeB=nb;
      }
      edgeT.style.display=(open||top)?'':'none'; edgeB.style.display=(open||atTop)?'':'none';
      tc.setAttribute('content',(open||top)?c[0]:'#ffffff');
      var rootC=(open||atTop)?c[0]:'';
      document.body.style.backgroundColor=rootC; document.documentElement.style.backgroundColor=rootC;
    };
    addEventListener('scroll',paintEdges,{passive:true});
    new MutationObserver(paintEdges).observe(document.body,{attributes:true,attributeFilter:['class']});
    paintEdges();
    $('#slPrev').addEventListener('click',function(){show(cur-1);});
    $('#slNext').addEventListener('click',function(){show(cur+1);});
    bars.forEach(function(b,i){b.addEventListener('click',function(){show(i);});});
    addEventListener('keydown',function(e){ if(slider.getBoundingClientRect().bottom<100) return; if(e.key==='ArrowRight')show(cur+1); if(e.key==='ArrowLeft')show(cur-1);});
    var x0=null; slider.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
    slider.addEventListener('touchend',function(e){ if(x0===null)return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>50) show(cur+(dx<0?1:-1)); x0=null;});
    show(0);
  }

  /* numbers that roll */
  var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
    $$('.dg',e.target).forEach(function(d,i){setTimeout(function(){d.firstChild.style.transform='translateY(-'+d.dataset.t+'em)';},i*70);}); rio.unobserve(e.target);}});},{threshold:.4});
  $$('.roll').forEach(function(el){
    var v=el.dataset.v; el.innerHTML='';
    v.split('').forEach(function(ch){
      if(/\d/.test(ch)){var d=document.createElement('span');d.className='dg';var s=document.createElement('span');
        for(var i=0;i<=9;i++){var n=document.createElement('i');n.textContent=i;s.appendChild(n);} d.appendChild(s); d.dataset.t=ch; el.appendChild(d);}
      else{var t=document.createElement('span');t.textContent=ch;el.appendChild(t);}
    });
    rio.observe(el);
  });

  /* notice */
  var nt=$('#notice'), cm=$('#copymail'), ntT;
  if(cm) cm.addEventListener('click',function(){
    try{navigator.clipboard&&navigator.clipboard.writeText('hasan@pebblecanada.ca');}catch(e){}
    nt.classList.remove('in'); void nt.offsetWidth; nt.classList.add('in'); clearTimeout(ntT); ntT=setTimeout(function(){nt.classList.remove('in');},3000);
  });

  /* contact form (Formspree) */
  var cf=$('#contactForm');
  if(cf){ var cb=$('#contactSend'), cs=$('#contactStatus');
    cf.addEventListener('submit',function(e){ e.preventDefault(); if(cb.classList.contains('busy')) return;
      cs.className=''; cs.textContent=''; cb.classList.remove('done'); cb.classList.add('busy');
      fetch(cf.action,{method:'POST',body:new FormData(cf),headers:{'Accept':'application/json'}}).then(function(r){
        cb.classList.remove('busy');
        if(r.ok){ cf.reset(); cb.classList.add('done'); cs.textContent='Message sent. We will respond as soon as possible.'; setTimeout(function(){cb.classList.remove('done');},4000); }
        else { cs.className='bad'; cs.textContent='Unable to send right now. Please try again or email us directly.'; }
      }).catch(function(){ cb.classList.remove('busy'); cs.className='bad'; cs.textContent='Network error. Please try again or email us directly.'; });
    });
  }

  /* mobile sheet */
  var body=document.body, bg=$('#burger'), sc=$('#scrim');
  function setMenu(o){body.classList.toggle('sheet-open',o); if(bg){bg.setAttribute('aria-expanded',o?'true':'false'); bg.setAttribute('aria-label',o?'Close menu':'Open menu');}}
  if(bg) bg.addEventListener('click',function(){setMenu(!body.classList.contains('sheet-open'));});
  addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
  if(sc) sc.addEventListener('click',function(){setMenu(false);});
  $$('#sheet a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
  var here=location.pathname.replace(/index\.html$/,'')||'/';
  $$('#sheet a').forEach(function(a){if(a.getAttribute('href')===here) a.classList.add('cur');});

  /* French via Google Translate: switch in place, fade while the text changes */
  var root=document.documentElement;
  function getLang(){try{if(localStorage.getItem('pc-lang')==='fr')return 'fr';}catch(e){} return 'en';}
  function clearGT(){var h=location.hostname,ex='googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';document.cookie=ex;document.cookie=ex+';domain='+h;document.cookie=ex+';domain=.'+h;document.cookie=ex+';domain=.'+h.replace(/^www\./,'');}
  function mark(l){root.lang=l;root.setAttribute('data-lang',l);$$('[data-lang]').forEach(function(b){b.classList.toggle('on',b.dataset.lang===l);});}
  function isFr(){return /translated-(ltr|rtl)/.test(root.className);}
  function reveal(){root.classList.remove('fr-pending');root.classList.remove('lang-fading');}
  function waitFor(test,done,max){var n=0,iv=setInterval(function(){if(test()||++n>max){clearInterval(iv);done();}},100);}
  function combo(){var c=document.querySelector('select.goog-te-combo');return c&&c.options.length?c:null;}
  function loadGT(cb){
    if(combo()) return cb();
    if(!window.gtInit){
      window.gtInit=function(){new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:'fr',autoDisplay:false},'gt');};
      var sc=document.createElement('script');sc.src='https://translate.google.com/translate_a/element.js?cb=gtInit';sc.onerror=reveal;document.head.appendChild(sc);
    }
    waitFor(combo,cb,60);
  }
  function toFr(){loadGT(function(){var c=combo();if(!c){reveal();return;} if(!isFr()){c.value='fr';c.dispatchEvent(new Event('change'));} waitFor(isFr,function(){setTimeout(reveal,150);},40);});}
  function toEn(){
    var fr=document.querySelector('iframe.skiptranslate'),btn=null;
    try{btn=fr&&fr.contentDocument&&(fr.contentDocument.getElementById(':1.restore')||fr.contentDocument.querySelector('[id$=".restore"]'));}catch(e){}
    clearGT();
    if(btn){btn.click();waitFor(function(){return !isFr();},function(){setTimeout(reveal,150);},30);}
    else{location.reload();}
  }
  function setLang(l){
    try{localStorage.setItem('pc-lang',l);}catch(e){}
    mark(l); root.classList.add('lang-fading');
    setTimeout(function(){ if(l==='fr') toFr(); else toEn(); },220);
  }
  var lang=getLang(); mark(lang);
  $$('[data-lang]').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.lang!==getLang())setLang(b.dataset.lang);});});
  if(lang==='fr'){ toFr(); setTimeout(reveal,3500); } else { reveal(); }
})();
