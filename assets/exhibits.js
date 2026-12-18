'use strict';
// Exhibits for 152 West Second Avenue: drawings, maps, charts and the chain of title.
// Runs after engine/runtime/deck.js (which provides $, action, pin, read, flag, openPanel,
// switchViews, ...) and before Deck.start(). Everything project-specific in the runtime
// plugs in through the Deck hooks registered here.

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
// Front elevation in the pixel space of the front listing photograph (REcolorado front-1), seen head-on:
// widths and the ground floor follow that photograph; heights above the porch follow the more distant
// Street View front (both gables then share a 12-in-12 pitch). House, porch and steps share one ground line (y=760).
function elevation(){
  const wall='#959b8b', wallDark='#868d7d', trim='#cfd0c7', rose='#9e2f63', rail='#e4e2d9', soffit='#7c837b';
  const r=(x,y,w,h,fill,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
  const shade=(x,y,w,h,o=.16)=>r(x,y,w,h,'#26232b',`opacity="${o}"`);
  // Gable: gray rake board, soffit line and rose stripe as parallel bands of constant depth,
  // so neighbouring bands share their edges; pale scales above the band, darker below,
  // and on the main gable a gray crown of scales above the pale ones.
  function gable(cx,top,k,foot,band,crown){
    const at=y=>(y-top)/k, w=at(foot);
    const strip=(d0,d1,end,fill,more='')=>[1,-1].map(sd=>
      `<path fill="${fill}" ${more} d="M${cx} ${top+d0}L${cx+sd*at(end-d0)} ${end}H${cx+sd*at(end-d1)}L${cx} ${top+d1}Z"/>`).join('');
    const tri=(d,y1)=>`M${cx} ${top+d}L${cx+at(y1-d)} ${y1}H${cx-at(y1-d)}Z`;
    const dot=(dx,sd=1)=>{const x=cx+sd*dx, y=top+7+dx*k; return r(x-3.5,y-3.5,7,7,rose,`transform="rotate(45 ${x} ${y})"`);};
    const db=at(band-7), bh=at(band)-at(top+22);
    return `<path fill="url(#scalesDark)" d="${tri(22,foot-8)}"/>
    <path fill="url(#scalesPale)" d="${tri(22,band)}"/>
    ${crown?`<path fill="url(#scalesGray)" d="${tri(22,crown)}"/>`:''}
    ${r(cx-bh,band-4,bh*2,8,rose)}
    ${strip(22.5,29,foot-8,'#26232b','opacity=".16"')}
    ${r(cx-at(foot-8),foot-8,at(foot-8)*2,8,rose)}
    ${strip(17.5,24,foot,rose)}
    ${strip(13.5,18,foot,soffit)}
    ${strip(0,14,foot+3,'#959a95')}
    <path fill="none" stroke="#d6d8d1" stroke-width="2.5" d="M${cx-at(foot+2)} ${foot+2}L${cx} ${top+1.2}L${cx+at(foot+2)} ${foot+2}"/>
    ${dot(0)+dot(db)+dot(db,-1)+dot(w-10)+dot(w-10,-1)}`;
  }
  // One sash opening: gray sash and storm frames, dark glass with a faint reflection,
  // the meeting rail and the two thin storm-sash rails.
  const sash=(x,y,w,h)=>r(x,y,w,h,'#878b86')+r(x+2.5,y+2.5,w-5,h-5,'url(#glass)')+
    `<path d="M${x+3} ${y+h*.62}L${x+w-3} ${y+h*.3}V${y+h*.42}L${x+3} ${y+h*.74}Z" fill="#fff" opacity=".07"/>`+
    r(x,y+h*.48-2,w,4,'#878b86')+r(x,y+h*.24-.75,w,1.5,'#878b86')+r(x,y+h*.73-.75,w,1.5,'#878b86');
  // Pair of sashes in a thin white casing with a centre mullion; head=0 leaves no casing across the top.
  const pair=(x,y,w,h,head=4)=>{const o=(w-15)/2; return r(x,y,w,h,trim)+sash(x+4,y+head,o,h-head-2)+sash(x+11+o,y+head,o,h-head-2);};
  const sill=(x,y,w,h=7)=>r(x,y,w,h,trim)+shade(x+3,y+h,w-6,4,.2);
  // Raised stucco course: olive body, lit top edge, shadow beneath.
  const course=(x,y,w,h)=>r(x,y,w,h,'#899080')+r(x,y,w,2,'#aab09f')+shade(x,y+h,w,3,.2);
  // Porch column: square shaft and base, turned middle in white with rose rings.
  const column=x=>{
    const parts=[[582,588,rose,19,1],[588,622,rail,17,5],[622,628,rose,19,1],[628,651,rail,16,4],[651,657,rose,19,1],[657,662,trim,18,0]];
    return r(x-3,531,24,8,trim)+r(x,539,18,43,wallDark)+
      parts.map(([a,b,c,w,rx])=>r(x+9-w/2,a,w,b-a,c,`rx="${rx}"`)+r(x+9-w/2,a,w,b-a,'url(#round)',`rx="${rx}"`)).join('')+
      r(x,662,18,32,wallDark)+r(x+12,539,6,43,'#26232b','opacity=".12"')+r(x+12,662,6,32,'#26232b','opacity=".12"')+r(x-3,694,24,6,trim);
  };
  const scales=(id,fill,line)=>`<pattern id="${id}" width="16" height="22" patternUnits="userSpaceOnUse"><rect width="16" height="22" fill="${fill}"/>
    <path d="M0 0q0 10 8 10t8-10M-8 11q0 10 8 10t8-10M8 11q0 10 8 10t8-10" fill="none" stroke="${line}" stroke-width="1.1"/></pattern>`;
  const stained=r(726,617,54,76,'url(#glass)')+`<path d="M744 617v76M762 617v76M726 636h54M726 655h54M726 674h54" stroke="#d9ceb6" stroke-width="2"/>`;
  return `<svg viewBox="345 25 590 740" role="img" aria-label="Front elevation of the two-story house with two gables, a porch and a balcony">
  <defs>${scales('scalesPale','#c9c3c4','#b0aaab')+scales('scalesGray','#9a9792','#827f7b')+scales('scalesDark','#84928f','#6f7d7b')}
  <clipPath id="mainGable"><path d="M529 0H940V420H254L529 145Z"/></clipPath>
  <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#4a535a"/><stop offset="1" stop-color="#25292f"/></linearGradient>
  <linearGradient id="round"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#26232b" stop-opacity=".28"/></linearGradient>
  <linearGradient id="underPorch" x2="0" y2="1"><stop stop-color="#26232b" stop-opacity=".3"/><stop offset=".25" stop-color="#26232b" stop-opacity=".12"/><stop offset="1" stop-color="#26232b" stop-opacity=".1"/></linearGradient>
  <pattern id="shakes" width="62" height="47" patternUnits="userSpaceOnUse" y="469"><rect width="62" height="47" fill="#7f9696"/>
    <path d="M0 0h16v23H0ZM31 0h17v23H31Z" fill="#87a09f"/><path d="M8 23.5h21v23H8ZM44 23.5h14v23H44Z" fill="#87a09f"/>
    <path d="M16 0v23M31 0v23M48 0v23M8 23.5v23M29 23.5v23M44 23.5v23M58 23.5v23" stroke="#647c7c" stroke-width="1.3"/>
    <path d="M0 22.5h62M0 46h62" stroke="#5d7474" stroke-width="2"/></pattern></defs>
  <g stroke="none">
  ${r(386,300,504,460,wall)}
  ${r(386,684,504,76,wallDark)}
  ${course(386,450,276,10)+course(386,503,264,7)+course(386,640,504,10)+course(386,680,504,4)}
  ${r(884,300,6,460,'#26232b','opacity=".08"')}
  <g clip-path="url(#mainGable)">${gable(638,46,1,308,192,122)}</g>
  ${gable(529,145,1,308,239)}
  ${shade(386,308,504,7,.14)+r(672,308,5,144,'#26232b','opacity=".1"')}
  ${pair(486,308,86,142,0)+shade(486,308,86,4,.18)+sill(480,449,98,10)}
  ${r(715,310,60,156,trim)+r(721,316,48,12,'url(#glass)')+r(721,331,48,135,'#dedcd3')+r(727,337,36,100,'url(#glass)')}
  ${r(699,318,2,4,'#26232b')+r(696,322,8,3,'#2c2a30')+r(697,325,6,9,'#2c2a30')+r(698.3,326.3,3.4,6.4,'#efe2bd')+r(696,334,8,2,'#26232b')}
  <path d="M745 337v100M727 370h36M727 403h36" stroke="#dedcd3" stroke-width="2"/>
  ${pair(482,529,94,111)+r(482,496,94,38,trim)+shade(482,496,94,12,.1)+r(486,511,86,18,'url(#glass)')+sill(476,639,106,10)}
  <path d="M471 492Q529 460 587 492L578 506Q529 488 480 506Z" fill="${trim}"/>
  <path d="M480 507.5Q529 489.5 578 507.5" fill="none" stroke="#26232b" stroke-opacity=".22" stroke-width="2.5"/>
  <path d="M472 496.5Q529 465 586 496.5" fill="none" stroke="#b1b3ab" stroke-width="1.2"/>
  <path d="M471 492Q529 460 587 492" fill="none" stroke="#f2f1ea" stroke-width="1.5"/>
  ${r(650,531,270,169,'url(#underPorch)')}
  ${r(714,513,78,187,trim)+r(720,518,66,11,'url(#glass)')+r(719,532,68,168,'#d9ceb6')}
  ${r(726,539,54,75,'url(#glass)')+stained}
  <path d="M744 539v75M762 539v75M726 554h54M726 569h54M726 584h54M726 599h54" stroke="#d9ceb6" stroke-width="2"/>
  ${r(723,606,3,9,'#4a4650')}
  ${r(696,552,2,3,'#26232b')+'<path d="M690.5 559L697 554.5 703.5 559Z" fill="#26232b"/>'+r(691.5,559,11,5,'#2c2a30')+r(692,564,10,13,'#2c2a30')+r(693.3,565.3,3.2,10.4,'#efe2bd')+r(697.5,565.3,3.2,10.4,'#efe2bd')+r(690.5,577,13,2.5,'#26232b')+r(695.5,579.5,3,2,'#26232b')}
  ${r(688,583,19,18,'#7a5a3e')+r(689.5,584.5,16,15,'#9a7650')}<circle cx="697.5" cy="592" r="6" fill="#2c2a30" stroke="#cdb88c" stroke-width="1"/>
  <ellipse cx="842" cy="571" rx="25" ry="18" fill="#2c2a30" stroke="${trim}" stroke-width="2"/>
  <ellipse cx="842" cy="571" rx="21.3" ry="14.3" fill="none" stroke="#f2f1ea" stroke-width=".9" opacity=".5"/>
  <text x="842" y="577.6" font-size="18.5" font-weight="bold" font-family="Georgia, serif" text-anchor="middle" fill="#f2f1ea">152</text>
  ${r(827,599,30,14,'#875a37')+r(827,599,30,3,'#a06d45')}
  ${r(658,456,244,13,wall)+r(658,456,244,2,'#b3b8ab')+shade(658,465,244,4,.15)+shade(664,447,234,9,.22)}
  ${[663,777,888].map(x=>r(x,447,12,9,rail)+r(x+9,447,3,9,'#26232b','opacity=".1"')).join('')}
  ${repeat(10,i=>r(676.6+i*10.6,409,3.4,34,rail))+repeat(10,i=>r(790.5+i*10.3,409,3.4,34,rail))}
  ${r(664,405,234,4,'#adb3a7')+r(664,443,234,4,'#adb3a7')+shade(664,409,234,2,.15)}
  ${[665,779,890].map(x=>r(x,394,8,53,'#adb3a7')+r(x+5.5,394,2.5,53,'#26232b','opacity=".12"')).join('')}
  ${r(661,393,240,5,'#b6bbb0')+r(661,393,240,1.5,'#d9dcd2')+shade(661,398,240,2,.15)}
  <path fill="url(#shakes)" d="M650 469H922L934 516H636Z"/>
  <path fill="#809797" d="M636 516${repeat(15,i=>`h${i%3?20:19}v${[3,1,4,2,3][i%5]}v-${[3,1,4,2,3][i%5]}`)}V519H636Z" opacity=".9"/>
  ${r(636,518,298,7,trim)+r(650,525,270,6,'#bcbfb5')+shade(650,531,270,5,.22)}
  <path d="M676 531h17q-14 3-15 16ZM897 531h-17q14 3 15 16Z" fill="${rose}"/>
  ${column(660)+column(895)}
  ${r(652,708,280,52,'#a0a299')+r(648,700,288,9,'#b9b8b2')+shade(652,709,280,3,.2)}
  ${r(722,710,136,25,'#b0b1ac')+r(722,710,136,4,'#cfcfca')+r(714,735,152,25,'#a6a7a2')+r(714,735,152,4,'#c9c9c4')+shade(722,731,136,4,.12)}
  </g></svg>`;
}
// House colors and decorative motifs follow the front listing photographs.
// The landscapes and engraved borders are illustrations, not source images.
const ornament=`<svg viewBox="0 0 128 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
  <path d="M1 32h33L64 2l30 30h33M17 36h19L64 8l28 28h19M47 20l-9-9-21 21m9 0 12-12 5 5M51 29q13 15 26 0M58 22l6-6 6 6-6 6Z"/>
  <circle cx="64" cy="22" r="2" fill="currentColor"/><path d="M39 8v-6m-1 24v6m47-9 6-6 15 15"/>
</svg>`;
Deck.ornament=ornament;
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
      <pattern id="bricks" width="16" height="7" patternUnits="userSpaceOnUse"><rect width="16" height="7" fill="#a96f58"/>
        <rect x=".35" y=".35" width="7.3" height="2.8" fill="#bd7f65"/><rect x="8.35" y=".35" width="7.3" height="2.8" fill="#b77960"/>
        <rect x="-3.65" y="3.85" width="7.3" height="2.8" fill="#b97b62"/><rect x="4.35" y="3.85" width="7.3" height="2.8" fill="#bf8268"/><rect x="12.35" y="3.85" width="7.3" height="2.8" fill="#b97b62"/></pattern>
      <pattern id="pavers" width="16" height="7" patternUnits="userSpaceOnUse" patternTransform="scale(.93 1.82)"><rect width="16" height="7" fill="#a96f58"/>
        <rect x=".35" y=".35" width="7.3" height="2.8" fill="#bd7f65"/><rect x="8.35" y=".35" width="7.3" height="2.8" fill="#b77960"/>
        <rect x="-3.65" y="3.85" width="7.3" height="2.8" fill="#b97b62"/><rect x="4.35" y="3.85" width="7.3" height="2.8" fill="#bf8268"/><rect x="12.35" y="3.85" width="7.3" height="2.8" fill="#b97b62"/></pattern>
      <g id="crown">${repeat(47,i=>`<circle cx="${Math.cos(i*2.4)*16*Math.sqrt(i)}" cy="${Math.sin(i*2.4)*14*Math.sqrt(i)}" r="${25+i%11}" fill="${['#3f6154','#557662','#648270','#4d6851','#798c61'][i%5]}"/>`)}</g>
    </defs>
    <g clip-path="url(#arch)">
    <rect width="630" height="530" fill="url(#sky)"/>
    <circle cx="433" cy="161" r="93" fill="#f9e8b9"/>
    ${repeat(12,i=>`<path d="M${(i*137)%420} ${69+13*i}h${62+i*7}" stroke="#fff5de" stroke-opacity=".58"/>`)}
    <path fill="#98a06e" d="M0 376Q260 395 630 379V540H0Z"/>
    ${repeat(6,i=>`<use href="#crown" x="${i%2?600:0}" y="${214+i*41}"/>`)}
    <g transform="translate(-95.2 -2.6) scale(.648)">${elevation().replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>
    <g transform="translate(486 490)">${repeat(13,i=>{const a=-84+i*14, L=[20,23,19,24,21][i%5], f=['#3e6638','#4e7a45','#5a8a4c','#476f40'][(i*3)%4];
      return `<g transform="rotate(${a}) scale(${L/20})"><path d="M0 0C-10-2-11-15 0-20C11-15 10-2 0 0Z" fill="${f}"/><path d="M0-1Q.8-10 0-18" fill="none" stroke="#8fb575" stroke-width=".7" opacity=".6"/></g>`;})}
      ${repeat(6,i=>{const a=-55+i*22; return `<g transform="rotate(${a}) scale(.68)"><path d="M0 0C-10-2-11-15 0-20C11-15 10-2 0 0Z" fill="${['#6a9757','#79a563'][i%2]}"/><path d="M0-1Q.8-10 0-18" fill="none" stroke="#b0d096" stroke-width=".8" opacity=".6"/></g>`;})}</g>
    <g transform="translate(-25.2 490) scale(1.08 .55) translate(0 -455)"><path fill="url(#pavers)" stroke="#9a5a47" stroke-width="2" stroke-linejoin="round" d="M330 455H492Q508 455 508 461Q506 467 470 468H446Q441 468 441 473V512H378V473Q378 468 373 468H346Q328 467 328 461Q328 455 330 455Z"/></g>
    <g transform="translate(-95.2 -2.6) scale(.648)"><rect x="714" y="737" width="152" height="29" fill="#a6a7a2"/><rect x="714" y="737" width="152" height="4" fill="#c9c9c4"/></g>
    <g transform="translate(-25.2 -1.7) scale(1.08)">
    <path fill="#a7b39b" d="M147 448Q150 432 170 433Q190 426 212 432Q236 425 258 431Q282 425 302 432Q322 429 326 446Z"/>
    ${repeat(44,i=>{const x=150+i*4+(i*7)%3, y=437+(i*13)%9; return `<ellipse cx="${x}" cy="${y}" rx="${4.5+(i*3)%3}" ry="${2.6+(i%3)*.6}" transform="rotate(${(i*47)%60-30} ${x} ${y})" fill="${['#c9d1bd','#9fab93','#b6c0a9','#dde2d3','#8e9b85'][i%5]}"/>`;})}
    <path fill="url(#bricks)" stroke="#8f5848" stroke-width=".8" d="M146 443Q236 447 327 445V457Q236 460 146 456Z"/>
    <path fill="none" stroke="#d39a7c" stroke-width="1.2" d="M146 443Q236 447 327 445"/>
    </g>
    <use href="#crown" transform="translate(580 470) scale(.55)"/><use href="#crown" transform="translate(36 472) scale(.55)"/>
    ${repeat(16,i=>`<use href="#frond" transform="translate(${i%2?588:55} 534) rotate(${i%2?(i*31)%100/2-6:(i*31)%100-50}) scale(${.74+(i%4)*.16})"/>`)}
    ${repeat(14,i=>`<use href="#rosette" transform="translate(${i%2?604-(i*29)%58:38+(i*41)%118} ${383+(i*43)%126}) scale(${.52+(i%5)*.134})"/>`)}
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
// The October and September plats meet at y=320. Label the three surveyed
// town sites, tint each outline, point each label at its centroid (Highland:
// the part on the sheet) and keep their original place names and the confluence visible.
function townDetail(surface){
  const leaders='M190 71H222M187 423H392M640 250H612L590 227';
  // Town outlines: survey lines, Cherry Creek and the east bank of the South Platte.
  const towns=[
    ['#3f8a3a','M62.5 0L381 0L386 26L376 32.5L395 70L175 197.5Z'],
    ['#3d5aa8','M277.5 228.5L276 240L273.8 250L265 261.2L256.2 272.5L251.2 282.5L250.5 290L253.8 302.5L260 315L263.8 320L255 327.5L255 340L253.8 355L255 370L258.8 380L265 392.5L270 405L271.2 415L276.2 425L280 435L282.5 445L286.2 450L280 460L270 470L265 480L265 490L268.8 500L273.8 510L276.2 520L280 530L283.8 540L288.8 550L293.8 560L302.5 567.5L312.5 571.2L321.2 577.5L327.5 590L331.2 602.5L337.5 610L350 615L362.5 620L372.5 630L380 640L383.8 650L386.2 661.2L616 525.5L616 525.5L615 525L609 522L603.5 519L600.5 516L600.5 513L599.5 510L598.5 507L595.5 504L591 501L577.5 498L570.5 495L566.5 492L563.5 489L561.5 486L558.5 483L557 480L556.5 477L556 474L556 471L556.5 468L553.5 465L550.5 462L550.5 459L550 456L549 453L549 450L547 447L545 444L543.5 441L543 438L542.5 435L540 432L536.5 429L537.5 428.4L535 425L534.6 420.8L532.5 416.6L529.2 413.8L524.2 412.6L520 410.8L518.5 405L517.9 400L515.8 396.6L512.9 392.5L509.2 390.4L505 390.2L500.8 389.2L499.6 386.6L498.8 381.6L495.8 377.5L490.8 373.4L486.2 370L487 368L484 365L482 362L480.5 359L480 356L480.5 353L480.5 350L481 347L478 344L475.5 341L475 338L476 335L475.5 332L471.5 329L468.5 326L465 323L468 320L467 317L465.5 314L465.5 311L464.5 308L462.5 305L461.5 302L458.5 299L458 296L457.5 293L456.5 290L455 287L452 284L450.5 281L448 278L447.5 275L447.5 272L447.5 269L447.5 266L447.5 263L448 260L448 257L448 254L448 251L448 248L448 245L448 242L448 239L448 236L448 233L448 230L447 227L446.5 224L446.5 221L446.5 218L445.5 215L444 212L442 209L440.5 206L437.5 203L434 200L432 197L432 194L431 191L431 188L430.5 185L428.5 182L423 179L417 176L411 173L405.5 170L400 167L400 166.5Z'],
    ['#c0392b','M395 157.5L389 111.5L400 101L431.5 110L473.5 148.5L602.5 20L622.5 40L650 67.5L700 111L750 155L785 202.5L550 447.5L549 450L547 447L545 444L543.5 441L543 438L542.5 435L540 432L536.5 429L537.5 428.4L535 425L534.6 420.8L532.5 416.6L529.2 413.8L524.2 412.6L520 410.8L518.5 405L517.9 400L515.8 396.6L512.9 392.5L509.2 390.4L505 390.2L500.8 389.2L499.6 386.6L498.8 381.6L495.8 377.5L490.8 373.4L486.2 370L487 368L484 365L482 362L480.5 359L480 356L480.5 353L480.5 350L481 347L478 344L475.5 341L475 338L476 335L475.5 332L471.5 329L468.5 326L465 323L468 320L467 317L465.5 314L465.5 311L464.5 308L462.5 305L461.5 302L458.5 299L458 296L457.5 293L456.5 290L455 287L452 284L450.5 281L448 278L447.5 275L447.5 272L447.5 269L447.5 266L447.5 263L448 260L448 257L448 254L448 251L448 248L448 245L448 242L448 239L448 236L448 233L448 230L447 227L446.5 224L446.5 221L446.5 218L445.5 215L444 212L442 209L440.5 206L437.5 203L434 200L432 197L432 194L431 191L431 188L430.5 185L428.5 182L423 179L417 176L411 173L405.5 170L400 167L398 164Z']
  ];
  surface.insertAdjacentHTML('afterbegin', `<svg class="townLabels" viewBox="0 0 840 688" aria-hidden="true">
    ${towns.map(([color,d])=>`<path d="${d}" fill="${color}" fill-opacity=".17" stroke="${color}" stroke-opacity=".85" stroke-width="1.5" stroke-linejoin="round"/>`).join('')}
    <g fill="#34483f" stroke="#fff8e8" stroke-width="2.5">
      <path d="${leaders}" fill="none" stroke-width="6"/>
      <path d="${leaders}" fill="none" stroke="#34483f"/>
      <circle cx="229" cy="71" r="7"/><circle cx="399" cy="423" r="7"/><circle cx="585" cy="222" r="7"/>
    </g>
    <g font-family="Georgia,serif" text-anchor="middle" font-size="27" fill="#fff8e8">
      <rect x="34" y="49" width="156" height="44" rx="3" fill="#34483f"/>
      <text x="112" y="80">Highland</text>
      <rect x="50" y="401" width="137" height="44" rx="3" fill="#34483f"/>
      <text x="118" y="432">Auraria</text>
      <rect x="640" y="228" width="184" height="44" rx="3" fill="#34483f"/>
      <text x="732" y="259">Denver City</text>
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
// Section 10 on the 1450 × 1178 detail of the township plat: its section lines
// run at x 257 and 1200, y 160 and 1095. Tint the square and label its corner.
// With data-overlay="parcels", divide it into sixteen 40-acre parcels and mark
// the four that Dailey claimed with Pineda's warrant.
function sectionTen(surface,holder){
  const parcels=holder.dataset.overlay==='parcels';
  const w=943/4,h=935/4,claimed=[1,5,9,10];
  const grid=parcels?`<path d="M${257+w} 160V1095M${257+2*w} 160V1095M${257+3*w} 160V1095M257 ${160+h}H1200M257 ${160+2*h}H1200M257 ${160+3*h}H1200" stroke="#302834" stroke-opacity=".55" stroke-width="2.4" fill="none"/>`+
    claimed.map(i=>{
      const x=257+i%4*w,y=160+Math.floor(i/4)*h;
      // "40" in each parcel's bottom-right corner, like the Section 10 label.
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8c2850" fill-opacity=".5" stroke="#8c2850" stroke-width="3"/>
        <text x="${x+w-22}" y="${y+h-22}" font-family="Arial,Liberation Sans,sans-serif" font-size="50" text-anchor="end" fill="#fff8e8" stroke="#5c1a35" stroke-width="3" paint-order="stroke">40</text>`;
    }).join(''):'';
  surface.insertAdjacentHTML('afterbegin', `<svg class="townLabels" viewBox="0 0 1450 1178" aria-hidden="true">
    <path d="M257 160H1200V1095H257Z" fill="#3f8a3a" fill-opacity="${parcels?0:.14}" stroke="#3f8a3a" stroke-opacity=".85" stroke-width="2.6"/>
    ${grid}
    <rect x="884" y="983" width="292" height="88" rx="5" fill="#34483f"/>
    <text x="1030" y="1044" font-family="Georgia,serif" font-size="54" text-anchor="middle" fill="#fff8e8">Section 10</text>
  </svg>`);
  pin(surface,.39671,.49029); // data/sources.yaml display.pins['1']
}
// First six census rows, measured on the 1950 sheet (727 × 820 proof).
function markHouseholds(surface){
  const outline=document.createElement('span');
  outline.className='householdOutline';
  outline.setAttribute('aria-hidden','true');
  surface.append(outline);
}

// Slide scans and reader views with drawings over them (engine: Deck.scans, Deck.reader).
Deck.scans['survey-plat-1862-0-towns']={
  title:'Open the original survey for this part of the map',
  alt:'Auraria and Denver City on opposite banks of Cherry Creek, Highland across the South Platte and the future site of 152 to the south.',
  refs:holder=>holder.closest('figure').dataset.ref,
  // The October and September plats meet at y=320: open the one that was clicked.
  pick(event,img){
    if(!event.detail)return 0;
    const bounds=img.getBoundingClientRect();
    return event.clientY<bounds.top+bounds.height*320/688?1:0;
  },
  draw:townDetail
};
Deck.scans['survey-plat-1862-0-weld']={
  alt:'Camp Weld and the site of 152 West Second, about a mile and a third apart in a straight line.',
  draw:weldDetail
};
Deck.scans['survey-plat-1862-1']={
  draw:sectionTen,
  alt:'Section 10 on the 1862 township plat, with Cherry Creek crossing its northeast corner.'
};
Deck.scans['sanborn-1903-1-block']={draw:surface=>pin(surface,173/761,147/588)};
Deck.scans['sanborn-1903-1']={draw(surface){
  // Sheet 82, scaled from its original pixel coordinates after cropping.
  pin(surface,103/1320,141/565);
  surface.insertAdjacentHTML('beforeend','<span class="lumber">Fleming Brothers</span>');
}};
Deck.scans['census-1950-0']={draw:markHouseholds};
Deck.reader['census-1950-0']=markHouseholds;
Deck.reader['survey-plat-1862-0']=surface=>{
  const camp=document.createElement('span');
  camp.className='weldRing';
  camp.setAttribute('aria-label','Camp Weld');
  surface.append(camp);
};
Deck.citeAnchors.push('.atlas figcaption span','.weld blockquote cite');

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

// Lazy exhibits, drawn when their slide is first shown (engine: Deck.prepare).
Deck.prepare.push(slide=>{
  if(slide.classList.contains('landform')){
    switchViews(slide,(i,b)=>{
      slide.querySelectorAll('.wide>p').forEach((p,j)=>p.hidden=i!==j);
      profileLine(b.dataset.line);
    });
    profileLine('Downtown');
  }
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
    const clason=layer('archer-clason.webp','Clason’s 1917 Guide Map of Denver, showing Lake Archer along the South Platte west of Baker and West Second Avenue.');
    clason.hidden=true;
    pin(lake,1228/1500,580/1100);
    const caption=lake.nextElementSibling.firstChild;
    const original=caption.textContent;
    switchViews(slide,i=>{
      streets.hidden=labels.hidden=water.hidden=i!==0;
      clason.hidden=i!==1;
      caption.textContent=i===0 ? original : 'Clason’s Guide Map of Denver, 1917 · Lake Archer along the South Platte';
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
        'Broadway Terrace plat, July 26, 1873 (Book 1, p. 46)',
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
});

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
  return `<svg viewBox="0 0 896 724" role="img" aria-label="The six brick dwellings with wooden porches on the 1890 Sanborn map. The lot at 152 is outlined in burgundy.">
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
  const caption=y==='1890'?'Sanborn map, sheet 36, 1890':'Aerial photograph, 2026';
  const detail=y==='1890'?sanbornRow():`<img alt="${caption} · Six houses on West Second Avenue, with the lot of 152 outlined">`;
  fig.innerHTML=`<div class="lotMat"><div class="lotDetail">${detail}</div></div><figcaption><span>${caption}</span></figcaption>`;
  fig.lastChild.append(action('Compare years →',()=>explore(y)));
});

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

// Inflation-adjusted prices in the footer of slides with data-money (engine: Deck.footer).
Deck.footer=(slide,foot)=>{
  if(!slide.dataset.money)return false;
  priceBand(foot,slide.dataset.money.split(' ').map(p=>p.split(':')));
  foot.title=slide.dataset.credit;
  return true;
};
// Where sources appear, for the bibliography filter (engine: Deck.scopes).
Deck.scopes.push(
  ()=>({key:'maps',label:'Maps',ids:new Set([...atlas.map(item=>item[2]),'robinson-1887-south'])}),
  ()=>({key:'chart',label:'Ownership chart',
        ids:loadChart().then(()=>window.ownershipSources()).catch(error=>{loadingChart=null;throw error})})
);
Deck.keys.m=()=>explore();
Deck.keys.o=()=>ownership();
Deck.ready.push(()=>{if(new URLSearchParams(location.search).get('view')==='maps')explore()});
Deck.ready.push(()=>{

// A faint cable car behind the Broadway streetcars slide.
$('.transit').insertAdjacentHTML('afterbegin',`<svg class="cableCar" viewBox="0 0 1000 420" aria-hidden="true" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round">
  <path stroke-width="4" d="M120 112Q122 95 170 95H830Q878 95 880 112V120H120ZM205 95 228 70H772L795 95"/>
  <path d="M160 120H840V300H160ZM160 225H840M160 233H840M125 120V300M875 120V300M120 300H160M840 300H880M110 312H170M830 312H890"/>
  ${repeat(10,i=>`<path transform="translate(${183+64*i} 136)" d="M0 76V12Q21-5 42 12V76Z"/><path transform="translate(${183+64*i} 136)" d="M0 76V12Q21-5 42 12V76Z" fill="currentColor" opacity=".25"/>`)}
  ${repeat(13,i=>`<path d="M${255+40*i} 74V91"/>`)}
  <path d="M290 245H710V285H290ZM180 300H820V330H180Z"/>
  ${[300,700].map(x=>`<circle cx="${x}" cy="360" r="38" stroke-width="4"/><circle cx="${x}" cy="360" r="24"/><circle cx="${x}" cy="360" r="9" fill="currentColor"/>`).join('')}
  <path stroke-width="4" d="M0 398H1000"/><path d="M0 408H1000M0 418H1000"/>
</svg>`);
});
