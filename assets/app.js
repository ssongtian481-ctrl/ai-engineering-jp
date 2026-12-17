(function(){
var menuBtn=document.getElementById('menuBtn');
if(menuBtn){menuBtn.addEventListener('click',function(){document.body.classList.toggle('nav-open');});}
var scrim=document.querySelector('.scrim');
if(scrim){scrim.addEventListener('click',function(){document.body.classList.remove('nav-open');});}
// code copy
document.querySelectorAll('.code-copy').forEach(function(btn){
  btn.textContent='コピー';
  btn.addEventListener('click',function(){
    var pre=btn.closest('pre');if(!pre)return;
    var code=pre.querySelector('code');
    var text=code?code.innerText:pre.innerText;
    if(navigator.clipboard){navigator.clipboard.writeText(text);}
    btn.textContent='コピー済み';
    setTimeout(function(){btn.textContent='コピー';},1600);
  });
});
// quiz
document.querySelectorAll('.quiz-q').forEach(function(q){
  var correct=parseInt(q.getAttribute('data-correct'),10);
  var opts=q.querySelectorAll('.quiz-opt');
  var exp=q.querySelector('.quiz-exp');
  opts.forEach(function(opt,i){
    opt.addEventListener('click',function(){
      opts.forEach(function(o){o.classList.remove('correct','wrong');});
      if(i===correct){opt.classList.add('correct');}
      else{opt.classList.add('wrong');if(opts[correct])opts[correct].classList.add('correct');}
      if(exp)exp.classList.add('show');
    });
  });
});
// search
var base=document.body.getAttribute('data-base')||'';
function renderResults(box,q){
  if(window.LearnSearch){window.LearnSearch(box,q);return;} // 強化版の検索（assets/learn.js）
  if(!window.SEARCH_INDEX)return;
  q=q.trim().toLowerCase();
  if(!q){box.classList.remove('open');box.innerHTML='';return;}
  var hits=window.SEARCH_INDEX.filter(function(e){
    return e.t.toLowerCase().indexOf(q)>=0||e.en.toLowerCase().indexOf(q)>=0||e.p.toLowerCase().indexOf(q)>=0;
  }).slice(0,12);
  if(!hits.length){box.innerHTML='<a>見つかりませんでした</a>';box.classList.add('open');return;}
  box.innerHTML=hits.map(function(e){
    return '<a href="'+base+e.u+'"><span class="sr-phase">'+e.p+'</span><br>'+e.t+'</a>';
  }).join('');
  box.classList.add('open');
}
var searchBtn=document.getElementById('searchBtn');
var panel=document.getElementById('searchPanel');
var input=document.getElementById('searchInput');
var results=document.getElementById('searchResults');
if(searchBtn&&panel){
  searchBtn.addEventListener('click',function(){
    panel.classList.toggle('open');
    if(panel.classList.contains('open')&&input)input.focus();
  });
  document.addEventListener('click',function(ev){
    if(!panel.contains(ev.target)&&ev.target!==searchBtn&&!searchBtn.contains(ev.target)){panel.classList.remove('open');}
  });
  document.addEventListener('keydown',function(ev){
    if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();panel.classList.add('open');if(input)input.focus();}
    if(ev.key==='Escape'){panel.classList.remove('open');document.body.classList.remove('nav-open');}
  });
}
if(input&&results){input.addEventListener('input',function(){renderResults(results,input.value);});}
var composer=document.getElementById('composerInput');
var composerResults=document.getElementById('composerResults');
if(composer&&composerResults){
  composer.addEventListener('input',function(){renderResults(composerResults,composer.value);});
  composer.addEventListener('keydown',function(ev){
    if(ev.key==='Enter'){
      var first=composerResults.querySelector('a[href]');
      if(first)location.href=first.getAttribute('href');
    }
  });
}
var send=document.getElementById('composerSend');
if(send&&composer){send.addEventListener('click',function(){composer.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));});}
// scroll active nav into view
var active=document.querySelector('.nav-lessons a.active')||document.querySelector('.nav-item.active');
if(active){active.scrollIntoView({block:'center'});}
// 数式（KaTeX）と図（Mermaid）の描画。該当する要素があるページだけライブラリを読み込む（assets/vendor/ に同梱）
function loadScript(src,cb){var s=document.createElement('script');s.src=src;s.async=true;s.onload=cb;document.head.appendChild(s);}
function loadCss(href){if(document.querySelector('link[href="'+href+'"]'))return;var l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l);}
var mathEls=document.querySelectorAll('.math-inline,.math-display');
var stMath=document.querySelectorAll('.st-math[data-tex]'); // つなぎコースの数式（HTML表示を KaTeX で描き直す）
if(mathEls.length||stMath.length){
  loadCss(base+'assets/vendor/katex/katex.min.css');
  loadScript(base+'assets/vendor/katex/katex.min.js',function(){
    if(!window.katex)return;
    mathEls.forEach(function(el){
      if(el.getAttribute('data-tex')!==null)return;
      var tex=el.textContent;
      try{
        window.katex.render(tex,el,{displayMode:el.classList.contains('math-display'),throwOnError:true,strict:'ignore'});
        el.setAttribute('data-tex',tex);el.classList.add('math-rendered');
      }catch(e){/* 描画できない式は元の表記のまま残す */}
    });
    stMath.forEach(function(el){
      if(el.classList.contains('st-math-katex'))return;
      try{window.katex.render(el.getAttribute('data-tex'),el,{displayMode:el.classList.contains('st-math-d'),throwOnError:true,strict:'ignore'});el.classList.add('st-math-katex');}catch(e){}
    });
  });
}
var mmdEls=document.querySelectorAll('.mermaid-source');
if(mmdEls.length){
  var mmdWait=null,mmdSeq=0;
  var useMermaid=function(cb){
    if(window.mermaid&&window.mermaid.render&&mmdWait===true){cb();return;}
    if(mmdWait&&mmdWait!==true){mmdWait.push(cb);return;}
    mmdWait=[cb];
    loadScript(base+'assets/vendor/mermaid/mermaid.min.js',function(){
      if(!window.mermaid)return;
      window.mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'neutral',fontFamily:'-apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",Meiryo,sans-serif',flowchart:/\/phases\//.test(location.pathname)?{htmlLabels:true,wrappingWidth:200}:{htmlLabels:true}});
      var q=mmdWait;mmdWait=true;q.forEach(function(f){f();});
    });
  };
  var renderMmd=function(el){
    if(el.getAttribute('data-mmd'))return;el.setAttribute('data-mmd','1');
    useMermaid(function(){
      var id='mmd-r-'+(++mmdSeq);
      window.mermaid.render(id,el.textContent).then(function(r){
        var fig=document.createElement('div');fig.className='mermaid-rendered';fig.innerHTML=r.svg;
        el.parentNode.insertBefore(fig,el);el.classList.add('mermaid-done');
      }).catch(function(){var g=document.getElementById('d'+id)||document.getElementById(id);if(g&&g.parentNode)g.parentNode.removeChild(g);});
    });
  };
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);renderMmd(e.target);}});},{rootMargin:'400px 0px'}):null;
  var nearFigure=function(det){
    var sib=det.nextElementSibling,k=0;
    while(sib&&k<3){
      if(sib.classList.contains('lesson-figure')||(sib.querySelector&&sib.querySelector('.lesson-figure')))return true;
      if(/^(H2|H3|DETAILS)$/.test(sib.tagName))break;
      sib=sib.nextElementSibling;k++;
    }
    var prev=det.previousElementSibling;
    return !!(prev&&prev.classList.contains('lesson-figure'));
  };
  mmdEls.forEach(function(el){
    el.classList.remove('mermaid'); // 自動描画は使わず、見える位置に来たときに描く
    var det=el.closest('details');var sum=det&&det.querySelector('summary');
    if(det&&!nearFigure(det)){
      det.open=true;det.classList.add('mermaid-figure');if(sum)sum.textContent='図';
      if(io)io.observe(el);else renderMmd(el);
    }else if(det){
      det.classList.add('mermaid-extra');if(sum)sum.textContent='同じ内容をフローチャートでも見る';
      det.addEventListener('toggle',function(){if(det.open)renderMmd(el);});
    }else{if(io)io.observe(el);else renderMmd(el);}
  });
}
// 学習機能（進捗・検索強化・コード実行・用語の関連レッスン・クイズ記録・目的別パス）を読み込む
var lc=document.createElement('link');lc.rel='stylesheet';lc.href=base+'assets/learn.css';document.head.appendChild(lc);
var ls=document.createElement('script');ls.src=base+'assets/learn.js';ls.async=true;document.body.appendChild(ls);
})();
