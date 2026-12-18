'use strict';
// Deck runtime: slides, navigation, citation marks, the source reader, the bibliography and the
// contents panel. It knows nothing about any one project. A project's scripts (project.yaml
// `scripts:`) run after this file and before Deck.start(); they draw their exhibits and plug into
// the hooks on `Deck` below. Project settings arrive in window.ARCHIVE.project.
const $ = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll('section')];
const chapters = window.ARCHIVE.project.chapters || [];
const sources = new Map();
const dialog = $('dialog'), panel = $('#panel');
let current = 0;
const pad = i => String(i).padStart(2,'0');
const repeat = (count, fn) => Array.from({length:count}, (_,i)=>fn(i)).join('');
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const action = (caption,fn,cls='') => {
  const btn = document.createElement('button');
  btn.textContent = caption;
  btn.className = cls;
  btn.onclick = fn;
  return btn;
};

const Deck = {
  // HTML drawn in the middle of every slide header.
  ornament: '',
  // fn(slide): runs once when a slide is first shown (or printed). Lazy work goes here.
  prepare: [],
  // '<source>-<view>[-<detail>]' -> {draw(surface, holder), alt, title, refs(holder), pick(event, img)}
  // customises one data-scan on a slide. Without draw, a sheet pin (display.pins) is placed.
  scans: {},
  // '<source>-<view>' -> fn(surface): drawn over that scan in the source reader.
  reader: {},
  // Extra selectors tried first when placing a claim's citation mark.
  citeAnchors: [],
  // fn() -> {key, label, ids}: extra "where it appears" filters in the bibliography. ids is a
  // Set, or a Promise of one for filters that load later.
  scopes: [],
  // fn(slide, footer) -> true if it filled the footer itself.
  footer: null,
  // Extra keyboard shortcuts: lowercase key -> fn.
  keys: {},
  // fn(): runs after the first slide is shown.
  ready: [],
  start
};

// Share the same pointer and anchor with the map comparison. The dot
// marks the supplied position within the drawn or scanned sheet.
function pin(surface,x,y){
  const marker=document.createElement('span');
  const {text,label}=window.ARCHIVE.project.marker||{};
  marker.className='marker';marker.textContent=text||'';
  marker.style.left=x*100+'%';marker.style.top=y*100+'%';
  if(label)marker.setAttribute('aria-label',label);
  surface.append(marker);
}

function openPanel(title,expanded=false){
  $('#panelTitle').textContent = title;
  panel.replaceChildren();
  dialog.classList.toggle('expanded',expanded);
  if(!dialog.open) dialog.showModal();
  panel.scrollTop=0;
}
$('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{if(!dialog.open)panel.replaceChildren()});
dialog.addEventListener('click',event=>{
  const r=dialog.getBoundingClientRect();
  if(event.target===dialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)) dialog.close();
});


const {files, titles, chain} = window.ARCHIVE;
const numbers=new Map(Object.keys(titles).map((k,i)=>[k,i+1]));
const records=new Set(window.ARCHIVE.records);
function registerSources(entries){
  entries.forEach(s=>sources.set(s.id,s));
}

async function request(url){
  const response=await fetch(url);
  if(!response.ok)throw Error(response.status);
  return response;
}
async function withSources(container,resume){
  const note=document.createElement('p');
  note.setAttribute('role','status');
  note.textContent='Loading sources…';
  container.replaceChildren(note);
  try{
    const response=await request('assets/sources.json');
    registerSources(await response.json());
  }catch{
    note.replaceChildren('Could not load sources. ',action('Try again',resume));
    return;
  }
  if(note.isConnected && note.closest('dialog').open)resume();
}
const reader=$('#reader');
const idOf=token=>token.split('@')[0];
// A token such as "nrhp-baker@19" opens PDF page 19 when the reader holds it.
const locPage=(token,fallback=0)=>{
  const [id,loc]=token.split('@'),n=parseInt(loc);
  const k=loc?(files[id]||[]).findIndex(f=>f.page===n||f.n===n):-1;
  return k>=0?k:fallback;
};
function setImage(img,key,index=0,preview){
  img.alt=titles[key];
  img.onerror=()=>{img.alt='Could not load '+titles[key]+'.'};
  img.src=preview ? 'assets/images/'+preview+'.webp' : 'assets/archive/'+key+'-'+index+'.jpg';
}
function refLink(id,label,open){
  const a=document.createElement('a');
  a.href=id; a.target='_blank';a.rel='noopener';a.textContent=label+' →';open.append(a);
}
function citeText(token){
  const [id,loc]=token.split('@');
  const source=sources.get(id);
  const cite=source.cite.replace(/,? https?:\/\/[^ ]+\./g,'.').replaceAll('..','.');
  return `<b>${numbers.get(id)} · ${escapeHTML(source.group)}${loc?' · p'+(/[-,]/.test(loc)?'p':'')+'. '+loc.replaceAll('-','–'):''}</b><p>${cite}</p>`;
}
function sourceButton(id,fn){
  const b=action('',fn,'refrow');
  b.innerHTML=`<span>${numbers.get(id)}</span><div>${escapeHTML(titles[id])}</div>`;
  return b;
}
// Coordinates relative to each north-up sheet, independent of display size
// (data/sources.yaml display.pins), keyed by '<source>-<view>'.
const sheetPins=window.ARCHIVE.pins||{};
const readerClass=window.ARCHIVE.readerClass||{};
const readerPreview=new Set(window.ARCHIVE.readerPreview||[]);
function read(tokens,first=0,start=0){
  const refs=tokens.trim().split(/\s+/);
  reader.innerHTML=`<div class="bar"><h2 id="readerTitle">Source</h2></div>
    <div class="readbody"><div class="repro"><div class="canvas"></div><div class="pages"></div></div>
    <div class="annotation"><div class="citation"></div><div class="other"></div></div></div>`;
  const close=action('×',()=>reader.close(),'close');
  close.setAttribute('aria-label','Close source');reader.firstChild.append(close);
  if(!reader.open)reader.showModal();
  const view=$('.canvas'), row=$('.pages'), cite=$('.citation'), list=$('.other');
  if(!sources.size)return withSources(view,()=>read(tokens,first,start));
  function select(n,i=0){
    const token=refs[n], id=idOf(token), s=sources.get(id),pages=files[id]||[];
    const hasText=records.has(id);
    reader.classList.toggle('single',!pages.length&&!hasText);
    view.replaceChildren();row.replaceChildren();list.replaceChildren();
    cite.innerHTML=citeText(token);
    if(s.url)refLink(s.url,'Original source',cite);
    if(refs.length>1){
      list.innerHTML='<b>Other sources for this passage</b>';
      refs.forEach((t,j)=>{
        if(n!==j)list.append(sourceButton(idOf(t),()=>select(j,j===0?start:locPage(t))));
      });
    }
    $('.annotation').scrollTop=0;
    if(pages.length && i!==-1){
      const page=pages[i]||pages[0];
      const img=new Image();
      if(readerClass[id])img.className=readerClass[id];
      const status=document.createElement('span');status.textContent='Loading scan…';
      const index=pages.indexOf(page),stem=id+'-'+index,point=sheetPins[stem];
      const overlay=Deck.reader[stem];
      const surface=(point||overlay)?document.createElement('div'):view;
      if(surface!==view){
        surface.className='registered';
        view.append(surface);
      }
      surface.append(status,img);
      img.onload=()=>{
        status.remove();
        if(surface!==view)surface.style.setProperty('--aspect',img.naturalWidth/img.naturalHeight);
        if(point)pin(surface,...point);
        if(overlay)overlay(surface);
      };
      img.addEventListener('error',()=>status.replaceChildren('Could not load the scan. ',action('Try again',()=>select(n,i))));
      // A page can use its slide preview in the reader (display.reader_preview), e.g. a
      // sheet printed sideways shown north-up.
      setImage(img,id,index,readerPreview.has(stem)?stem:undefined);
      if(pages.length>1){
        const prev=action('← Previous',()=>select(n,i-1)),next=action('Next →',()=>select(n,i+1));
        prev.disabled=i===0;next.disabled=i===pages.length-1;
        row.append(prev,(i+1)+' / '+pages.length,next);
      }
      if(page.page)row.append('PDF p. '+page.page);
      if(hasText && start===-1)row.append(action('Transcript',()=>select(n,-1)));
    }else if(hasText){
      if(pages.length)row.append(action('Original clipping',()=>select(n,0)));
      const article=document.createElement('article');
      view.append(article);
      article.textContent='Loading record…';
      request('assets/texts/'+id+'.txt').then(response=>response.text()).then(t=>article.textContent=t)
        .catch(()=>article.replaceChildren('Could not load the record. ',action('Try again',()=>select(n,i))));
    }
    view.scrollTop=view.scrollLeft=0;
  }
  select(first,first===0?start:locPage(refs[first]));
}
reader.onclose=()=>{if(!reader.open)reader.replaceChildren()};
function bibliography(all=false){
  openPanel(all?'Sources':'Sources for this slide');
  if(!sources.size)return withSources(panel,()=>bibliography(all));
  panel.append(action(all?'← This slide':'Search all '+sources.size+' sources',()=>bibliography(!all),'action'));
  const list=document.createElement('div');
  function entry(token,page=0){
    const id=idOf(token),count=files[id]?.length,url=sources.get(id).url;
    if(!count&&!records.has(id)){
      // Nothing to open beyond the citation itself: show it, with a link out.
      const d=document.createElement('div');
      d.className='source';d.innerHTML=citeText(token);
      if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';
        a.innerHTML='<span>Original source →</span>';d.append(a);}
      return d;
    }
    const b=action('',()=>read(token,0,page),'source');
    b.innerHTML=citeText(token)+`<span>${count?count+(count===1?' image':' images'):'Record'} →</span>`;
    return b;
  }
  if(all){
    const input=document.createElement('input');
    input.placeholder='Search by name, year, title or record number';
    input.setAttribute('aria-label','Search bibliography');
    input.type='text';
    const groups=document.createElement('select'), result=document.createElement('small');
    groups.setAttribute('aria-label','Source type');
    groups.add(new Option('All collections',''));
    [...new Set([...sources.values()].map(s=>s.group))].sort().forEach(g=>groups.add(new Option(g,g)));
    const filter=document.createElement('div');filter.className='filter';
    const scope=document.createElement('select');
    scope.setAttribute('aria-label','Where sources appear');
    scope.add(new Option('All sources',''));
    scope.add(new Option('Slides','slides'));
    const uses={slides:new Set()};
    const later=[];
    for(const make of Deck.scopes){
      const {key,label,ids}=make();
      if(ids instanceof Set){uses[key]=ids;scope.add(new Option(label,key))}
      else later.push([key,label,ids]);
    }
    const locations=new Map();
    slides.forEach((slide,n)=>{
      slide.querySelectorAll('[data-ref],[data-story]').forEach(el=>{
        const toks=(el.dataset.ref||el.dataset.story).split(/\s+/),ids=toks.map(idOf);
        ids.forEach((id,i)=>{
          uses.slides.add(id);
          if(!locations.has(id))locations.set(id,new Map());
          if(!locations.get(id).has(n))locations.get(id).set(n,i?locPage(toks[i]):+el.dataset.page||locPage(toks[i]));
        });
      });
    });
    Promise.all(later.map(item=>item[2])).then(sets=>{
      if(!scope.isConnected)return;
      later.forEach(([key,label],i)=>{uses[key]=sets[i];scope.add(new Option(label,key))});
      const used=Object.values(uses);
      uses.extra=new Set([...sources.keys()].filter(id=>!used.some(set=>set.has(id))));
      scope.add(new Option('Other records','extra'));
    }).catch(()=>{});
    filter.append(input,scope,groups);panel.append(filter,result,list);
    input.oninput=scope.onchange=groups.onchange=()=>{
      const term=input.value.trim().toLowerCase();
      const matches=[...sources.values()].filter(s=>(!scope.value||uses[scope.value].has(s.id))&&
        (!groups.value||groups.value===s.group)&&
        (numbers.get(s.id)+' '+s.id+' '+s.group+' '+s.cite+' '+titles[s.id]).toLowerCase().includes(term));
      list.replaceChildren(...matches.map(s=>{
        const spots=locations.get(s.id);
        const item=entry(s.id,spots?.values().next().value||0);
        if(!spots)return item;
        const wrap=document.createElement('div'),links=document.createElement('div');
        links.className='sourceJumps';
        links.append('In the slides');
        for(const n of spots.keys()){
          const b=action(pad(n+1),()=>{dialog.close();show(n)});
          b.title=slides[n].dataset.name;
          b.setAttribute('aria-label','Slide '+(n+1)+' · '+b.title);
          links.append(b);
        }
        wrap.append(item,links);return wrap;
      }));
      result.textContent=matches.length+' of '+sources.size+' sources';
    };
    input.oninput();input.focus();
  }else {
    panel.append(list);
    slides[current].querySelectorAll('[data-ref]').forEach(claim=>{
      const title=document.createElement('p');
      title.className='excerpted';
      title.textContent=claim.dataset.label;
      list.append(title,...claim.dataset.ref.split(/\s+/).map((t,i)=>entry(t,i?locPage(t):+claim.dataset.page||locPage(t))));
    });
  }
}
// A source already marked earlier on the same slide is left out (seen); a claim citing only such
// sources gets no mark. The slide's source list still shows every claim.
function flag(node,refs,page=0,seen=new Set()){
  const ids=refs.split(/\s+/).map(idOf);
  for(const id of ids)if(!numbers.has(id))throw new Error('Missing reference '+id);
  const shown=[...new Set(ids)].filter(id=>!seen.has(id));
  if(!shown.length)return;
  shown.forEach(id=>seen.add(id));
  const group=document.createElement('span');
  group.className='cite';
  group.append('[');
  shown.forEach((id,i)=>{
    if(i)group.append(', ');
    const b=action(numbers.get(id),event=>{
      event.stopPropagation();
      read(refs,ids.indexOf(id),page);
    });
    b.title=titles[id];
    b.setAttribute('aria-label','Source '+numbers.get(id)+' · '+titles[id]);
    group.append(b);
  });
  group.append(']');
  group.onclick=event=>{event.stopPropagation();read(refs,0,page)};
  node.append(group);
}
function attachClaims(root){
  const custom=Deck.citeAnchors.join(', '),marked=new Map();
  root.querySelectorAll('[data-ref]').forEach(node=>{
    if(node.querySelector('.cite'))return;
    const slide=node.closest('section')||root;
    if(!marked.has(slide))marked.set(slide,new Set());
    const anchor=(custom && node.querySelector(custom)) ||
      node.querySelector('figcaption,small:last-child,.directory>b') ||
      node.querySelector('p:last-child, small, b') || node;
    node.dataset.label ||= node.textContent.trim().replace(/\s+/g,' ');
    flag(anchor,node.dataset.ref,+node.dataset.page||locPage(node.dataset.ref.trim().split(/\s+/)[0]),marked.get(slide));
  });
}
function switchViews(root,draw){
  const buttons=[...root.querySelectorAll('.viewSwitch button')];
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    draw(i,btn);
  });
}

// Hidden slides must not start image requests, even when opening a deep link.
function prepareSlide(slide){
  if(slide.dataset.ready)return;
  slide.dataset.ready='true';
  Deck.prepare.forEach(fn=>fn(slide));
  // An aside with a .viewSwitch shows one of its other children at a time.
  slide.querySelectorAll('aside').forEach(aside=>{
    if(aside.querySelector('.viewSwitch')){
      switchViews(aside,i=>aside.querySelectorAll(':scope > :not(.viewSwitch)').forEach((el,j)=>el.hidden=i!==j));
    }
  });
  // <div data-scan="source" data-page="view" data-detail="name"> shows the slide preview of a
  // source view and opens the reader on click.
  slide.querySelectorAll('[data-scan]').forEach(holder=>{
    const id=holder.dataset.scan,i=+holder.dataset.page||0;
    const detail=holder.dataset.detail;
    const stem=id+'-'+i+(detail?'-'+detail:'');
    const custom=Deck.scans[stem]||{};
    const refs=custom.refs?custom.refs(holder):id;
    const btn=action('',event=>read(refs,custom.pick?custom.pick(event,img):0,i),'scan');
    btn.title=custom.title||'Open source · '+titles[id];
    const img=new Image();
    setImage(img,id,i,stem);
    const surface=document.createElement('span');
    surface.className='sheet';surface.append(img);
    if(holder.hasAttribute('aria-label'))img.alt=holder.getAttribute('aria-label');
    if(custom.alt)img.alt=custom.alt;
    const point=sheetPins[id+'-'+i];
    if(custom.draw)custom.draw(surface,holder);
    else if(point)pin(surface,...point);
    btn.append(surface);holder.append(btn);
  });
}
function preparePrint(){slides.forEach(prepareSlide)}
addEventListener('beforeprint',preparePrint);

let slideText=[];
function contents(){
  openPanel('Contents');
  panel.innerHTML=`<div class="slideIndex">
    <div><input type="search" aria-label="Search slides" placeholder="Find a name, year or topic">
      <div class="chapters"></div></div>
    <div class="results"></div></div>
    <p class="hint"></p>`;
  $('.slideIndex+.hint').textContent=window.ARCHIVE.project.keys_hint||'';
  const field=$('.slideIndex input'), results=$('.slideIndex .results'), buttons=$('.chapters');
  const rows=slides.map((slide,n)=>{
    const {era,name,date}=slide.dataset;
    const button=action('',()=>{dialog.close();show(n)},'jump');
    const when=date.split('/').at(-1).trim();
    button.innerHTML=`<span>${pad(n+1)}</span>${escapeHTML(name)}<span>${escapeHTML(when)}</span>`;
    if(n===current)button.setAttribute('aria-current','page');
    return {button,chapter:Number(era),text:[name,date,slideText[n]].join(' ').toLowerCase()};
  });
  function list(chapter){
    const query=field.value.trim().toLowerCase();
    [...buttons.children].forEach((b,i)=>b.setAttribute('aria-pressed',!query&&i===chapter));
    const found=rows.filter(r=>query?r.text.includes(query):r.chapter===chapter);
    results.replaceChildren(...found.map(r=>r.button));
    if(!found.length)results.textContent='No slides found. Try a different name or year.';
    results.scrollTop=0;
    if(!query)results.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  chapters.forEach(([title,detail],i)=>{
    const btn=action(title,()=>{field.value='';list(i)});
    const summary=document.createElement('span');
    summary.textContent=detail;
    btn.append(summary);
    buttons.append(btn);
  });
  field.oninput=()=>list(Number(slides[current].dataset.era));
  list(Number(slides[current].dataset.era));
}
function fit(){
  const scale=Math.min(innerWidth/1440,$('main').clientHeight/810);
  $('#stage').style.transform='scale('+scale+')';
  $('#stage').style.width=1440*scale+'px';
  $('#stage').style.height=810*scale+'px';
}
function show(n){
  current=Math.min(slides.length-1,Math.max(0,n));
  slides.forEach((s,i)=>s.classList.toggle('active',i===current));
  const slide=slides[current];
  prepareSlide(slide);
  document.body.classList.toggle('night',slide.classList.contains('dark'));
  $('#counter').textContent=pad(current+1)+' / '+slides.length;
  $('#back').disabled=current===0;
  $('#forward').disabled=current===slides.length-1;
  const hash='#'+(current+1);
  if(location.hash!==hash && location.protocol!=='about:') history.replaceState(null,'',hash);
}
function fromHash(){show((parseInt(location.hash.slice(1),10)||1)-1)}
function toggleScreen(){
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(()=>$('#full').hidden=true);
}

// Called by the page after the project's scripts have registered their hooks.
function start(){
  document.querySelectorAll('[data-story]').forEach(button=>button.onclick=()=>read(button.dataset.story,0,records.has(button.dataset.story)?-1:0));
  // Capture the text before adding citation numbers or loading the maps.
  slideText=slides.map(slide=>slide.textContent.replace(/\s+/g,' '));
  attachClaims($('#stage'));
  $('#sources').onclick=()=>bibliography(true);
  $('#contents').onclick=contents;
  $('#home').onclick=()=>show(0);
  const label=window.ARCHIVE.project.label||'';
  slides.forEach((slide,n)=>{
    const title=slide.dataset.title || slide.querySelector('h1,h2').innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,'');
    slide.dataset.name=title;
    slide.setAttribute('aria-label',(n+1)+' of '+slides.length+' · '+title);
    const head=document.createElement('header');
    head.innerHTML='<b>'+escapeHTML(label)+'</b>'+Deck.ornament+'<span>'+slide.dataset.date+'</span>';
    const foot=document.createElement('footer');
    if(!(Deck.footer && Deck.footer(slide,foot)))foot.innerHTML='<span>'+slide.dataset.credit+'</span>';
    slide.prepend(head);slide.append(foot);
  });
  $('#full').hidden=!document.fullscreenEnabled;
  $('#full').onclick=toggleScreen;
  $('#back').onclick=()=>show(current-1);
  $('#forward').onclick=()=>show(current+1);
  addEventListener('keydown',e=>{
    if(dialog.open || reader.open || e.target.matches("input,select") || e.ctrlKey || e.metaKey || e.altKey) return;
    const key=e.key.toLowerCase();
    if(key===' ' && e.target.closest('button')) return;
    const handlers={
      arrowleft:()=>show(current-1),pageup:()=>show(current-1),
      arrowright:()=>show(current+1),pagedown:()=>show(current+1),' ':()=>show(current+1),
      home:()=>show(0),end:()=>show(slides.length-1),
      c:contents,s:()=>bibliography(true),f:()=>{if(document.fullscreenEnabled)toggleScreen()},
      ...Deck.keys
    };
    if(Object.hasOwn(handlers,key)){e.preventDefault();handlers[key]()}
  });
  addEventListener('hashchange',fromHash);
  addEventListener('resize',fit);
  fromHash();fit();
  Deck.ready.forEach(fn=>fn());
}
