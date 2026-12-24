'use strict';
// The main row for each entry comes from chain.yaml. A note on a deed,
// a beneficial interest and a loan must not look like successive owners.
// Class, short instrument caption, and record locator printed by the arrow.
// The rows come from chain.yaml. Each drawn row is one ownership and the
// instrument that created it. Caption ("instrument · price") and record locator.
const instruments=[
  ['Treaty of Fort Laramie',''],
  ['Treaty of Fort Wise',''],
  ['Patent · 160 acres','Warrant 100563  ·  MW-0233-113'],
  ['Plat of Broadway Terrace','Index D  ·  Map p. 46'],
  ['Trust deed · released 1882','85 / 184  ·  released 1882, 173 / 531'],
  ['Warranty deed · $7,000','472 / 311  ·  John signed alone'],
  ['Sale · $10,500','595 / 467'],
  ['Warranty deed · $13,000','667 / 572  ·  both strips, subject to loans'],
  ['Warranty deed · $6,000','667 / 574'],
  ['Trustee’s deed · $2,100','1075 / 203  ·  E. H. Webb, successor trustee'],
  ['Co-owners','1277 / 539  ·  both signed the 1899 sale'],
  ['Warranty deed · $2,000','1277 / 539–540'],
  ['Warranty deed · $2,250','1277 / 541  ·  recorded the same day'],
  ['Will · rent held in trust','2871 / 430–432'],
  ['Warranty deed · $10 stated','4347 / 626  ·  Mary signed individually'],
  ['Quitclaim deed','4488 / 192'],
  ['Warranty deed · $1,000 loan assumed','4789 / 330  ·  joint tenancy'],
  ['Sale','5330 / 49'],
  ['Warranty deed','5643 / 81  ·  joint tenancy  ·  Howard signed alone'],
  ['Warranty deed','6022 / 417  ·  joint tenancy'],
  ['Warranty deed','6458 / 302  ·  four joint tenants'],
  ['Warranty deed','6902 / 504  ·  joint tenancy'],
  ['Quitclaim deed','7152 / 390'],
  ['Warranty deed · $18,000','1427 / 673  ·  “RENTAL PROPERTY”'],
  ['Warranty deed · $49,900','2023 / 2  ·  joint tenancy'],
  ['Quitclaim deed · $30,000','2567 / 326  ·  corrected 1984, 2993 / 76'],
  ['Public trustee’s deed','1989080964–65'],
  ['Special warranty deed · $53,000','1990101944'],
  ['Estate deed · $150,000','2002141325–26  ·  Frances Moreno, representative'],
  ['Special warranty deed · $445,000','2013131556'],
  ['Quitclaim deed','2018014835  ·  both Gansers signed'],
  ['Warranty deed · $950,000','2022099204  ·  joint tenancy']
];
// Rows that record something during an ownership rather than create one.
// They join the ownership they belong to: an event becomes a note, a new owner a box.
const during={3:2,4:2,10:9};
// Of those, the rows shown only by the owner they add.
const joinsOnly=new Set([10]);
// Deeds that change some of the co-owners while others stay. A new row starts only when
// every owner changes; these deeds sit inside the ownership row instead. A line runs into
// the deed from each owner who signed it. New owners sit just below the deed, with a line
// from it; if nobody joins, the deed points to the owner who takes the leaving share.
// Owners who stay keep their box. `order` places the boxes and the deed (·) from left to
// right, so each side line joins neighbours.
const changes={
  7:{row:6,order:['Price Johnson','·','Abram Fairnie'],signed:['Abram Fairnie']},
  20:{row:19,order:['Samuel A. Morris','·','Robert Lolovich'],signed:['Samuel A. Morris','Robert Lolovich']},
  22:{row:21,order:['Ruth B. Whitten','·','Leonard A. Whitten'],signed:['Leonard A. Whitten']},
  25:{row:24,order:['Judy A. Wells','·','Karen I. Cravens'],signed:['Karen I. Cravens']},
  30:{row:29,order:['Elizabeth Erin K. Ganser','·','Roger Ganser'],signed:['Elizabeth Erin K. Ganser','Roger Ganser']}
};
// Records made during an ownership that its owners signed without passing title (a loan on
// the land). The record sits between them in the row, with a dashed line from each signer.
const signings={4:{row:2,order:['John L. Dailey','·','Helen M. Dailey']}};
// Every row drawn inside another row's ownership, and that row.
const within={...during,...Object.fromEntries(Object.entries(changes).map(([c,{row}])=>[c,row]))};
// Background rows: claims and recognition, not a deed.
const background=new Set([0,1]);
// Owners of the previous row who neither sign the next instrument nor keep a share in it.
const noLine={5:['Helen M. Dailey'],9:['Sarah A. Hynes'],14:['Thomas William Mullen'],18:['Bertha C. Knox']};
// The form of ownership, in the order of each row's boxes.
const descriptions={
  0:['Homeland'],1:['Public domain','Warrant holder'],
  2:['Owner','Co-owner by 1876'],5:['Sole owner'],
  6:['Co-owner','Co-owner, then sole owner'],
  8:['Sole owner','Buyer of No. 156'],9:['Owner','Co-owner by 1899'],
  11:['Sole owner'],12:['Sole owner'],13:['Trustee','Beneficiary'],14:['Sole owner'],
  15:['Sole owner'],16:['Joint tenant','Joint tenant'],17:['Co-owner','Co-owner'],
  18:['Joint tenant','Joint tenant'],
  19:['Joint tenant','Joint tenant','Joint tenant from 1948','Joint tenant from 1948'],
  21:['Joint tenant','Joint tenant, then sole owner'],23:['Sole owner'],
  24:['Joint tenant, then sole owner','Joint tenant'],26:['Sole owner'],27:['Sole owner'],
  28:['Co-owner','Co-owner'],29:['Co-owner','Co-owner','Co-owner from 2018'],
  31:['Joint tenant','Joint tenant']
};
// More about a person, shown in the side panel.
const people={
  2:{'John L. Dailey':'Printer and publisher'},12:{'Thomas Mullen':'Landlord'},
  16:{'Albert L. Kallstrom':'Owner in Unit 1','Reathel F. Kallstrom':'Managed the apartments'},
  19:{'Samuel A. Morris':'Unit 1 in 1950','Robert Lolovich':'Unit 2 in 1950'},
  27:{'Randall Wigman':'Owner and resident'}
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
// A directed graph of ownerships. A solid line means title passes; a dashed line
// links a related record or interest without passing title. End each curve and its
// arrowhead in the same SVG coordinate space, even when the deck itself is scaled.
function drawGraph(target,onPick){
  target.classList.add('lineage');
  target.insertAdjacentHTML('beforeend',`<div class="chainKey" aria-hidden="true">
    <span><svg viewBox="0 0 40 10"><path d="M0 5h40"/></svg>Title passes</span>
    <span class="related"><svg viewBox="0 0 40 10"><path d="M0 5h40"/></svg>Related, without passing title</span>
    <span><i></i>Interest other than title</span></div>`);
  const links=[], aside=new Set();
  const group=cls=>{
    const g=document.createElement('div');g.className=cls;target.append(g);return g;
  };
  const connect=(a,b,dotted=false)=>links.push({a,b,dotted});
  const fmt=date=>date.includes('-')?new Date(date+'T00:00:00Z').toLocaleDateString('en-US',
    {timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}):date;
  const record=(slot,i,label,ids,side=false)=>{
    const button=action(label,()=>read(ids),'filing'+(side?' aside':''));
    if(side)aside.add(button);
    button.dataset.filing=i;slot.append(button);return button;
  };
  // Lines to or from a box outside the title, and every line in a background row, are dashed.
  const line=(a,b,i)=>connect(a,b,background.has(i)||aside.has(a)||aside.has(b));
  let previous=[];
  for(const {i,date,refs,nodes} of ranks){
    if(i in within)continue;
    const [caption]=instruments[i];
    const slot=group('filings');
    // Include the chart's records in the Sources panel.
    slot.dataset.label=fmt(date)+' · '+caption;
    const joined=partsOf(i).filter(k=>k===i||joinsOnly.has(k));
    slot.dataset.ref=[...new Set(joined.flatMap(k=>titleRefs(ranks[k])))].join(' ');
    const deed=record(slot,i,fmt(date)+'   ·   '+caption,refs.join(' '));
    const into=[deed];
    let entry=deed;
    if(i===8){
      const corner=record(slot,i,'Dec 18, 1890   ·   Sale of No. 156','news-1890-12-19',true);
      previous.forEach(holder=>line(holder,corner,i));
    }
    if(i===24){
      const leonard=record(slot,i,'Oct 5, 1979   ·   Leonard Whitten’s separate deed','wd-1979-leonard-whitten',true);
      slot.classList.add('beside');
      line(leonard,deed,i);
    }
    if(i===26){
      // The trustee’s sale and the redemption carry the title; the deed in lieu does not.
      const sale=record(slot,i,'Jun 13, 1989   ·   Public trustee’s sale','cert-1989 ned-1989');
      const lieu=record(slot,i,'Jul 19, 1989   ·   Deed in lieu','swd-1989',true);
      deed.onclick=()=>read('ptd-1989 redemption-1989');
      slot.classList.add('auction');slot.prepend(sale,lieu);
      previous.forEach(holder=>line(holder,lieu,i));
      line(sale,deed,i);
      into.push(lieu);
      entry=sale;
    }
    previous.forEach(holder=>{
      if(!(noLine[i]||[]).includes(holder.dataset.name))line(holder,entry,i);
    });
    const owners=group('parties');
    const boxes=nodes.map(({name,role,unlinked,via},j)=>{
      const b=action('',()=>onPick(i,j),'holder'+(role?' collateral':''));
      if(role)aside.add(b);
      b.dataset.row=i;b.dataset.name=name;
      const title=document.createElement('span');title.textContent=name;b.append(title);
      const sub=document.createElement('small');sub.textContent=descriptions[i][j];b.append(sub);
      owners.append(b);
      if(unlinked||via!=null)return b;
      if(i===8&&j===1)line(slot.querySelector('.aside'),b,i);
      else into.filter(box=>box===deed||!role).forEach(box=>line(box,b,i));
      return b;
    });
    const boxOf=name=>boxes[nodes.findIndex(node=>node.name===name)];
    const leaving=new Set();
    for(const [c,{row,order,signed}] of Object.entries(changes)){
      if(row!==i)continue;
      const after=ranks[c].nodes.map(node=>node.name);
      const leavers=ranks[i].owners.filter(name=>!after.includes(name));
      const joiners=after.filter(name=>!ranks[i].owners.includes(name));
      const label=fmt(ranks[c].date)+' · '+instruments[c][0];
      const change=action(label,()=>read(ranks[c].refs.join(' ')),'filing inline');
      change.dataset.filing=c;change.dataset.label=label;
      change.dataset.ref=[...new Set(titleRefs(ranks[c]))].join(' ');
      let middle=change;
      if(joiners.length){
        middle=document.createElement('div');middle.className='joining';
        const below=document.createElement('div');below.append(...joiners.map(boxOf));
        middle.append(change,below);
        owners.classList.add('joins');
      }
      owners.append(...order.map(name=>name==='·'?middle:boxOf(name)));
      signed.forEach(name=>line(boxOf(name),change,i));
      leavers.forEach(name=>leaving.add(name));
      (joiners.length?joiners:after).forEach(name=>line(change,boxOf(name),i));
    }
    for(const [s,{row,order}] of Object.entries(signings)){
      if(row!==i)continue;
      const label=fmt(ranks[s].date)+' · '+instruments[s][0];
      const signing=action(label,()=>read(ranks[s].refs.join(' ')),'filing inline aside');
      aside.add(signing);
      signing.dataset.filing=s;signing.dataset.label=label;
      signing.dataset.ref=[...new Set(titleRefs(ranks[s]))].join(' ');
      owners.append(...order.map(name=>name==='·'?signing:boxOf(name)));
      ranks[s].owners.forEach(name=>line(boxOf(name),signing,i));
    }
    previous=boxes.filter(box=>!leaving.has(box.dataset.name));
    // Other records made during this ownership: notes beside its owners, without lines.
    const notes=ranks.filter(row=>during[row.i]===i&&!joinsOnly.has(row.i)&&!(row.i in signings));
    if(notes.length){
      const list=document.createElement('div');list.className='during';
      for(const row of notes){
        const note=action(fmt(row.date)+' · '+instruments[row.i][0],()=>read(row.refs.join(' ')),'filing note');
        note.dataset.label=fmt(row.date)+' · '+instruments[row.i][0];
        note.dataset.ref=[...new Set(titleRefs(row))].join(' ');
        list.append(note);
      }
      owners.append(list);
    }
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');target.prepend(svg);
  function route(){
    if(!target.offsetWidth)return;
    const box=target.getBoundingClientRect();
    const path=links.map(({a,b,dotted})=>{
      const r=a.getBoundingClientRect(),s=b.getBoundingClientRect();
      // Boxes that share a row are joined from the side.
      const side=s.top<r.bottom&&r.top<s.bottom, back=side&&s.left<r.left, dir=back?-1:1;
      const x=(side?(back?r.left:r.right):r.left+r.width/2)-box.left;
      // A side line runs level, at the middle of the shorter box.
      const level=(r.height<s.height?r.top+r.height/2:s.top+s.height/2)-box.top;
      const y=side?level:r.bottom-box.top;
      // Space the lines that arrive from above, in the order of their sources so they do
      // not cross; a side arrow has its own place.
      const incoming=links.filter(link=>{
        if(link.b!==b)return false;
        const q=link.a.getBoundingClientRect();
        return !(s.top<q.bottom&&q.top<s.bottom);
      }).sort((m,n)=>m.a.getBoundingClientRect().left-n.a.getBoundingClientRect().left);
      const fraction=(incoming.findIndex(link=>link.a===a)+1)/(incoming.length+1);
      const u=(side?(back?s.right:s.left):s.left+s.width*fraction)-box.left;
      const v=side?level:s.top-box.top;
      const mid=(y+v)/2, tip=8;
      // A line that passes a lower box (new owners below a deed) drops straight down first.
      const drop=v-y>120, top=drop?v-60:y, bend=drop?v-30:mid;
      const curve=side?'H'+(u-3*dir):
        (drop?'V'+top+' ':'')+'C'+x+' '+bend+' '+u+' '+bend+' '+u+' '+(v-tip-1)+' V'+(v-3);
      const arrow=side?'l'+(-tip*dir)+' -4v8z':'l-4 -'+tip+'h8z';
      const color=dotted?'#913155':'#416554';
      return '<g fill="'+color+'"><path d="M'+x+' '+y+' '+curve+'" stroke="'+color+'" stroke-width="1.7" fill="none" '+(dotted?'stroke-dasharray="4 3"':'')+'/><path d="M'+u+' '+v+arrow+'"/><path d="M'+u+' '+v+(side?'h'+(-11*dir):'v-11')+'" stroke="'+color+'" stroke-width="1.7"/></g>';
    }).join('');
    svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
    svg.innerHTML=path;
  }
  route();
  const observer=new ResizeObserver(route);
  observer.observe(target);
  if(dialog.contains(target))dialog.addEventListener('close',()=>observer.disconnect(),{once:true});
  document.fonts.ready.then(route);
}
// One story per entry in chain.yaml, with any further records.
const notes=[
  ['The 1851 treaty recognized this territory as Cheyenne and Arapaho homeland.','fort-laramie-1851'],
  ['A group of Cheyenne and Arapaho leaders signed the treaty. The United States claimed the land beneath the future house. Pineda separately assigned Dailey the right to locate a warrant for 160 acres.','fort-wise-1861 nps-sand-overview patent-1865'],
  ['Dailey used Pedro Pineda’s warrant to claim 160 acres in 1864. In 1865 the government gave him title to the 160 acres.','tract-book'],
  ['Dailey filed a map of Broadway Terrace with the county. It divided the northern 80 acres of his grant into streets, blocks and lots.','robinson-1887'],
  ['Helen and John Dailey both signed an 1876 trust deed on the land. It was released in 1882.'],
  ['John alone conveyed Lots 1 and 2 and the north 44 feet of Lot 3. Dan Pike paid him $7,000.','news-1889-02-21'],
  ['Abram Fairnie and Price Johnson bought the lots from Dan Pike for $10,500. The builders mortgaged the No. 152 strip to secure $3,000.','grantee-index-f-1890 news-1890-03-27 brantigan'],
  ['Fairnie conveyed his interest in both strips to his co-owner Johnson for $13,000, subject to the existing loans.'],
  ['Sarah bought the corner house. Charles bought the house next door for $6,000 and took over its $3,000 loan. The chart follows his house, 152.','news-1890-12-19'],
  ['After default, successor trustee E. H. Webb auctioned No. 152 on August 4. John Hicks bid $2,100. The deed was recorded in September.','news-1896-07-03 dot-1890'],
  ['John bought the house at auction. He and Sarah both signed the deed when they sold it in 1899.','news-1899-10-02 news-1899-11-30'],
  ['Concordia bought the house from John and Sarah Hicks for $2,000 on December 2. It sold the house ten days later.'],
  ['Concordia sold to Thomas Mullen for $2,250. Machinist John Lawlor continued to live at the house.','directory-1900'],
  ['Thomas Mullen left the house to Mary to hold in trust for her brother. In 1926 Mary mortgaged it in her own name.','dot-1926'],
  ['Settle lent Mary $2,000 in 1926. He became the owner in February 1930. The deed states $10 without giving a full sale price. The mortgage stayed with the house, and the Kallstroms took over the remaining $1,000 in 1934.','dot-1926 wd-1934 release-1939'],
  ['Settle moved the property into the investment company that bore his name.'],
  ['The Kallstroms agreed to repay the $1,000 left on the loan Mary Mullen took out in 1926.','assessor-ledger release-1939'],
  ['Howard Knox bought the house in 1939. He and Bertha took out a mortgage that day and listed 152 as their address.','grantor-index-k-1939 assessor-ledger'],
  ['Howard alone appears as grantor on the deed to the Schmaltzes. The earlier mortgage also named Bertha.','dot-1939'],
  ['The Schmaltzes sold to Samuel Morris and Robert Lolovich. A second loan included a mortgage on the furniture and furnishings. Both loans were released when four owners refinanced in 1948.','dot-1946-schmaltz rel-1948-schmaltz rel-1948-otoole'],
  ['The two couples became joint tenants, a form of shared ownership. If one died, the survivors would inherit that person’s share automatically.','census-1950 news-1948-11-10'],
  ['All four grantors conveyed the property to Leonard and Ruth Whitten as joint tenants.'],
  ['Leonard conveyed his interest to Ruth. She held the property alone until 1977.','wd-1977'],
  ['Ruth sold to the collective for $18,000. The Whittens lent the group $16,000. Just before the 1979 sale, Leonard also signed his own deed to the collective.','dot-1977-whitten wd-1979-leonard-whitten'],
  ['Judy Wells and Karen Cravens borrowed $39,900 from First Federal to buy the house from Womanswork for $49,900.','wd-1979-leonard-whitten dot-1979-firstfed'],
  ['Cravens conveyed her interest to Wells. The 1984 filing corrected the acknowledgment on this same deed. That morning Wells borrowed $38,200 from Manufacturers Hanover.','index-wells dot-1984'],
  ['First Federal foreclosed on Wells and Cravens’s 1979 loan. Wells’s 1984 lender, now called American General, paid $40,277.05 to take First Federal’s place as the buyer. The public trustee gave American General the deed.','redemption-1989 cert-1989 swd-1989 ned-1989 dot-1984'],
  ['American General conveyed the property to Randall Wigman for $53,000. His estate later handled the sale.','prd-2002'],
  ['Frances Moreno, personal representative of Wigman’s estate, conveyed the house for $150,000. The Burkes’ rental project later received historic tax credit approval.','letters-2002-wigman htc-2006'],
  ['The Burkes sold to the Gansers for $445,000.'],
  ['Both Gansers signed. Elizabeth appears on both sides of this instrument, now holding with Andrew Lockman.'],
  ['Ganser and Lockman conveyed to two joint tenants for $950,000.']
];
if(window.ARCHIVE.chain.length!==notes.length)throw new Error('Update the title annotations to match chain.yaml');
const ranks=window.ARCHIVE.chain.map(([date,owners,ref],i)=>{
  const [story,extra]=notes[i];
  const nodes=owners.map(name=>({name}));
  // Parties with an interest other than title to 152 (pink boxes).
  const related=(name,role,unlinked=false)=>nodes.push({name,role,unlinked});
  if(i===1)related('Pedro Pineda','Warrant only',true); // The warrant did not come from the Fort Wise treaty.
  if(i===8)related('Sarah A. Hynes','No. 156 · corner');
  if(i===13){
    nodes[0].name='Mary E. Mullen';
    related('Thomas William Mullen','Beneficiary');
  }
  // The July deed in lieu preceded the September trustee’s deed of record.
  if(i===26)date=window.ARCHIVE.trusteeDate;
  return {i,owners,date:date||({0:'1851',4:'1876-11-22',10:'By 1899'})[i],
    kind:instruments[i][0].split(' · ')[0],story,nodes,
    refs:[ref,...(extra||'').split(' ')].filter(Boolean)};
});
// An owner who joins during an ownership, with no recorded conveyance, gets a box without a line in.
for(const [f,h] of Object.entries(during)){
  for(const {name} of ranks[f].nodes){
    if(!ranks[h].nodes.some(node=>node.name===name))ranks[h].nodes.push({name,unlinked:true});
  }
}
// An owner who joins by a deed inside the row gets a box with a line from that deed.
for(const [c,{row}] of Object.entries(changes)){
  for(const {name} of ranks[c].nodes){
    if(!ranks[row].nodes.some(node=>node.name===name))ranks[row].nodes.push({name,via:+c});
  }
}
const partsOf=h=>[h,...Object.keys(within).map(Number).filter(f=>within[f]===h)];

function titleRefs({refs,i}){
  return refs.concat((securities[i]||[]).flatMap(row=>row[2].split(' ')));
}
window.ownershipSources=()=>new Set(['cpi-us','cpi-history',...ranks.flatMap(titleRefs)]);
function titlePrices(rows){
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
  for(const i of rows){
    const {date,story}=ranks[i],year=date.match(/\d{4}/)[0];
    collect(instruments[i][0],year);
    collect(story,year,({14:{2000:1926,1000:1934},25:{38200:1984}})[i]);
    for(const [label] of securities[i]||[])collect(label,label.slice(0,4));
  }
  return [...amounts.values()];
}
function renderHistory(host,index){
  host.innerHTML=`<div class="scrollgraph" role="region" aria-label="Chain of title">
      <div class="chainChart"></div>
    </div>
    <aside class="docket"><div class="details"></div></aside>`;
  const chart=host.querySelector('.chainChart'),scroll=host.querySelector('.scrollgraph');
  const sheet=host.querySelector('.docket'),detail=sheet.querySelector('.details');
  function pick(i,move=true,j=null){
    // A record made during an ownership opens that ownership.
    if(i in within)i=within[i];
    let parts=partsOf(i);
    chart.querySelectorAll('[aria-pressed]').forEach(el=>el.removeAttribute('aria-pressed'));
    chart.querySelectorAll('[data-row="'+i+'"]').forEach(el=>el.setAttribute('aria-pressed','true'));
    const {nodes}=ranks[i];
    const shown=j===null?nodes.filter(n=>!n.role):[nodes[j]];
    const joined=j!==null&&(nodes[j].unlinked||nodes[j].via!=null)?parts.find(k=>k!==i&&ranks[k].nodes.some(n=>n.name===nodes[j].name)):null;
    if(joined!=null)parts=[joined,...parts.filter(k=>k!==joined)];
    const head=parts[0];
    const part=k=>'<b>'+ranks[k].date+' · '+ranks[k].kind+'</b>'+(k===head?'<h3>'+escapeHTML(shown.map(n=>n.name).join(' & '))+'</h3>'+
      (joined!=null?'<div class="locator">'+escapeHTML(descriptions[i][j])+'</div>':'')+
      shown.filter(n=>people[i]?.[n.name]).map(n=>'<div class="locator">'+escapeHTML((shown.length>1?n.name+' · ':'')+people[i][n.name])+'</div>').join(''):'')+
      '<p>'+escapeHTML(ranks[k].story)+'</p>'+(instruments[k][1]?'<div class="locator">'+escapeHTML(instruments[k][1])+'</div>':'');
    detail.innerHTML=ornament+parts.map(part).join('');
    const visits=new Set(parts.map(k=>slides.find(s=>s.dataset.history?.split(' ').includes(String(k)))).filter(Boolean));
    for(const slide of visits){
      const back=action('Visit '+(/^[“"]/.test(slide.dataset.name)?slide.dataset.name:'“'+slide.dataset.name+'”')+' →',()=>{if(dialog.open)dialog.close();show(slides.indexOf(slide))},'link');
      detail.append(back);
    }
    const loans=parts.flatMap(k=>securities[k]||[]);
    if(loans.length){
      detail.insertAdjacentHTML('beforeend','<b>Loans and releases</b>');
      loans.forEach(([title,sub,ids])=>{
        const b=action(title,()=>read(ids),'finance');
        const note=document.createElement('span');note.textContent=sub;b.append(note);detail.append(b);
      });
    }
    const prices=titlePrices(parts);
    if(prices.length){
      const band=document.createElement('div');
      priceBand(band,prices);
      detail.append(band);
    }
    detail.insertAdjacentHTML('beforeend','<b>Records</b>');
    new Set(parts.flatMap(k=>ranks[k].refs)).forEach(id=>detail.append(sourceButton(id,()=>read(id))));
    sheet.scrollTop=0;
    // offsetTop and clientHeight use the same units even on a scaled slide.
    if(move)scroll.scrollTop=i===0?0:chart.querySelector('[aria-pressed]').parentElement.offsetTop-scroll.clientHeight*.46;
  }
  drawGraph(chart,(i,j)=>pick(i,false,j));
  pick(index);
}
