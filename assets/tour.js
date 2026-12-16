'use strict';
const $ = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll('section')];
const chapters = [
  ['Intro','The house, its lot and historic maps'],
  ['Land','Cheyenne and Arapaho homeland, the land claim and railroads'],
  ['Broadway','The subdivision, farms and streetcars'],
  ['Building','The six houses, first sales and foreclosure'],
  ['Residents','Tenants, families and landlords from 1891 to 1950'],
  ['Baker','Postwar rentals, South Broadway and historic preservation'],
  ['Today','Renovations, sale prices and the house today']
];
const eras = chapters.map(([name])=>name);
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

// Parcel diagrams follow the deed measurements and the axes in data/neighborhood.yaml.
const brick='#8c2850', ink='#302834', paper='#faf8ef', shade='#d8e1d3';
function graphic(id, width, height, description, shapes) {
  $(id).innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${description}" fill="${ink}" font-family="Arial, Liberation Sans, sans-serif" text-anchor="middle">${shapes}</svg>`;
}
function box(x,y,w,h,fill,stroke=ink) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;
}
function label(x,y,txt,size=16,color=ink,rot=0) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" transform="rotate(${rot} ${x} ${y})">${txt}</text>`;
}
graphic('#strip',600,520,'The highlighted parcel is 30 feet wide and 144 feet deep, starting 35 feet east of Bannock Street.',
  label(302,28,'W E S T  2 N D  A V E N U E')+label(36,300,'B A N N O C K  S T R E E T',16,ink,-90)+
  [0,35,65,95,125,155].map((x,i)=>{
    const w = [35,30,30,30,30,29][i];
    const center=70+2.7*(x+w/2);
    return box(70+2.7*x,103,w*2.7,388.8,i===1?brick:shade)+
      label(center,84,w+'′',18,i===1?brick:ink)+
      label(center,198,[156,152,148,144,138,132][i],23,i===1?paper:ink);
  }).join('')+
  '<path d="M205 241v207m-7-199 7-8 7 8m-14 191 7 8 7-8" stroke="#fff" fill="none"/>'+
  box(191,315,28,56,brick,brick)+label(211,343,'144′',19,paper,-90));
// At a depth of 144 ft, one acre is 302½ ft wide. The last 2½ ft are gold.
graphic('#acre',600,390,'One acre holds ten 30 by 144 foot lots and 360 square feet more.',
  label(300,28,'O N E   A C R E   ·   43,560 square feet',20)+
  '<path d="M27 66V50H571.5V66" stroke="#475546" fill="none"/>'+
  repeat(10,i=>box(27+i*54,76,54,259.2,i?shade:brick)+label(54+i*54,212,i+1,22,i?ink:paper))+
  box(567,76,4.5,259.2,'#cf9c43')+label(300,373,'10 lots × 4,320 square feet',20));
graphic('#survey',550,516,'The patent covers four forty-acre tracts. The northern two later formed Broadway Terrace.',
  label(272,26,'S E C T I O N  1 0')+repeat(16,i=>{
    const x=58+i%4*108,y=48+Math.floor(i/4)*108;
    return box(x,y,108,108,[1,5,9,10].includes(i)?brick:shade)+([1,5,9,10].includes(i)?label(x+(i===5?82:54),y+62,'40',28,paper):'');
  })+label(274,508,'One mile',17));
// Share the same pointer and anchor with the map comparison. The dot
// marks the supplied position within the drawn or scanned sheet.
function pin(surface,x,y){
  const marker=document.createElement('span');
  marker.className='marker';marker.textContent='152';
  marker.style.left=x*100+'%';marker.style.top=y*100+'%';
  marker.setAttribute('aria-label','Site of 152 West Second Avenue');
  surface.append(marker);
}

// The survey detail uses a 494-by-491 pixel section, with 152 at (301.5,303).
pin($('#survey'),(58+432*(301.5-134)/494)/550,(48+432*(303-84)/491)/516);
// Compare just the 184 × 144 ft purchase. The north 44 feet of lot 3
// complete the two 50-foot lots. The new frontages follow the row diagram.
function drawPurchase(houses){
  const buttons=$('#cuts').querySelectorAll('button');
  buttons.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===Number(houses));
    b.onclick=()=>drawPurchase(i===1);
  });
  let plan=label(302,29,'W E S T   S E C O N D   A V E N U E',18)+
    label(24,245,'B A N N O C K',16,ink,-90)+label(579,245,'A L L E Y',15,ink,90);
  if(houses){
    const offsets=[0,35,65,95,125,155,184];
    plan+=offsets.slice(0,6).map((start,i)=>{
      const x=52+start*2.7,w=(offsets[i+1]-start)*2.7;
      return box(x,60,w,388.8,i===1?brick:shade)+
        label(x+w/2,116,[156,152,148,144,138,132][i],22,i===1?paper:ink);
    }).join('')+label(301,481,'Six front doors on West Second · Addresses today',19);
  }else{
    plan+=['Lot 1','Lot 2','North 44 feet of Lot 3'].map((t,i)=>
      box(52,60+i*135,496.8,i===2?118.8:135,i===2?'#e7d6b9':shade)+
      label(297,132+i*135,t,23)).join('')+label(301,481,'Two full lots and part of a third',19);
  }
  graphic('#divisionPlan',600,505,houses?'Six lots facing West Second. No. 152 is the second from Bannock.':'Two lots and part of a third face Bannock.',plan);
}
drawPurchase(false);

// Project the WGS84 Natural Earth centerlines and the house together.
// Only the western treaty boundary and decorative mountains are schematic.
const regionalPoint=([lon,lat])=>[(lon+108.15)*75,(43.04-lat)*97.5];
function territory(){
  const rivers=window.ARCHIVE.rivers;
  const points=line=>line.map(p=>regionalPoint(p).map(v=>v.toFixed(2)).join(' ')).join('L');
  const north='M'+points([...rivers['North Platte'],...rivers.Platte.slice(1)]);
  const south='M'+points(rivers['South Platte']);
  const cherry='M'+points(rivers['Cherry Creek']);
  const ark='M'+points(rivers.Arkansas);
  const mountains='M'+points([rivers.Arkansas[0],rivers['North Platte'][0]]);
  const plains=north+'L'+points([...rivers.Arkansas].reverse())+'Z';
  const ridge=repeat(20,i=>{
    const x=32+(i*47)%37+i*1.55, y=49+i*21, h=10+i*17%19;
    return `<g transform="translate(${x} ${y})"><path d="M-24 11L-6 -5L0 -${h}L9 -4L24 11" fill="#f6f0df" stroke="#6c7865" stroke-width="1.7"/><path d="M0 -${h}L9 -4L24 11L4 4Z" fill="#8f9c83"/><path d="M-13 6L-5 -2M-9 8L-3 2" stroke="#8e9174"/></g>`;
  });
  return `<svg viewBox="0 0 630 516" role="img" aria-label="The future site of 152 is near Cherry Creek and the South Platte, within Cheyenne and Arapaho territory between the North Platte and Arkansas rivers.">
    <defs>
      <pattern id="pencil" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M0 0V6" stroke="#49644a" stroke-width=".7" opacity=".45"/></pattern>
      <path id="northfork" d="${north}"/><path id="arkansas" d="${ark}"/><path id="southfork" d="${south}"/>
    </defs>
    <rect width="630" height="516" fill="#f6f0df"/>
    <defs><path id="plains" d="${plains}"/>
    </defs><use href="#plains" fill="#d1dfc6"/><use href="#plains" fill="url(#pencil)" style="opacity:.4"/>
    <path d="${mountains}" stroke="#647060" fill="none" stroke-width="2" stroke-dasharray="4 4"/>
    ${ridge}
    <g fill="none" stroke="#426d80" stroke-linecap="round">
      <use href="#northfork" stroke-width="4"/><use href="#arkansas" stroke-width="4"/>
      <use href="#southfork" stroke-width="2.7"/>
      <path id="cherryCreek" d="${cherry}" stroke-width="1.9" stroke-linejoin="round"/>
    </g>
    <g font-family="Georgia,serif" fill="#254e64" text-anchor="middle" font-style="italic" font-size="22">
      <text transform="translate(381 98) rotate(24)">North Platte River</text>
      <text transform="translate(435 239) rotate(-21)">South Platte River</text>
      <text x="399" y="457">Arkansas River</text>
    </g>
    <g fill="#314c40" text-anchor="middle">
      <text transform="translate(26 261) rotate(-90)" font-size="16" letter-spacing="3">ROCKY MOUNTAINS</text>
      <text x="435" y="302" font-size="32" font-style="italic">Cheyenne and</text>
      <text x="435" y="337" font-size="32" font-style="italic">Arapaho</text>
      <text x="435" y="372" font-size="16" letter-spacing="5">TERRITORY</text>
      <text x="567" y="46" font-size="20">N</text><path d="M567 56l-10 36 10-7 10 7Z"/>
    </g>
  </svg>`;
}
async function drawTerritory(){
  const target=$('#territory');
  if(!window.ARCHIVE.rivers){
    target.textContent='Loading map…';
    try{
      window.ARCHIVE.rivers=await (await request('assets/rivers.json')).json();
    }catch{
      target.replaceChildren(action('Reload map',drawTerritory,'link'));
      return;
    }
  }
  target.innerHTML=territory();
  const [x,y]=regionalPoint([-104.99054,39.71912]);
  pin(target,x/630,y/516);
}
// Front elevation based on the dimensions and observed features in house3d.html.
function elevation(){
  function sash(x,y,w,h){
    return box(x-5,y-5,w+10,h+10,'#e7dfc9')+box(x,y,w,h,ink)+
      box(x-8,y+h+5,w+16,6,'#fbf8ea')+
      `<path d="M${x} ${y+h*.48}h${w} M${x+w*.5} ${y}v${h*.48}" stroke="#f2ead9" stroke-width="4"/>`;
  }
  return `<svg viewBox="0 0 510 570" role="img" aria-label="Front elevation of the two-story house with two gables, a porch and a balcony" stroke-linejoin="round">
  <defs><pattern id="brickwork" width="26" height="14" patternUnits="userSpaceOnUse"><path fill="#a7ad93" d="M0 0h26v14H0z"/><path d="M0 0h26M0 7h26M0 0v7m13 0v7" fill="none" stroke="#748773" stroke-width=".75"/></pattern>
  <pattern id="scales" width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill="#769086"/><path d="M0 0q0 12 8 12T16 0M0 0H16" stroke="#b6c6b3" fill="none"/></pattern></defs>
  <g transform="translate(510 0) scale(-1 1)" stroke="${ink}" stroke-width="1.4">
  <path fill="#9da58a" d="M22 529h466l-31 13H50Z" stroke="none"/>
  <path fill="url(#brickwork)" d="M80 523V218L255 36l175 182v305Z"/>
  <path fill="url(#scales)" d="M80 218 255 36l175 182Z"/>
  <path fill="#f4efdd" d="M49 223 255 14l206 209-14 11L255 42 63 234Z"/>
  <path fill="none" stroke="#9d315c" stroke-width="6" d="M69 232 255 48l185 185M78 220h355M155 149h193"/>
  <path fill="url(#brickwork)" d="M258 523V215l88-91 88 91v308Z"/>
  <path fill="url(#scales)" d="M247 224l99-105 99 105Z"/>
  <path fill="#faf2df" d="M225 219l121-126 122 126-10 11-112-112-111 112Z"/>
  <path fill="none" stroke="#9d315c" stroke-width="6" d="M239 232l107-106 108 106M254 220h183"/>
  ${sash(119,248,49,87)+sash(192,248,38,87)+sash(320,254,54,69)+sash(298,389,40,87)+sash(356,389,40,87)}
  ${box(128,390,66,107,'#ede3cd')+box(138,405,46,64,ink)+box(138,475,46,16,'#b16d4d')}
  <path stroke="#faf5e8" stroke-width="3" d="M138 416h46m-46 12h46m-46 13h46m-46 14h46m-31-50v64m15-64v64"/>
  ${box(73,497,188,14,'#f0e9d6')+box(70,510,365,18,'#c5bca7')}
  ${repeat(5,i=>box(117-i*5,497+9*i,88+10*i,9,'#dcd4c0'))}
  ${repeat(17,i=>box(79+i*10,301,4,40,'#fcf7e7'))}
  ${box(73,298,180,6,'#faf3dc')+box(71,339,187,9,'#faf3dc')}
  <path d="M55 375 78 347h170l23 28Z" fill="#6b8679"/>
  ${box(53,375,219,9,'#eee6cd')}
  ${[74,219,238].map(x=>box(x,384,11,113,'#faf3dc')+box(x-2,397,15,5,brick)+box(x-2,462,15,5,brick)+box(x-2,479,15,18,'#eee6cd')).join('')}
  ${box(202,410,26,15,ink)}
  <text transform="translate(430 0) scale(-1 1)" x="215" y="421" font-size="11" text-anchor="middle" stroke="none" fill="white">152</text>
  </g></svg>`;
}
// House colors and decorative motifs follow the front listing photographs.
// The landscapes and engraved borders are illustrations, not source images.
const ornament=`<svg viewBox="0 0 128 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
  <path d="M1 32h33L64 2l30 30h33M17 36h19L64 8l28 28h19M47 20l-9-9-21 21m9 0 12-12 5 5M51 29q13 15 26 0M58 22l6-6 6 6-6 6Z"/>
  <circle cx="64" cy="22" r="2" fill="currentColor"/><path d="M39 8v-6m-1 24v6m47-9 6-6 15 15"/>
</svg>`;
function garden(){
  const leaf=repeat(11,i=>{
    const y=-11-i*14;
    return `<path transform="translate(0 ${y}) rotate(${i%2?36:-51})" d="M0 0Q-16-20 0-45Q12-19 0 0" fill="${['#5d7968','#99a983','#415c56'][i%3]}"/>`;
  });
  return `<svg class="garden" viewBox="0 0 630 550" aria-hidden="true">
    <defs>
      <clipPath id="arch"><path d="M30 508V269C30-74 600-74 600 269V508Z"/></clipPath>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8baaaa"/><stop offset=".73" stop-color="#f3dfbc"/></linearGradient>
      <g id="frond"><path d="M0 0v-160" stroke="#8c9c76" fill="none" stroke-width="2"/>${leaf}</g>
      <g id="rosette">${repeat(7,i=>`<ellipse rx="5" ry="9" cy="-7" fill="#b45272" stroke="#7d3050" transform="rotate(${i*360/7})"/>`)}<circle r="5" fill="#fad797"/></g>
      <g id="crown">${repeat(47,i=>`<circle cx="${Math.cos(i*2.4)*16*Math.sqrt(i)}" cy="${Math.sin(i*2.4)*14*Math.sqrt(i)}" r="${25+i%11}" fill="${['#3f6154','#557662','#648270','#4d6851','#798c61'][i%5]}"/>`)}</g>
    </defs>
    <g clip-path="url(#arch)">
    <rect width="630" height="530" fill="url(#sky)"/>
    <circle cx="433" cy="161" r="93" fill="#f9e8b9"/>
    ${repeat(12,i=>`<path d="M${(i*137)%420} ${69+13*i}h${62+i*7}" stroke="#fff5de" stroke-opacity=".58"/>`)}
    <path fill="#98a06e" d="M0 376Q260 395 630 379V540H0Z"/>
    <path fill="#c28467" d="M380 464H472Q474 494 540 514H359Z"/>
    ${repeat(6,i=>`<use href="#crown" x="${i%2?600:0}" y="${214+i*41}"/>`)}
    ${elevation().replace('<svg ','<svg x="91" y="25" width="448" height="494" ')}
    ${repeat(16,i=>`<use href="#frond" transform="translate(${i%2?573:55} 534) rotate(${(i*31)%100-50}) scale(${.74+(i%4)*.16})"/>`)}
    ${repeat(14,i=>`<use href="#rosette" transform="translate(${i%2?600-(i*29)%105:38+(i*41)%118} ${383+(i*43)%126}) scale(${.52+(i%5)*.134})"/>`)}
    </g>
    <g fill="none" stroke="#dec395"><path stroke-width="2" d="M24 514V269C24-83 606-83 606 269V514Z"/>
    <path d="M17 521V269C17-93 613-93 613 269V521Z"/></g></svg>`;
}
function prairie(){
  const stalks=repeat(48,i=>{
    const h=32+(i*83%113),x=786+i*14;
    return `<use href="#rye" transform="translate(${x} 735) rotate(${-9-i%20}) scale(${h/150})"/>`;
  });
  return `<svg viewBox="0 0 1440 810" aria-hidden="true">
    <defs><g id="rye" fill="none" stroke="#d6bf88" stroke-width="2">
      <path d="M0 0Q-13-62 1-142M-4-45Q1-77 23-83"/>
      ${repeat(7,j=>`<path d="M${-5+j*.8} ${-92-j*7} l-9-15m9 15 10-13"/>`)}
    </g></defs>
    <g opacity=".7">
      <path d="M0 686Q270 630 514 688T985 660T1440 637V736H0Z" fill="#697f66"/>
      <path d="M0 715Q310 651 641 705T1160 682T1440 690V736H0Z" fill="#84906b"/>
      ${repeat(8,i=>`<path d="M0 ${692+6*i}Q300 ${625+6*i} 517 ${694+6*i}T999 ${679+6*i}T1440 ${650+6*i}" stroke="#c6b888" opacity=".5" fill="none"/>`)}
      <path d="M0 722Q330 671 624 718T1092 699T1440 701V736H0Z" fill="#465d4e"/>
      ${stalks}
    </g>
  </svg>`;
}
$('.silver').insertAdjacentHTML('afterbegin',`<svg class="foothills" viewBox="0 0 1440 810" aria-hidden="true">
  <path fill="#a5b798" opacity=".13" d="M0 621l104 24 85-39 56 12 92-43 92 59 73-5 57 36 111-89 51 25 114-102 53 32 56-43 82 86 54-13 82 32 103-92 69 15 106-76V736H0Z"/>
  <path fill="#d2dac0" opacity=".09" d="M0 668l80 10 193-47 71 18 71-9 130 34 159-78 37 23 111-53 191 87 48-24 57 16 105-36 64 14 123-75V736H0Z"/>
  <path fill="#34483f" opacity=".6" d="M0 714l364-34 169 16 156-28 206 39 182-36 122 11 241-27v81H0Z"/>
</svg>`);
// Front elevation detail from the stereograph “Tabor Opera House, Denver, Col.”
// Draw only the street-facing entrance and its adjoining window bays.
function taborGrand(){
  const bay=(x,y)=>`<g transform="translate(${x} ${y})">
    <path d="M-23 0H23M-20 5H20V77H-20Z M-24 81H24M-17 9H17V73H-17Z M-17 34H17"/>
    <path d="M-14 12H14V70H-14Z" fill="currentColor" opacity=".22"/>
  </g>`;
  const dormer=x=>`<g transform="translate(${x} 0)">
    <path d="M-47 155V98L0 51L47 98V155M-55 100L0 44L55 100M-40 97H40M-20 88L0 68L20 88Z"/>
    <path d="M-32 155V108H-6V155M6 155V108H32V155M-41 103H41"/>
  </g>`;
  const wing=x=>`<g transform="translate(${x} 0)">
    <path d="M0 52H78M96 52H258M276 52H354M0 155H354M0 163H354M0 179H354M0 279H354M0 377H354M0 475H354M0 485H354"/>
    ${dormer(87)}${dormer(267)}
    ${repeat(6,i=>bay(29+i*59,188)+bay(29+i*59,286)+bay(29+i*59,384))}
    ${repeat(4,i=>`<path transform="translate(${i*88.5} 0)" d="M6 631V494H82V631M6 528H82M44 494V631"/>`)}
  </g>`;
  return `<svg class="opera" viewBox="0 0 1260 646" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round">
    <g opacity=".77">${wing(0)}${wing(354)}${wing(918)}</g>
    <g transform="translate(813 0)">
      <path stroke-width="4" d="M-105 631V130L0 15L105 130V631M-114 128L0 4L114 128"/>
      <path d="M-92 132L0 31L92 132M-92 132V404M92 132V404"/>
      <path d="M-74 184V150Q-74 100 0 61Q74 100 74 150V184M-66 184V151Q-66 108 0 71Q66 108 66 151V184"/>
      <path d="M-48 183V139Q0 68 48 139V183ZM-17 111V183M17 111V183M-79 184H79M-84 192H84"/>
      ${[-47,0,47].map(x=>bay(x,203)+bay(x,301)).join('')}
      <path d="M-104 285H104M-79 292H79M-108 391H108M-115 408H115V417H-115ZM-109 425H109M-102 438H102"/>
      ${repeat(13,i=>`<circle cx="${i*15-90}" cy="400" r="4"/>`)}
      <path d="M-82 631V527A82 82 0 0 1 82 527V631M-73 631V527A73 73 0 0 1 73 527V631"/>
      <path d="M-62 631V527A62 62 0 0 1 62 527V631Z" fill="currentColor" fill-opacity=".24" stroke-width="4"/>
      <path d="M-109 527H-64M64 527H109M-97 534V614M97 534V614M-110 615H-65M65 615H110M-9 442L-6 469H6L9 442Z"/>
    </g>
    <path d="M0 631H1260M0 639H1260"/>
  </svg>`;
}
$('.theatre').parentElement.insertAdjacentHTML('afterbegin',taborGrand());

function stitch(){
  return `<svg viewBox="0 0 1440 810" aria-hidden="true">
    <defs><pattern id="embroidered" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M0 22L22 0l22 22-22 22Z" stroke="#e7c895" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
      <path d="M14 22h16m-8-8v16M17 17l10 10m0-10L17 27" stroke="#ee9db1" stroke-width="2"/></pattern></defs>
    <path d="M20 98h44v576H20ZM1376 98h44v576h-44Z" fill="url(#embroidered)"/>
    <g fill="none" stroke="#ebc99e" stroke-width="2.2">
      <path d="M57 720Q207 625 340 689C480 773 506 630 625 679S760 745 840 690Q906 649 910 677C914 712 843 699 842 678S880 656 896 678"/>
      <path d="M853 677l-204 35 202-41Q865 668 853 677Z" fill="#f5e5c9"/>
    </g></svg>`;
}

$('#prairie').innerHTML=prairie();
$('.sewing').insertAdjacentHTML('afterbegin',stitch());
$('.house').innerHTML=garden();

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
  sources.get('fag-reathel-kallstrom').cite+=' Family photograph 307020348, circa 1929, contributed by Shanda Berhow, 6 November 2024.';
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
// Coordinates relative to each north-up sheet, independent of display size.
// Section 10 runs x=134–628 and y=84–575 on the 760px survey detail.
// The house is ~1790 ft east and ~2356 ft south of its NW corner.
const sheetPins={
  'survey-plat-1862-0':[(415+395)/2300,(279+337)/1929],
  'survey-plat-1862-1':[301.5/760,303/618],
  'nrhp-baker-12':[403/660,346/860],
  'robinson-1887-1':[190/500,230/420]
};
// The October and September plats meet at y=320. Label the three surveyed
// town sites and keep their original place names and the confluence visible.
function townDetail(surface){
  surface.insertAdjacentHTML('afterbegin', `<svg class="townLabels" viewBox="0 0 840 688" aria-hidden="true">
    <g fill="#34483f" stroke="#fff8e8" stroke-width="2.5">
      <path d="M170 76H253L273 95M173 244H294L321 225M602 103H560L538 143" fill="none" stroke-width="6"/>
      <path d="M170 76H253L273 95M173 244H294L321 225M602 103H560L538 143" fill="none" stroke="#34483f"/>
      <circle cx="273" cy="95" r="7"/><circle cx="321" cy="225" r="7"/><circle cx="538" cy="143" r="7"/>
    </g>
    <g font-family="Georgia,serif" text-anchor="middle" font-size="27" fill="#fff8e8">
      <rect x="34" y="54" width="156" height="44" rx="3" fill="#34483f"/>
      <text x="112" y="85">Highland</text>
      <rect x="50" y="222" width="137" height="44" rx="3" fill="#34483f"/>
      <text x="118" y="253">Auraria</text>
      <rect x="599" y="81" width="184" height="44" rx="3" fill="#34483f"/>
      <text x="691" y="112">Denver City</text>
    </g>
    <g font-family="Georgia,serif" font-style="italic" font-size="26" fill="#214d60" paint-order="stroke" stroke="#fff8e8" stroke-width="6">
      <text transform="translate(504 45)">South Platte River</text>
      <text transform="translate(571 450) rotate(34)">Cherry Creek</text>
    </g>
  </svg>`);
  pin(surface,558/840,628/688);
}
// The township survey shows a post symbol centered at (572,465) on the
// 2300-pixel sheet. Locate the two sites on the same grid in the detail.
function weldDetail(surface){
  surface.insertAdjacentHTML('afterbegin', `<svg class="weldRoute" viewBox="0 0 445 340" aria-hidden="true">
    <g stroke="#fff8e8" fill="none" stroke-width="4">
      <circle cx="107" cy="109" r="31"/>
      <path d="M133 126L345 260"/>
    </g>
    <g stroke="#86264a" fill="none" stroke-width="1.8">
      <circle cx="107" cy="109" r="31"/>
      <path d="M133 126L345 260" stroke-dasharray="5 4"/>
      <path d="M107 78V62"/>
    </g>
    <rect x="49" y="37" width="116" height="26" fill="#34483f" rx="2"/>
    <text x="107" y="55" fill="#fff8e8" font-size="15" font-family="Georgia,serif" text-anchor="middle">Camp Weld</text>
    <g transform="translate(226 185) rotate(32.4)">
      <rect x="-44" y="-12" width="88" height="24" rx="3" fill="#fff8e8" stroke="#86264a"/>
      <text text-anchor="middle" y="5" fill="#60223b" font-family="Georgia,serif" font-size="15">1⅓ miles</text>
    </g>
  </svg>`);
  pin(surface,345/445,260/340);
}
// First six census rows, measured on the 1950 sheet (727 × 820 proof).
function markHouseholds(surface){
  const outline=document.createElement('span');
  outline.className='householdOutline';
  outline.setAttribute('aria-hidden','true');
  surface.append(outline);
}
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
        if(n!==j)list.append(sourceButton(idOf(t),()=>select(j,j===0?start:0)));
      });
    }
    $('.annotation').scrollTop=0;
    if(pages.length && i!==-1){
      const page=pages[i]||pages[0];
      const img=new Image();
      if(id==='news-1890-01-01-eye'||id.startsWith('eye-')||id==='news-1940-12-01'){
        img.className='newsprint';
      }
      const status=document.createElement('span');status.textContent='Loading scan…';
      const index=pages.indexOf(page),stem=id+'-'+index,point=sheetPins[stem];
      const census=stem==='census-1950-0';
      const surface=(point||census)?document.createElement('div'):view;
      if(surface!==view){
        surface.className='registered';
        view.append(surface);
      }
      surface.append(status,img);
      img.onload=()=>{
        status.remove();
        if(surface!==view)surface.style.setProperty('--aspect',img.naturalWidth/img.naturalHeight);
        if(census)markHouseholds(surface);
        if(point){
          pin(surface,...point);
          if(stem==='survey-plat-1862-0'){
            const camp=document.createElement('span');
            camp.className='weldRing';
            camp.setAttribute('aria-label','Camp Weld');
            surface.append(camp);
          }
        }
      };
      img.addEventListener('error',()=>status.replaceChildren('Could not load the scan. ',action('Try again',()=>select(n,i))));
      // The nomination was printed sideways. Show the north-up version
      // on both the slide and the corresponding page in the reader.
      setImage(img,id,index,stem==='nrhp-baker-12'?stem:undefined);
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
  select(first,first===0?start:0);
}
reader.onclose=()=>{if(!reader.open)reader.replaceChildren()};
function bibliography(all=false){
  openPanel(all?'Sources':'Sources for this slide');
  if(!sources.size)return withSources(panel,()=>bibliography(all));
  panel.append(action(all?'← This slide':'Search all '+sources.size+' sources',()=>bibliography(!all),'action'));
  const list=document.createElement('div');
  function entry(token,page=0){
    const b=action('',()=>read(token,0,page),'source');
    const id=idOf(token),count=files[id]?.length;
    b.innerHTML=citeText(token)+`<span>${count?count+(count===1?' image':' images'):records.has(id)?'Record':'Citation'} →</span>`;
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
    scope.add(new Option('Tour slides','slides'));
    scope.add(new Option('Maps','maps'));
    const uses={slides:new Set(),maps:new Set(atlas.map(item=>item[2]))};
    uses.maps.add('robinson-1887-south');
    const locations=new Map();
    slides.forEach((slide,n)=>{
      slide.querySelectorAll('[data-ref],[data-story]').forEach(el=>{
        const ids=(el.dataset.ref||el.dataset.story).split(/\s+/).map(idOf);
        ids.forEach((id,i)=>{
          uses.slides.add(id);
          if(!locations.has(id))locations.set(id,new Map());
          if(!locations.get(id).has(n))locations.get(id).set(n,i?0:+el.dataset.page||0);
        });
      });
    });
    loadChart().then(()=>{
      if(!scope.isConnected)return;
      uses.chart=window.ownershipSources();
      uses.extra=new Set([...sources.keys()].filter(id=>!uses.slides.has(id)&&!uses.chart.has(id)&&!uses.maps.has(id)));
      scope.add(new Option('Ownership chart','chart'));
      scope.add(new Option('Other records','extra'));
    }).catch(()=>{loadingChart=null});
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
        links.append('In the tour');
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
      list.append(title,...claim.dataset.ref.split(/\s+/).map((t,i)=>entry(t,i?0:+claim.dataset.page||0)));
    });
  }
}
$('#sources').onclick=()=>bibliography(true);
function flag(node,refs,page=0){
  const ids=refs.split(' ').map(idOf);
  for(const id of ids)if(!numbers.has(id))throw new Error('Missing reference '+id);
  const group=document.createElement('span');
  group.className='cite';
  group.append('[');
  [...new Set(ids)].forEach((id,i)=>{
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
  root.querySelectorAll('[data-ref]').forEach(node=>{
    if(node.querySelector('.cite'))return;
    const anchor=node.querySelector('.atlas figcaption span, .weld blockquote cite') ||
      node.querySelector('figcaption,small:last-child,.directory>b') ||
      node.querySelector('p:last-child, small, b') || node;
    node.dataset.label ||= node.textContent.trim().replace(/\s+/g,' ');
    flag(anchor,node.dataset.ref,+node.dataset.page||0);
  });
}
// The instrument follows every grid sample. Keep both axes linear and apply
// the same 20x vertical exaggeration even though the transects differ in length.
function profileLine(name){
  const profile=window.ARCHIVE.terrain[name];
  const {length,house}=profile;
  const feet=profile.feet ?? profile.tenths.map(v=>(52000+v)/10);
  const downtown=name==='Downtown';
  const last=feet.length-1;
  const x=i=>106+1090*i/last;
  const y=v=>285-(v-5200)*20*1090/length;
  const ft=v=>Math.round(v).toLocaleString('en-US');
  const path=feet.map((v,i)=>x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' L');
  const line=$('#profile'), mile=1090*5280/length;
  const note=(i,label,top,anchor,color)=>{
    const dx=anchor==='start'?9:anchor==='end'?-9:0;
    return `<g fill="${color}" text-anchor="${anchor}">
      <path d="M${x(i)} ${top+33} V${y(feet[i])}" stroke="${color}" stroke-width="1.8"/>
      <circle cx="${x(i)}" cy="${y(feet[i])}" r="6" stroke="#faf8ef" stroke-width="2"/>
      <text x="${x(i)+dx}" y="${top}" font-size="24" font-weight="bold">${label}</text>
      <text x="${x(i)+dx}" y="${top+25}">${ft(feet[i])} ft</text></g>`;
  };
  const marks=downtown?
    note(0,'Downtown',115,'start',ink)+note(468,'Cherry Creek',93,'middle','#255c70')+note(house,'152 West Second',31,'end',brick):
    note(0,'South Platte',154,'start','#255c70')+note(house,'152 West Second',31,'middle',brick)+note(last,'Cherry Creek',25,'end','#255c70');
  line.innerHTML=`<svg viewBox="0 0 1284 354" aria-hidden="true" font-family="Arial, sans-serif" font-size="18" fill="#475546">
    <defs><pattern id="strata" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#dae2d1"/><path d="M-2 2L2 -2 M0 8L8 0 M6 10L10 6" stroke="#bccab4"/></pattern></defs>
    <path d="M${path} L1196 310 H106 Z" fill="url(#strata)"/>
    ${[5200,5220,5240,5260,5280].map(v=>`<path d="M99 ${y(v)} H1202" stroke="#82978a" stroke-opacity=".6" stroke-dasharray="4 5"/>
      <text x="88" y="${y(v)+6}" text-anchor="end">${ft(v)} ft</text>`).join('')}
    <path d="M${path}" fill="none" stroke="#34483f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M106 310H1196" stroke="#475546"/>
    ${[0,.5,1,1.5].map(n=>`<path d="M${106+n*mile} 310v7" stroke="#475546"/><text x="${106+n*mile}" y="340" text-anchor="middle">${n} mi</text>`).join('')}
    ${marks}
    <g id="probe"><path stroke="#8c2850" stroke-dasharray="4 3" stroke-width="2"/><circle r="8" stroke="#8c2850" stroke-width="3" fill="#faf8ef"/></g>
  </svg>`;
  let position;
  line.setAttribute('aria-valuemax',last);
  function seek(index){
    position=Math.max(0,Math.min(last,Math.round(index)));
    const height=feet[position], px=x(position), py=y(height);
    $('#probe path').setAttribute('d',`M${px} ${py}V310`);
    $('#probe circle').setAttribute('cx',px);
    $('#probe circle').setAttribute('cy',py);
    const place=position===house?'152 West Second':
      (position/last*length/5280).toFixed(2)+' mi '+(downtown?'south of downtown':'east of the Platte');
    const reading=place+' · '+ft(height)+' ft';
    $('#reading').textContent=reading;
    line.setAttribute('aria-valuenow',position);
    line.setAttribute('aria-valuetext',reading);
  }
  line.onpointerdown=e=>{line.focus();line.setPointerCapture(e.pointerId);line.onpointermove(e)};
  line.onpointermove=e=>{
    const b=line.getBoundingClientRect();
    seek(((e.clientX-b.left)/b.width*1284-106)*last/1090);
  };
  line.onkeydown=e=>{
    const step=e.shiftKey?10:1;
    const moves={ArrowLeft:-step,ArrowDown:-step,ArrowRight:step,ArrowUp:step,
      Home:-last,End:last,PageDown:-30,PageUp:30};
    if(!Object.hasOwn(moves,e.key))return;
    e.preventDefault();e.stopPropagation();seek(position+moves[e.key]);
  };
  seek(house);
}
function switchViews(root,draw){
  const buttons=[...root.querySelectorAll('.viewSwitch button')];
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    draw(i,btn);
  });
}
function landscape(slide){
  if(slide.classList.contains('landform')){
    switchViews(slide,(i,b)=>{
      slide.querySelectorAll('.wide>p').forEach((p,j)=>p.hidden=i!==j);
      profileLine(b.dataset.line);
    });
    profileLine('Downtown');
  }
  slide.querySelectorAll('aside').forEach(aside=>{
    if(aside.querySelector('.viewSwitch')){
      switchViews(aside,i=>aside.querySelectorAll(':scope > :not(.viewSwitch)').forEach((el,j)=>el.hidden=i!==j));
    }
  });
}

// Hidden slides must not start image requests, even when opening a deep link.
function prepareSlide(slide){
  if(slide.dataset.ready)return;
  slide.dataset.ready='true';
  landscape(slide);
  if(slide.querySelector('#territory'))drawTerritory();
  const lake=slide.querySelector('#lakeMap');
  if(lake){
    const layer=(file,alt)=>{
      const img=new Image();
      img.alt=alt;
      img.src='assets/archive/'+file;
      lake.append(img);
      return img;
    };
    const streets=layer('archer-streets.webp','Baker in Denver’s 2020 plan, with the South Platte west of I-25.');
    streets.className='streetBase';
    const labels=layer('archer-labels.svg','West Second runs west from Bannock toward Santa Fe Drive.');
    labels.className='streetLabels';
    const water=layer('archer-water.svg','Lake Avenue was today’s West First. Lake Archer stretched north from Ellsworth past Sixth Avenue, with an island near Fourth. The Merchants’ Mill Ditch passed east of the lake.');
    const clason=layer('archer-clason.webp','Clason’s 1917 Guide Map of Denver registered to the same bounds, showing Lake Archer along the South Platte west of Baker and West Second Avenue.');
    clason.hidden=true;
    pin(lake,1228/1500,580/1100);
    const caption=lake.nextElementSibling.firstChild;
    const original=caption.textContent;
    switchViews(slide,i=>{
      streets.hidden=labels.hidden=water.hidden=i!==0;
      clason.hidden=i!==1;
      caption.textContent=i===0 ? original : 'Clason’s Guide Map of Denver, 1917 · Same bounds, Lake Archer along the South Platte';
    });
  }
  const rails=slide.querySelector('#railLinks');
  if(rails){
    const map=new Image();
    map.alt='The Denver Pacific follows the South Platte toward Greeley, then heads north to Cheyenne. The Kansas Pacific bends southeast across Colorado and continues east to Kansas City. The Union Pacific crosses Wyoming and Nebraska.';
    map.src='assets/archive/railroads-1870.svg';
    rails.append(map);
  }
  const plat=slide.querySelector('#plat');
  if(plat){
    const overview=new Image();
    overview.src='assets/archive/plat-1873.webp';
    overview.alt='Original 1873 Broadway Terrace plat. Block 14 is the center block along West First.';
    plat.append(overview);
    pin(plat,570/1530,2399/2760);
    if(slide.querySelector('.viewSwitch')){
      const cap=plat.nextElementSibling;
      const captions=[
        'Broadway Terrace plat, July 26, 1873 (Book 1, p. 46)<br>Aligned to the modern street grid',
        '1873 Broadway Terrace diagram · Modern street names<br>Northern tract unlotted until later replats'
      ];
      switchViews(slide,i=>{
        overview.src=i?'assets/archive/plat-1873.svg':'assets/archive/plat-1873.webp';
        if(cap)cap.innerHTML=captions[i];
      });
    }
  }
  if(slide.querySelector('#swipe'))compareMap($('#swipe'),{...mapState});
  if(slide.querySelector('#rowmap'))compareMap($('#rowmap'),{...blockState});
  slide.querySelectorAll('.atlas img').forEach(img=>{
    img.src=mapAsset('block',img.closest('.atlas').dataset.map);
  });
  slide.querySelectorAll('[data-scan]').forEach(holder=>{
    const id=holder.dataset.scan,i=+holder.dataset.page||0;
    const detail=holder.dataset.detail;
    const refs=detail==='towns'?holder.closest('figure').dataset.ref:id;
    const btn=action('',event=>{
      let first=0;
      if(detail==='towns' && event.detail){
        const bounds=img.getBoundingClientRect();
        if(event.clientY<bounds.top+bounds.height*320/688)first=1;
      }
      read(refs,first,i);
    },'scan');
    btn.title=detail==='towns'?'Open the original survey for this part of the map':'Open source · '+titles[id];
    const img=new Image();
    setImage(img,id,i,id+'-'+i+(detail?'-'+detail:''));
    const surface=document.createElement('span');
    surface.className='sheet';surface.append(img);
    if(holder.hasAttribute('aria-label'))img.alt=holder.getAttribute('aria-label');
    if(detail==='block')pin(surface,173/761,147/588);
    else if(id==='sanborn-1903' && i===1){
      // Sheet 82, scaled from its original pixel coordinates after cropping.
      pin(surface,103/1320,141/565);
      surface.insertAdjacentHTML('beforeend','<span class="lumber">Fleming Brothers</span>');
    }
    if(id==='census-1950')markHouseholds(surface);
    const point=sheetPins[id+'-'+i];
    if(detail==='towns'){
      img.alt='Auraria and Denver City on opposite banks of Cherry Creek, Highland across the South Platte and the future site of 152 to the south.';
      townDetail(surface);
    }else if(detail==='weld'){
      img.alt='Camp Weld and the site of 152 West Second, about a mile and a third apart in a straight line.';
      weldDetail(surface);
    }else if(point)pin(surface,...point);
    btn.append(surface);holder.append(btn);
  });
}
function preparePrint(){slides.forEach(prepareSlide)}
addEventListener('beforeprint',preparePrint);


function mapAsset(mode,year){
  return 'assets/archive/'+mode+'-'+year+'.webp';
}
// Both sides use the same fixed ground frame. The divider only clips
// the upper layer. Archive photos and full sheets stay in the reader.
const {atlas,frames}=window.ARCHIVE;
const recent=atlas.at(-1)[0];
const mapState={a:'1929',b:recent,split:54,mode:'neighborhood'};
const blockState={a:'1903',b:'1929',split:51,mode:'block'};
function compareMap(root,state,large=false){
  const {mode}=state;
  const block=mode==='block';
  const [west,north,width,height]=frames[mode];
  root.className='compare';
  root.dataset.mode=mode;
  const title=root.previousElementSibling?.textContent || (block?'Block 14':'The neighborhood');
  root.innerHTML=`<div class="mapControls">
    <div class="tools"></div>
    <h2></h2>
    <p class="mapIntro"></p>
    <div class="toolbar"><div class="left"></div><div class="right"></div></div>
    <div class="below"></div></div>
    <div class="mapCanvas">
      <div class="window"><div class="layer base"><img></div><div class="layer above"><img></div>
        <div class="divider" role="slider" aria-label="Reveal left map" tabindex="0"
        aria-valuemin="0" aria-valuemax="100"><span>‹ ›</span></div>
      </div><div class="distance"></div>
    </div>`;
  root.querySelector('h2').textContent=title;
  root.querySelector('.mapIntro').textContent=block?
    'West Second borders Block 14 on the north, West First on the south. Bannock and Acoma run along the sides.':
    'Block 14 is in the middle of these nine blocks. West Second runs along its north side, between Bannock and Acoma.';
  const frame=root.querySelector('.window'),handle=frame.querySelector('.divider');
  const redraw=()=>compareMap(root,state,large);
  const selected=[state.a,state.b].map(key=>atlas.find(item=>item[0]===key));
  root.style.setProperty('--ratio', width/height);
  frame.style.aspectRatio=width+'/'+height;
  const scale=root.querySelector('.distance');
  const feet=block?100:300;
  scale.style.width=100*feet/width+'%';
  scale.textContent=feet+' ft';
  for(const [side,key,label] of [['.left','a','Left map'],['.right','b','Right map']]){
    const left=key==='a',slot=root.querySelector(side),select=document.createElement('select');
    select.setAttribute('aria-label',label);
    atlas.forEach(([value,name])=>select.append(new Option(name,value)));
    select.value=state[key];
    select.onchange=()=>{state[key]=select.value;redraw();root.querySelector(side+' select').focus()};
    const [value,name,source,index]=selected[left?0:1];
    const mosaic=value==='1890' && !block;
    const pair=value==='robinson' && !block;
    const pair1873=value==='1873' && !block;
    const id=pair1873?'plat-1873-broadway-terrace plat-1882-alkire':value==='1873'?'plat-1873-broadway-terrace':mosaic?'dpl-time-travelers':pair?'robinson-1887 robinson-1887-south':source;
    const page=value==='2026' && block?1:mosaic?0:index;
    const heading=document.createElement('b');
    heading.textContent=label;
    slot.append(heading,select);
    Object.assign(slot.dataset,{ref:id,page,label:name});flag(slot,id,page);
    const img=frame.querySelector(left?'.above img':'.base img');
    img.alt=name;
    img.src=mapAsset(mode,value);
  }
  for(const [name,target] of [['Neighborhood','neighborhood'],['Block','block']]){
    const b=action(name,()=>{state.mode=target;redraw();root.querySelector('[aria-pressed=true]').focus()});
    b.setAttribute('aria-pressed',mode===target);root.querySelector('.tools').append(b);
  }
  pin(frame,(50-west)/width,(39-north)/height);
  function reveal(value){
    state.split=Math.max(0,Math.min(100,value));
    frame.style.setProperty('--split',state.split+'%');
    handle.setAttribute('aria-valuenow',Math.round(state.split));
    handle.setAttribute('aria-valuetext',Math.round(state.split)+'% '+selected[0][1]);
  }
  reveal(state.split);
  // Use viewport coordinates throughout, including inside the scaled slide.
  frame.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();frame.setPointerCapture(e.pointerId);
    const rect=frame.getBoundingClientRect();
    const grab=handle.contains(e.target)?e.clientX-rect.left-rect.width*state.split/100:0;
    const drag=ev=>reveal(100*(ev.clientX-rect.left-grab)/rect.width);
    drag(e); frame.onpointermove=drag;
  };
  frame.onlostpointercapture=()=>frame.onpointermove=null;
  handle.onkeydown=e=>{
    const move={ArrowLeft:state.split-1,ArrowRight:state.split+1,Home:0,End:100}[e.key];
    if(move!==undefined){e.preventDefault();e.stopPropagation();reveal(move)}
  };
  const below=root.querySelector('.below'),note=document.createElement('span');
  const info=[];
  const has=year=>selected.some(item=>item[0]===year);
  if(has('1873'))info.push(block?'1873 Broadway Terrace plat (Book 1, p. 46).':'1873 Broadway Terrace plat north of West First; 1882 Alkire Bro’s Addition to the south.');
  if(has('robinson')&&!block)info.push('Robinson’s plates 30 and 31 meet at Lake Avenue, now West First.');
  if(has('1929'))info.push('The 1929 Sanborn includes changes through 1954.');
  if(!info.length && (has('1890')||has('1903')))info.push('On Sanborn maps, pink means brick and yellow means wood.');
  note.textContent=info.join(' ');
  below.append(note);
  if(!large)below.append(action('Expand maps →',()=>explore(null,state)));
}
function explore(year,preset=mapState){
  openPanel('West Second Avenue',true);
  const holder=document.createElement('div');panel.append(holder);
  compareMap(holder,year?{...blockState,a:year,b:year===recent?'1890':recent,split:24}:{...preset},true);
}
$('#compare').onclick=()=>explore();
// Teaching detail only. Keep the original scan in Maps and the reader.
// Positions measured on sheet 36 in the same 896 × 724 crop as the aerial.
function sanbornRow(){
  const edges=[78,232,350,468,588,706,818], houses=[93,246,360,479,599,718];
  return `<svg viewBox="0 0 896 724" role="img" aria-label="Tracing of the six brick dwellings with wooden porches. The lot at 152 is outlined in burgundy.">
    <rect width="896" height="724" fill="#f8f6ed"/>
    <g stroke="#413c36" stroke-width="2.6" fill="none">
      <path d="M78 97H818L817 692H79Z" stroke-width="4"/>
      ${edges.slice(1,-1).map(x=>`<path d="M${x} 97l-1 595"/>`).join('')}
    </g>
    <g font-family="Georgia,serif" font-style="italic" fill="#38312c" text-anchor="middle" font-size="26">
      ${[156,271,375,450,548,653,762].map((x,i)=>`<text x="${x}" y="85">${156-4*i}</text>`).join('')}
      ${houses.map((x,i)=>`<g transform="translate(${x} 0)">

        <g stroke="#493e35" stroke-width="2.6">
          <path d="M0 142h${i===0?45:91}v28H0Z" stroke-dasharray="8 4" fill="#f3df86"/>
          <path d="M13 326h${i===0?59:68}v33H13Z" fill="#f3df86" stroke-dasharray="9 3"/>
          <path d="M0 163h${i===0?45:34}v6H92v158H0Z" fill="#e9bbc0"/>
        </g>
        <text transform="translate(36 237) rotate(90)" font-size="30">D</text>
        <text transform="translate(66 192) rotate(90)">2</text>
        <path d="M6 186h11m-6-5v10" stroke="#493e35" stroke-width="2"/>
      </g>`).join('')}
      ${repeat(6,i=>`<text transform="translate(56 ${153+94*i}) rotate(90)">${140-4*i}</text>`)}
    </g>
    <path d="M232 97H350L349 692H231Z" stroke="#92224e" stroke-width="5" fill="none"/>
  </svg>`;
}
document.querySelectorAll('.atlas').forEach(fig=>{
  const y=fig.dataset.map;
  const caption=y==='1890'?'Traced from Sanborn sheet 36, 1890':'Aerial photograph, 2026';
  const detail=y==='1890'?sanbornRow():`<img alt="${caption} · Six houses on West Second Avenue, with the lot of 152 outlined">`;
  fig.innerHTML=`<div class="lotMat"><div class="lotDetail">${detail}</div></div><figcaption><span>${caption}</span></figcaption>`;
  fig.lastChild.append(action('Compare years →',()=>explore(y)));
});

document.querySelectorAll('[data-story]').forEach(button=>button.onclick=()=>read(button.dataset.story,0,records.has(button.dataset.story)?-1:0));
$('#platCompare').onclick=()=>explore(null,{...mapState,a:'1873',b:'1890'});
// The ownership chart and all transaction notes load on first use.
let loadingChart;
function loadChart(){
  if(window.openHistory)return Promise.resolve();
  loadingChart??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.onload=resolve;script.onerror=reject;
    script.src='assets/title.js';document.head.append(script);
  });
  return loadingChart;
}
function ownership(index=0){
  if(window.openHistory)return window.openHistory(index);
  openPanel('Ownership history',true);
  panel.textContent='Loading the ownership chart…';
  const target=document.createElement('span');panel.append(target);
  loadChart().then(()=>{
    if(dialog.open&&target.isConnected)window.openHistory(index);
  }).catch(()=>{
    loadingChart=null;
    if(target.isConnected)panel.replaceChildren(action('Try loading the chart again',()=>ownership(index)));
  });
}
document.querySelectorAll('[data-graph]').forEach(b=>b.onclick=()=>ownership(+b.dataset.graph));
$('#tree').onclick=()=>ownership();
drawSalePrices();
// Capture the text before adding citation numbers or loading the maps.
const slideText=slides.map(slide=>slide.textContent.replace(/\s+/g,' '));
attachClaims($('#stage'));

// Use the date of the money, which can differ from the date of the slide.
function purchasingPower(year,value){
  const {years,start,august2026}=window.ARCHIVE.prices;
  const real=Number(value)*august2026/years[year-start];
  if(!Number.isFinite(real))throw Error('Invalid price '+year+' '+value);
  const unit=(year<1913 && real>=10000) || real>=200000 ? 1000 : real>=10000 ? 100 : real>=1000 ? 10 : 1;
  return {real,label:'$'+(unit*Math.round(real/unit)).toLocaleString('en-US')};
}
function drawSalePrices(){
  // Each row is a separate deed, including both sales ten days apart in 1899.
  // Leave room beyond the longest bar for its dollar label.
  const sales=[...document.querySelectorAll('.salePrices tbody time')].map(date=>{
    const row=date.closest('tr');
    const price=purchasingPower(date.dateTime.slice(0,4),row.querySelector('data').value);
    return {cell:row.cells[2],...price};
  });
  const max=Math.max(...sales.map(sale=>sale.real));
  for(const {cell,real,label} of sales){
    const bar=document.createElement('span');
    bar.className='priceBar';
    bar.style.width=100*real/max+'%';
    cell.append(bar,label);
  }
}
function priceBand(host,pairs){
  const title=document.createElement('span');
  title.textContent='In 2026 dollars';
  title.dataset.label='Buying power in August 2026';
  title.dataset.ref=pairs.some(([year])=>year<1913)?'cpi-history cpi-us':'cpi-us';
  flag(title,title.dataset.ref);
  host.classList.add('buying');
  host.append(title);
  for(const [year,value] of pairs){
    const amount=Number(value);
    const {label:now}=purchasingPower(year,value);
    const dollars='$'+amount.toLocaleString('en-US',{minimumFractionDigits:value.includes('.')?2:0});
    const pair=document.createElement('span');
    pair.innerHTML='<time>'+year+'</time> '+dollars+' ≈ <strong>'+now+'</strong>';
    host.append(pair);
  }
}
function contents(){
  openPanel('Contents');
  panel.innerHTML=`<div class="tourIndex">
    <div><input type="search" aria-label="Search slides" placeholder="Find a name, year or topic">
      <div class="chapters"></div></div>
    <div class="results"></div></div>
    <p class="hint">Use ← and → to move, C for contents, S for sources, M for maps, O for title and F for full screen.</p>`;
  const field=$('.tourIndex input'), results=$('.tourIndex .results'), buttons=$('.chapters');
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
$('#contents').onclick=contents;
slides.forEach((slide,n)=>{
  const title=slide.dataset.title || slide.querySelector('h1,h2').innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,'');
  slide.dataset.name=title;
  slide.setAttribute('aria-label',(n+1)+' of '+slides.length+' · '+title);
  const head=document.createElement('header');
  head.innerHTML='<b>152 West 2nd Avenue</b>'+ornament+'<span>'+slide.dataset.date+'</span>';
  const foot=document.createElement('footer');
  if(slide.dataset.money){
    priceBand(foot,slide.dataset.money.split(' ').map(p=>p.split(':')));
    foot.title=slide.dataset.credit;
  }else foot.innerHTML='<span>'+slide.dataset.credit+'</span>';
  slide.prepend(head);slide.append(foot);
});
eras.forEach((name,i)=>{
  const n=slides.findIndex(slide=>Number(slide.dataset.era)===i);
  const jump=action(name,()=>show(n));
  jump.title=chapters[i].join(' · ');
  $('#eras').append(jump);
});
function syncEraBar(){
  const erasEl=$('#eras'),active=erasEl.querySelector('button[aria-current]');
  if(!active)return;
  erasEl.style.setProperty('--era-x',active.offsetLeft+'px');
  erasEl.style.setProperty('--era-w',active.offsetWidth+'px');
}
function fit(){
  const scale=Math.min(innerWidth/1440,$('main').clientHeight/810);
  $('#stage').style.transform='scale('+scale+')';
  $('#stage').style.width=1440*scale+'px';
  $('#stage').style.height=810*scale+'px';
  syncEraBar();
}
function show(n){
  current=Math.min(slides.length-1,Math.max(0,n));
  slides.forEach((s,i)=>s.classList.toggle('active',i===current));
  const slide=slides[current];
  prepareSlide(slide);
  document.body.classList.toggle('night',slide.classList.contains('dark'));
  document.querySelectorAll('#eras button').forEach((btn,i)=>{
    if(i===Number(slide.dataset.era)) btn.setAttribute('aria-current','step');
    else btn.removeAttribute('aria-current');
  });
  syncEraBar();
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
    c:contents,s:()=>bibliography(true),m:()=>explore(),o:()=>ownership(),f:()=>{if(document.fullscreenEnabled)toggleScreen()}
  };
  if(Object.hasOwn(handlers,key)){e.preventDefault();handlers[key]()}
});
addEventListener('hashchange',fromHash);
addEventListener('resize',fit);
fromHash();fit();
requestAnimationFrame(()=>$('#eras').classList.add('ready'));
if(new URLSearchParams(location.search).get('view')==='maps')explore();

// A schematic cable car and the route south from downtown.
$('#streetcar').innerHTML=`<svg viewBox="0 0 620 506" role="img" aria-label="Illustrated Broadway cable car. Horse cars to Alameda in 1878, cable cars to Alameda in 1888 and electric service south from Alameda in 1889.">
<defs><pattern id="siding" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#942844"/><path d="M0 0v9" stroke="#602139" stroke-width="2"/></pattern></defs>
<circle cx="310" cy="201" r="195" fill="#536c59"/>
<path fill="#a5b69a" d="M4 201l67-68 38 19 40-53 96 95 80-29 64 31 90-99 52 40 33-27 52 64v110H4Z"/>
<path d="M0 273l68-79 33 25 40-68 105 132 131-12 89-93 49 26 59-41 46 37v86H0Z" fill="#758d78"/>
<g stroke="#292835" stroke-width="4">
<path fill="#e5bf75" d="M2 325H618M6 338H614"/>
${repeat(2,i=>`<g transform="translate(${168+284*i} 293)"><circle r="30" fill="#514745"/><circle r="19" fill="#ad8d66"/><circle r="9" fill="#54453c"/></g>`)}
<path d="M86 262H534v34H86z" fill="#372936"/>
<path d="M66 118H555V274H66Z" fill="url(#siding)"/>
<path d="M97 75h425l25 23H73Z" fill="#f6db96"/>
<path d="M42 113Q43 97 73 97H548Q577 97 578 113v6H42Z" fill="#992945"/>
<path d="M61 200h499v9H61zM57 268h506v10H57z" fill="#f6ce87"/>
${repeat(10,i=>`<g transform="translate(${78+47.5*i} 131)"><path d="M0 64V8Q19-7 38 8V64Z" fill="#bcd5cc" stroke-width="3"/><path d="M3 55L34 19M4 40L29 11" opacity=".4" stroke="#fff5d7" stroke-width="3"/></g>`)}
<rect x="135" y="216" width="350" height="45" fill="#34483f" stroke="#f5c678" stroke-width="2"/>
</g><g text-anchor="middle" fill="#fcdf9d" font-family="Georgia,serif"><text x="310" y="248" font-size="28" letter-spacing="7">BROADWAY</text>
<path d="M73 416H550" stroke="#efc88c" stroke-width="3"/>
${['Horse cars','Cable cars','Electric cars'].map((s,i)=>`<circle cx="${80+230*i}" cy="416" r="9" fill="#8c2850" stroke="#f6cb87" stroke-width="3"/><text x="${80+230*i}" y="453" font-size="24" fill="#fcf6e6">${s}</text><text x="${80+230*i}" y="483" font-size="21" fill="#fcf6e6">${i===2?"from":"to"} Alameda</text><text x="${80+230*i}" y="391" font-size="21">${['1878','1888','1889'][i]}</text>`).join('')}
</g></svg>`;
