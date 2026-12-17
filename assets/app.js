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
// 学習機能（進捗・検索強化・コード実行・用語の関連レッスン・クイズ記録・目的別パス）を読み込む
var lc=document.createElement('link');lc.rel='stylesheet';lc.href=base+'assets/learn.css';document.head.appendChild(lc);
var ls=document.createElement('script');ls.src=base+'assets/learn.js';ls.async=true;document.body.appendChild(ls);
})();
