'use strict';
// The main row for each entry comes from chain.yaml. A note on a deed,
// a beneficial interest and a loan must not look like successive owners.
// Class, short instrument caption, and record locator printed by the arrow.
const instruments=[
  ['context','Homeland','Treaty of Fort Laramie'],
  ['federal','Treaty of Fort Wise','Federal claim to the land'],
  ['federal','Patent · 160 acres','Warrant 100563  ·  MW-0233-113'],
  ['context','Subdivision · northern 80 acres','Index D  ·  Map p. 46'],
  ['context','Both signed a trust deed','85 / 184  ·  recited in release 173 / 531'],
  ['deed','Warranty deed · $7,000','472 / 311  ·  John signed alone'],
  ['deed','Sale · $10,500','595 / 467  ·  index and press'],
  ['deed','Fairnie conveys his share · $13,000','667 / 572  ·  both strips, subject to loans'],
  ['deed','Separate warranty deeds','667 / 573–574'],
  ['court','Trustee’s deed · $2,100','1075 / 203  ·  E. H. Webb, successor trustee'],
  ['context','Sarah joins John on the sale deed','1277 / 539'],
  ['deed','Warranty deed · $2,000','1277 / 539–540'],
  ['deed','Warranty deed · $2,250','1277 / 541  ·  recorded the same day'],
  ['trust','Will recorded · rent held in trust','2871 / 430–432'],
  ['deed','Warranty deed · $10 stated','4347 / 626  ·  Mary signed individually'],
  ['quit','Quitclaim to the company','4488 / 192'],
  ['deed','Joint tenancy · $1,000 loan assumed','4789 / 330'],
  ['deed','Sale recorded in index and ledger','5330 / 49'],
  ['deed','Warranty deed · joint tenancy','5643 / 81  ·  Howard signed alone'],
  ['deed','Warranty deed · joint tenancy','6022 / 417'],
  ['deed','Deed to the two couples','6458 / 302  ·  four joint tenants'],
  ['deed','All four convey to the Whittens','6902 / 504  ·  joint tenancy'],
  ['quit','Leonard conveys his interest to Ruth','7152 / 390'],
  ['deed','Ruth sells to the collective · $18,000','1427 / 673  ·  “RENTAL PROPERTY”'],
  ['deed','Warranty deed · $49,900','2023 / 2  ·  joint tenancy'],
  ['quit','Cravens conveys her share · $30,000','2567 / 326  ·  corrected 1984, 2993 / 76'],
  ['court','Redemption and public trustee’s deed','1989080964–65'],
  ['deed','Special warranty deed · $53,000','1990101944'],
  ['trust','Estate deed · $150,000','2002141325–26  ·  Frances Moreno, representative'],
  ['deed','Special warranty deed · $445,000','2013131556'],
  ['quit','Both Gansers sign · Elizabeth stays','2018014835'],
  ['deed','Warranty deed · $950,000','2022099204  ·  joint tenancy']
];
const descriptions={
  0:['Homeland recognized in 1851'],1:['Treaty of Fort Wise','Assigned the land warrant'],
  2:['Printer and publisher'],3:['Broadway Terrace · Block 14'],
  4:['Mortgagor','Co-signer · interest uncertain'],5:['Lots 1, 2 and part of 3'],
  6:['Co-owner','Carpenter and builder'],7:['Nos. 156 and 152'],
  8:['No. 152 · 30 × 144 ft','No. 156 · corner property'],9:['High bidder · August 4'],
  10:['Auction purchaser','Wife and co-grantor'],11:['Intermediary'],12:['Landlord'],
  13:['Daughter · trustee','Son · beneficiary'],14:['Mary’s lender in 1926'],
  15:['Investment company'],16:['Owner in Unit 1','Managed the apartments'],
  17:['Signed the 1942 deed','On mortgage'],
  18:['Joint tenant','Joint tenant'],19:['Unit 1 in 1950','Unit 2 in 1950'],
  20:['Unit 1','Unit 1','Unit 2','Unit 2'],21:['Joint tenant','Joint tenant'],
  22:['Sole owner'],23:['Rental property'],24:['Joint tenant','Joint tenant'],
  25:['Sole owner'],26:['Formerly Manufacturers Hanover'],27:['Owner and resident'],
  28:['Burke Rental Project','Burke Rental Project'],29:['Buyer','Buyer'],
  30:['Continuing owner','New co-owner'],31:['Joint tenant','Joint tenant']
};
// Columns are deliberately separate. A loan's end can be several rows later.
// The first source is the security instrument, followed by releases or notices.
const securities={
  4:[['1876 · James M. Wilson','85 / 184 · released 1882','release-1882']],
  6:[['1890 · Lombard · $3,000','517 / 315 · auction in 1896','dot-1890 td-1896']],
  13:[['1926 · J. S. Settle · $2,000','Mary · 3878 / 499 · released 1939','dot-1926 release-1939']],
  17:[['1939 · Majestic · $1,800','5330 / 45 · released 1942','dot-1939 rel-1942-majestic']],
  18:[['1942 · Wm. O’Toole · $2,000','5643 / 82 · released 1946','dot-1942-otoole rel-1946-otoole'],
      ['1942 · Knox & Evans · $850','5643 / 84 · released 1946','dot-1942-knox rel-1946-knox']],
  19:[['1946 · Wm. O’Toole · $2,500','6022 / 424 · released 1948','dot-1946-otoole rel-1948-otoole'],
      ['1946 · Schmaltzes · $1,810','6022 / 422 · released 1948','dot-1946-schmaltz rel-1948-schmaltz']],
  20:[['1948 · Wm. O’Toole · $3,315','6458 / 303 · released 1951','dot-1948-otoole rel-1951-otoole']],
  21:[['1951 · Wm. O’Toole · $3,500','6902 / 505 · released May 1952','dot-1951-otoole rel-1952-otoole'],
      ['1951 · Morrises · $1,500','6902 / 507 · released May 1952','dot-1951-morris rel-1952-morris'],
      ['May 1952 · O’Toole refinance','7121 / 515 · released Nov 1952','rel-1952-otoole-2']],
  22:[['1952 · Wm. O’Toole · $5,450','7206 / 420 · released 1955','dot-1952-otoole-2 rel-1955-otoole'],
      ['1955 · Union National · $3,600','Both Whittens · 7715 / 165 · rel. 1959','dot-1955-unb rel-1959-unb']],
  23:[['1977 · Whittens · $16,000','1427 / 674','dot-1977-whitten wd-1979']],
  24:[['1979 · First Federal · $39,900','2023 / 3 · trustee sale in 1989','dot-1979-firstfed ned-1989 cert-1989'],
      ['1979 · Harrison · $4,000 to Wells','2040 / 421','dot-1979-harrison']],
  25:[['1982 · Cravens · $30,000','2567 / 327 · notice withdrawn 1984','dot-1981-cravens dot-1981-cravens-rerec ned-1983 ned-1984-withdrawal'],
      ['1984 · Mfrs. Hanover · $38,200','2993 / 77 · deed in lieu 1989','dot-1984 swd-1989']],
  27:[['1990 · Colorado National · $52,950','1990101945 · released 2003','dot-1990-wigman rel-2003-abnamro'],
      ['1995 · Bank One · $21,400','1995104905 · released 2003','dot-1995-bankone rel-2003-bankone']]
};
// A directed graph of events and parties. End each curve and its arrowhead
// in the same SVG coordinate space, even when the deck itself is scaled.
function drawGraph(target,start,end,onPick){
  target.classList.add('lineage');
  const links=[], byRow=[];
  const group=cls=>{
    const g=document.createElement('div');g.className=cls;target.append(g);return g;
  };
  const connect=(a,b,dotted=false,detour=false)=>links.push({a,b,dotted,detour});
  const record=(slot,i,label,ids)=>{
    const button=action(label,()=>read(ids),'filing');
    button.dataset.filing=i;slot.append(button);return button;
  };
  for(const {i,date,refs,nodes,kind} of ranks.slice(start,end+1)){
    const [type,caption]=instruments[i];
    const previous=byRow[i-1]||[];
    const slot=group('filings');
    const dateLabel=date.includes('-')?new Date(date+'T00:00:00Z').toLocaleDateString('en-US',
      {timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}):date;
    const event=record(slot,i,dateLabel+'   ·   '+caption,refs.join(' '));
    if(i===26){
      event.textContent='Sept 7, 1989 · Redemption';
      event.onclick=()=>read('ptd-1989 redemption-1989');
      const july=record(slot,i,'July 19, 1989 · Deed in lieu','swd-1989');
      const cert=record(slot,i,'June 13, 1989 · First Federal wins the auction','cert-1989 ned-1989');
      slot.classList.add('auction');slot.prepend(cert,july);
      connect(previous[0],july);connect(previous[0],cert,true);connect(cert,event,true);
    }else{
      previous.forEach((button,j)=>{
        // Co-signers and beneficiaries do not pass the title.
        if(j===1 && [5,9,14,18].includes(i))return;
        const related=type==='context'||i===1||i===2&&j===1||i===7&&j===1||i===22&&j===1||i===25&&j===0;
        connect(button,event,related);
      });
    }
    if(i===24){
      const extra=record(slot,i,'Leonard’s separate deed','wd-1979-leonard-whitten');
      slot.prepend(extra);
      connect(byRow[21][0],extra,true,true);
      connect(extra,event,true);
    }
    if(i===8){
      event.textContent='Dec 18, 1890 · Deed for 152';
      event.onclick=()=>read('wd-1890-12b');
      const corner=record(slot,i,'Newspaper report · 156','news-1890-12-19');
      connect(previous[0],corner);
    }
    const owners=group('parties');
    owners.id='owners-'+i;
    byRow[i]=nodes.map(({name,role},j)=>{
      const related=role || (i===17&&j===1);
      const b=action('',()=>onPick(i,j),'holder'+(related?' collateral':''));
      b.dataset.row=i;
      const title=document.createElement('span');title.textContent=name;b.append(title);
      const sub=document.createElement('small');sub.textContent=descriptions[i][j];b.append(sub);
      owners.append(b);
      if(i===1&&j===1)return b; // The warrant did not come from the Fort Wise treaty.
      connect(i===8&&j===1?slot.lastChild:event,b,related||type==='context'||i<=1);
      if(i===26)connect(slot.children[1],b);
      return b;
    });
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');target.prepend(svg);
  function route(){
    if(!target.offsetWidth)return;
    const box=target.getBoundingClientRect();
    const path=links.map(({a,b,dotted,detour})=>{
      const r=a.getBoundingClientRect(),s=b.getBoundingClientRect();
      const side=Math.abs(s.top-r.top)<2;
      const x=(detour?r.left:side?r.right:r.left+r.width/2)-box.left;
      const y=(side||detour?r.top+r.height/2:r.bottom)-box.top;
      const incoming=links.filter(link=>link.b===b&&!link.detour);
      const fraction=(incoming.findIndex(link=>link.a===a)+1)/(incoming.length+1);
      const u=(side||detour?s.left:s.left+s.width*fraction)-box.left;
      const v=(side||detour?s.top+s.height/2:s.top)-box.top;
      const mid=(y+v)/2, tip=8;
      const curve=detour?'H8 V'+v+' H'+(u-3):side?'H'+(u-3):
        'C'+x+' '+mid+' '+u+' '+mid+' '+u+' '+(v-tip-1)+' V'+(v-3);
      const arrow=side||detour?'l-'+tip+' -4v8z':'l-4 -'+tip+'h8z';
      return '<g fill="'+(dotted?'#913155':'#416554')+'"><path d="M'+x+' '+y+' '+curve+'" stroke="currentColor" style="color:'+(dotted?'#913155':'#416554')+'" stroke-width="1.7" fill="none" '+(dotted?'stroke-dasharray="4 3"':'')+'/><path d="M'+u+' '+v+arrow+'"/><path d="M'+u+' '+v+(side||detour?'h-11':'v-11')+'" stroke="'+(dotted?'#913155':'#416554')+'" stroke-width="1.7"/></g>';
    }).join('');
    svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
    svg.innerHTML=path;
  }
  route();
  const observer=new ResizeObserver(route);
  observer.observe(target);
  dialog.addEventListener('close',()=>observer.disconnect(),{once:true});
  document.fonts.ready.then(route);
}
// One group per entry in chain.yaml. Related parties terminate on their own
// branch unless they contribute an interest to a subsequent instrument.
const notes=[
  ['Homeland','The 1851 treaty recognized this territory as Cheyenne and Arapaho homeland. The first two entries explain the federal claim to land here.','fort-laramie-1851'],
  ['Fort Wise treaty','A group of Cheyenne and Arapaho leaders signed the treaty. The United States claimed the land beneath the future house. Pineda separately assigned Dailey the right to locate a warrant for 160 acres.','fort-wise-1861 nps-sand-overview patent-1865'],
  ['Federal patent','Dailey used Pedro Pineda’s warrant to claim 160 acres in 1864. In 1865 the government gave him ownership of the four parcels.','tract-book'],
  ['Subdivision plat','Dailey filed a map of Broadway Terrace with the county. It divided the northern 80 acres of his grant into streets, blocks and lots.','robinson-1887'],
  ['Mortgage evidence','The 1882 release names Helen and John on the 1876 trust deed. Both signed the loan papers.'],
  ['Warranty deed','John alone conveyed Lots 1 and 2 and the north 44 feet of Lot 3. Dan Pike paid him $7,000.','news-1889-02-21'],
  ['Indexed sale','The grantee index and newspaper document the $10,500 purchase. The builders mortgaged the No. 152 strip to secure $3,000.','grantee-index-f-1890 news-1890-03-27 brantigan'],
  ['Warranty deed','Fairnie conveyed his interest in both strips to his co-owner Johnson for $13,000, subject to the existing loans.'],
  ['Two separate deeds','Sarah bought the corner house. Charles bought the house next door for $6,000 and took over its $3,000 loan. The chart follows his house, 152.','news-1890-12-19'],
  ['Trustee’s deed','After default, successor trustee E. H. Webb auctioned No. 152 on August 4. John Hicks bid $2,100. The deed was recorded in September.','news-1896-07-03 dot-1890'],
  ['Both sign the sale','John bought the house at auction. He and Sarah both signed the deed when they sold it in 1899.','news-1899-10-02 news-1899-11-30'],
  ['Warranty deed','Concordia bought the house from John and Sarah Hicks for $2,000 on December 2. It sold the house ten days later.'],
  ['Warranty deed','Concordia sold to Thomas Mullen for $2,250. Machinist John Lawlor continued to live at the house.','directories-1892-1936'],
  ['Will and trust','Thomas Mullen left the house to Mary to hold in trust for her brother. In 1926 Mary mortgaged it in her own name.','dot-1926'],
  ['Warranty deed','Settle lent Mary $2,000 in 1926. He became the owner in February 1930. The deed states $10 without giving a full sale price. The mortgage stayed with the house, and the Kallstroms took over the remaining $1,000 in 1934.','dot-1926 wd-1934 release-1939'],
  ['Quitclaim','Settle moved the property into the investment company that bore his name.'],
  ['Joint tenancy','The Kallstroms agreed to repay the $1,000 left on the loan Mary Mullen took out in 1926.','assessor-ledger release-1939'],
  ['Indexed sale','Howard Knox bought the house in 1939. He and Bertha took out a mortgage that day and listed 152 as their address.','grantor-index-k-1939 assessor-ledger'],
  ['Joint tenancy','Howard alone appears as grantor on the deed to the Schmaltzes. The earlier mortgage also named Bertha.','dot-1939'],
  ['Joint tenancy','The Schmaltzes sold to Samuel Morris and Robert Lolovich. A second loan included a mortgage on the furniture and furnishings. Both loans were released when four owners refinanced in 1948.','dot-1946-schmaltz rel-1948-schmaltz rel-1948-otoole'],
  ['Joint tenancy','The two couples became joint tenants, a form of shared ownership. If one died, the survivors would inherit that person’s share automatically.','census-1950 news-1948-11-10'],
  ['Joint tenancy','All four grantors conveyed the property to Leonard and Ruth Whitten as joint tenants.'],
  ['Quitclaim','Leonard conveyed his interest to Ruth. She held the property alone until 1977.','wd-1977'],
  ['Warranty deed','Ruth sold to the collective for $18,000. Leonard later signed a separate deed to clear any claim he might still have before the next sale. The Whittens lent the group $16,000.','dot-1977-whitten wd-1979-leonard-whitten'],
  ['Joint tenancy','Judy Wells and Karen Cravens borrowed $39,900 from First Federal to buy the house from Womanswork for $49,900.','wd-1979-leonard-whitten dot-1979-firstfed'],
  ['Quitclaim','Cravens conveyed her interest to Wells. The 1984 filing corrected the acknowledgment on this same deed. That morning Wells borrowed $38,200 from Manufacturers Hanover.','index-wells dot-1984'],
  ['Public trustee’s deed','First Federal foreclosed on Wells and Cravens’s 1979 loan. Wells’s second lender, now called American General, paid $40,277.05 to take First Federal’s place as the buyer. The public trustee gave American General the deed.','redemption-1989 cert-1989 swd-1989 ned-1989 dot-1984'],
  ['Special warranty deed','American General conveyed the property to Randall Wigman for $53,000. His estate later handled the sale.','prd-2002'],
  ['Estate deed','Frances Moreno, personal representative of Wigman’s estate, conveyed the house for $150,000. The Burkes’ rental project later received historic tax credit approval.','letters-2002-wigman htc-2006'],
  ['Special warranty deed','The Burkes sold to the Gansers for $445,000.'],
  ['Quitclaim','Both Gansers signed. Elizabeth appears on both sides of this instrument, now holding with Andrew Lockman.'],
  ['Warranty deed','Ganser and Lockman conveyed to two joint tenants for $950,000.']
];
if(window.ARCHIVE.chain.length!==notes.length)throw new Error('Update the title annotations to match chain.yaml');
const ranks=window.ARCHIVE.chain.map(([date,owners,ref],i)=>{
  const [kind,story,extra]=notes[i];
  const nodes=owners.map(name=>({name}));
  const related=(name,role)=>nodes.push({name,role});
  if(i===1)related('Pedro Pineda','Warrant only');
  if(i===4||i===10)nodes[1].role='Co-signer';
  if(i===8)related('Sarah A. Hynes','No. 156 · corner');
  if(i===13){
    nodes[0].name='Mary E. Mullen';
    related('Thomas William Mullen','Beneficiary');
  }
  // The July deed in lieu preceded the September trustee’s deed of record.
  if(i===26)date=window.ARCHIVE.trusteeDate;
  return {i,date:date||({0:'1851',4:'By 1876',10:'By 1899'})[i],kind,story,nodes,
    refs:[ref,...(extra||'').split(' ')].filter(Boolean)};
});

window.ownershipSources=()=>new Set(['cpi-us','cpi-history',...ranks.flatMap(({refs,i})=>
  refs.concat((securities[i]||[]).flatMap(row=>row[2].split(' '))))]);
function titlePrices(i){
  const {date,story}=ranks[i];
  const amounts=new Map();
  // Mary’s transfer mentions the earlier loan and the later assumption.
  // Wells’s corrected deed and the new financing have different dates too.
  function collect(text,year,exceptions={}){
    for(const [token] of text.matchAll(/\$[\d,]+(?:\.\d+)?/g)){
      const price=token.slice(1).replaceAll(',','');
      const when=exceptions[price]||year;
      amounts.set(when+':'+price,[when,price]);
    }
  }
  collect(instruments[i][1],date.slice(0,4));
  collect(story,date.slice(0,4),({14:{2000:1926,1000:1934},25:{38200:1984}})[i]);
  for(const [label] of securities[i]||[])collect(label,label.slice(0,4));
  return [...amounts.values()];
}
function openHistory(index=0){
  openPanel('Who owned 152 West Second Avenue?',true);
  panel.innerHTML=`<div class="ledgerView">
    <div class="scrollgraph" tabindex="0" aria-label="Chain of title">
      <div class="chainChart"></div>
    </div>
    <aside class="docket"><div class="stepper"></div><div class="details"></div></aside>
  </div>`;
  const chart=$('.chainChart'),scroll=$('.scrollgraph'),sheet=$('.docket');
  function pick(i,move=true,j=null){
    chart.querySelectorAll('[aria-pressed]').forEach(el=>el.removeAttribute('aria-pressed'));
    chart.querySelectorAll('[data-row="'+i+'"]').forEach(el=>el.setAttribute('aria-pressed','true'));
    const {date,story,refs,nodes}=ranks[i];
    const prev=action('← Earlier',()=>pick(i-1)),next=action('Later →',()=>pick(i+1));
    prev.disabled=i===0;next.disabled=i===ranks.length-1;
    $('.stepper').replaceChildren(prev,pad(i+1)+' / '+ranks.length,next);
    const detail=$('.details');
    detail.innerHTML=ornament+'<b>'+date+' · '+ranks[i].kind+'</b><h3>'+escapeHTML(j===null?nodes.filter(n=>!n.role).map(n=>n.name).join(' & '):nodes[j].name)+'</h3><p>'+escapeHTML(story)+'</p><div class="locator">'+escapeHTML(instruments[i][2])+'</div>';
    const slide=slides.find(s=>s.dataset.history?.split(' ').includes(String(i)));
    if(slide){
      const back=action('Visit “'+slide.dataset.name+'” →',()=>{dialog.close();show(slides.indexOf(slide))},'link');
      detail.append(back);
    }
    if(securities[i]){
      detail.insertAdjacentHTML('beforeend','<b>Loans and releases</b>');
      securities[i].forEach(([title,sub,ids])=>{
        const b=action(title,()=>read(ids),'finance');
        const note=document.createElement('span');note.textContent=sub;b.append(note);detail.append(b);
      });
    }
    const prices=titlePrices(i);
    if(prices.length){
      const band=document.createElement('div');
      priceBand(band,prices);
      detail.append(band);
    }
    detail.insertAdjacentHTML('beforeend','<b>Records</b>');
    new Set(refs).forEach(id=>detail.append(sourceButton(id,()=>read(id))));
    detail.insertAdjacentHTML('beforeend','<p class="guide">Choose a name for its history or a transfer for the record. Dotted arrows show a related or uncertain interest.</p>');
    sheet.scrollTop=0;
    if(move)scroll.scrollTop=i===0?0:scroll.scrollTop+$('#owners-'+i).getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight*.46;
  }
  drawGraph(chart,0,ranks.length-1,(i,j)=>pick(i,false,j));
  pick(index);
}
