// Sahil Tailor - dukaan ka hisaab. Data is phone ke browser (localStorage) mein rehta hai.
const SHOP='Sahil Tailor';
const GARMENTS={'Shirt':['Lambai','Chhati','Pet','Kandha','Bahi lambai','Gala','Kaff'],'Pant':['Lambai','Kamar','Seat','Jaangh','Ghutna','Mohri'],'Kurta pajama':['Kurta lambai','Chhati','Kamar','Kandha','Bahi lambai','Gala','Pajama lambai','Pajama kamar','Pajama mohri'],'Pathani suit':['Kameez lambai','Chhati','Kamar','Kandha','Bahi lambai','Gala','Salwar lambai','Salwar kamar','Salwar mohri'],'Dusra':['Naap 1','Naap 2','Naap 3','Naap 4']};
const GNAMES=Object.keys(GARMENTS);
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Save nahi hua: '+e.message)}}
};
let customers=store.get('customers.v1',[]);
let ledger=store.get('ledger.v1',[]);
let daily=store.get('daily.v1',[]);
let ownerPin=store.get('ownerpin.v1','1234');
// ephemeral UI state
let open=false,bad=false,sec='Customer',q='',selId='',g=GNAMES[0],confirm='',cardUrl='',shareMsg='',lk='u',msg='';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=s=>parseFloat(String(s||'').replace(/[^0-9.]/g,''))||0;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=iso(new Date()), tomorrow=iso(new Date(Date.now()+864e5));
const fmtD=d=>{const p=d.split('-');return p.length===3?(+p[2])+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p[1]-1]:d};
const wa=(p,m)=>'https://wa.me/91'+String(p).replace(/\D/g,'').slice(-10)+'?text='+encodeURIComponent(m);
const blank=()=>({naap:{},delivery:'',note:'',date:'',total:'',advance:'',design:''});
const baaki=en=>Math.max(0,num(en.total)-num(en.advance));
const bal=cid=>ledger.filter(l=>l.cid===cid).reduce((s,l)=>s+(l.k==='u'?l.a:-l.a),0);
const save=()=>{store.set('customers.v1',customers);store.set('ledger.v1',ledger);store.set('daily.v1',daily)};
const cust=id=>customers.find(c=>c.id===id);

function dueList(){const out=[];customers.forEach(c=>Object.keys(c.entries).forEach(gn=>{const d=c.entries[gn].delivery;if(d===today||d===tomorrow)out.push({who:c.name,what:gn,when:d===today?'Aaj':'Kal'})}));return out}
const totalUdhar=()=>ledger.reduce((s,l)=>s+(l.k==='u'?l.a:-l.a),0);
const todayPaisa=()=>daily.filter(d=>d.d===today).reduce((s,d)=>s+d.p,0);
const todayKapde=()=>daily.filter(d=>d.d===today).reduce((s,d)=>s+d.w,0);

// ---------- actions ----------
window.act=function(name,ev){
  const el=ev&&ev.target;
  if(name==='unlock'){const v=$('#pin').value.trim();if(v===ownerPin){open=true}else{bad=true}}
  if(name==='sec'){sec=el.dataset.v;selId='';confirm='';cardUrl='';msg=''}
  if(name==='sel'){selId=el.dataset.id;confirm='';cardUrl=''}
  if(name==='garment'){g=el.dataset.v;cardUrl=''}
  if(name==='addCust'){const n=$('#nn-name').value.trim(),p=$('#nn-phone').value.trim();if(!n)return;const id='c'+Date.now();customers.push({id,name:n,phone:p,note:'',entries:{}});selId=id;save()}
  if(name==='delCust'){if(confirm!=='del'){confirm='del'}else{customers=customers.filter(x=>x.id!==selId);ledger=ledger.filter(l=>l.cid!==selId);selId='';confirm='';save()}}
  if(name==='design'){const c=cust(selId);if(!c)return;const e=Object.assign(blank(),c.entries[g]||{});e.design=e.design===el.dataset.v?'':el.dataset.v;c.entries[g]=e;save();render();return}
  if(name==='deli'){const c=cust(selId);if(!c)return;const e=Object.assign(blank(),c.entries[g]||{});e.delivery=el.dataset.v;c.entries[g]=e;save();render();return}
  if(name==='saveEntry'){const c=cust(selId);if(!c)return;const e=Object.assign(blank(),c.entries[g]||{});GARMENTS[g].forEach(f=>{e.naap[f]=($('#np-'+CSS.escape(f))||{}).value||''});e.date=$('#en-date').value;e.delivery=$('#en-delivery').value;e.total=$('#en-total').value;e.advance=$('#en-advance').value;e.note=$('#en-note').value;c.entries[g]=e;save();msg='Naap save ho gaya.'}
  if(name==='card'){makeCard()}
  if(name==='ledger'){const a=num($('#ld-amt').value);if(a<=0)return;ledger.push({id:'l'+Date.now(),cid:selId,k:lk==='j'?'j':'u',a,d:today,n:$('#ld-note').value.trim().slice(0,40)});save()}
  if(name==='lk'){lk=el.dataset.v}
  if(name==='delLedger'){if(confirm!=='led'){confirm='led'}else{const mine=ledger.filter(l=>l.cid===selId);const last=mine[mine.length-1];if(last)ledger=ledger.filter(l=>l.id!==last.id);confirm='';save()}}
  if(name==='day'){const w=num($('#dy-w').value),p=num($('#dy-p').value);if(w<=0&&p<=0)return;daily.push({id:'d'+Date.now(),d:today,w,p,n:$('#dy-n').value.trim().slice(0,40)});save()}
  if(name==='delDay'){if(confirm!=='day'){confirm='day'}else{const last=daily[daily.length-1];if(last)daily=daily.filter(d=>d.id!==last.id);confirm='';save()}}
  if(name==='copyBackup'){const t=JSON.stringify({v:1,customers,ledger,daily});navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>msg='Backup copy ho gaya. WhatsApp par khud ko bhej kar rakh lijiye.',()=>msg='Copy nahi hua. Neeche box se select karke copy kijiye.');render();return}
  if(name==='dlBackup'){const t=JSON.stringify({v:1,customers,ledger,daily});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='sahil-tailor-backup-'+today+'.json';a.click()}
  if(name==='restore'){if(confirm!=='rs'){if($('#bk-paste').value.trim())confirm='rs';else msg='Pehle backup paste kijiye ya file chuniye.'}else{try{const o=JSON.parse($('#bk-paste').value.trim());if(!Array.isArray(o.customers)||!Array.isArray(o.ledger)||!Array.isArray(o.daily))throw 0;customers=o.customers;ledger=o.ledger;daily=o.daily;save();selId='';msg='Restore ho gaya: '+customers.length+' customer.'}catch(e){msg='Yeh sahi backup nahi hai. Poora text copy karke paste kijiye.'}confirm=''}}
  if(name==='restoreFile'){const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#bk-paste').value=r.result;confirm='rs';render()};r.readAsText(f);return}
  if(name==='import'){const t=$('#imp-text').value;const line=t.split(/\r?\n/).find(l=>l.startsWith('NAAP|'));
    if(!line){msg='Poora WhatsApp message paste kijiye (NAAP| wali line chahiye).';render();return}
    const p=line.split('|');const nm=(p[1]||'').trim(),ph=(p[2]||'').trim(),gn=(p[3]||'').trim();
    if(!nm||!GNAMES.includes(gn)){msg='Message samajh nahi aaya. Poora message paste kijiye.';render();return}
    let c=customers.find(x=>x.name.toLowerCase()===nm.toLowerCase()&&(ph===''||x.phone===ph));
    if(!c){c={id:'c'+Date.now(),name:nm,phone:ph,note:'',entries:{}};customers.push(c)}
    const e=Object.assign(blank(),c.entries[gn]||{});
    (p[4]||'').split(';').forEach(pair=>{const i=pair.indexOf('=');if(i>0){const f=pair.slice(0,i).trim(),v=pair.slice(i+1).trim();if(GARMENTS[gn].includes(f))e.naap[f]=v}});
    if(p[5]&&p[5].trim()){const d5=p[5].trim();if(/^\d{4}-\d{2}-\d{2}$/.test(d5))e.delivery=d5;else e.note=('Delivery: '+d5+(p[6]?' | ':'')).slice(0,60)}
    if(p[6]&&p[6].trim())e.note=(e.note?e.note:'')+p[6].trim().slice(0,60);
    if(!e.date)e.date=today;
    c.entries[gn]=e;save();selId=c.id;g=gn;msg='Naap save ho gaya: '+nm+' ka '+gn+'.';render();return}
  if(name==='pin'){const v=$('#npin').value.trim();if(v.length>=4){ownerPin=v;store.set('ownerpin.v1',v);msg='PIN badal gaya.'}else msg='PIN kam se kam 4 number ka ho.'}
  render();
};
window.oninputEntry=function(){/* naap inputs save on Save button only */};

// ---------- views ----------
function vPin(){
  return '<div class="lbl">Sirf maalik ke liye</div><h2>Owner area</h2>'+
  '<p class="note">Customer ka naap, udhar aur hisaab sirf PIN se khulta hai. Pehli baar ka PIN 1234 hai, andar jaakar badal lijiye.</p>'+
  '<label>PIN</label><input id="pin" type="password" inputmode="numeric">'+
  '<div class="btnrow"><button class="pri" onclick="act(\'unlock\',event)">Kholiye</button></div>'+
  (bad?'<div class="warn">PIN galat hai. Dobara try kijiye.</div>':'');
}
function vHead(){
  const due=dueList();
  return '<div class="lbl">Delivery</div><h2>Aaj aur kal ki delivery</h2>'+
  (due.length?due.map(d=>'<div class="row"><span><b>'+esc(d.who)+'</b><br><span class="note">'+esc(d.what)+'</span></span><b>'+d.when+'</b></div>').join(''):'<p class="note">Aaj ya kal koi delivery nahi hai.</p>')+
  '<div class="row"><span>Total udhar baaki</span><b>Rs '+totalUdhar()+'</b></div>'+
  '<div class="row"><span>Aaj paisa mila</span><b>Rs '+todayPaisa()+'</b></div>'+
  '<div class="lbl">Kya kholna hai</div><div class="chips">'+['Customer','Udhar','Hisaab','Backup'].map(s=>'<button class="'+(sec===s?'on':'')+'" data-v="'+s+'" onclick="act(\'sec\',event)">'+s+'</button>').join('')+'</div>';
}
function vCustomer(){
  const ql=q.toLowerCase();
  const shown=customers.filter(c=>!q||c.name.toLowerCase().includes(ql)||c.phone.includes(q));
  let h='<div class="lbl">Customers</div><h2>Saare customer ('+customers.length+')</h2>'+(msg?'<div class="warn">'+esc(msg)+'</div>':'')+
  '<input placeholder="Naam ya number se dhundhiye" value="'+esc(q)+'" oninput="q=this.value;renderList()"><span id="cust-list">'+
  (customers.length===0?'<p class="note">Abhi koi customer nahi hai. Neeche se naya customer jodiye.</p>':
   shown.map(custRow).join(''))+'</span>';
  const c=cust(selId);
  if(c){
    const e=Object.assign(blank(),c.entries[g]||{});
    h+='<h3>'+esc(c.name)+'</h3>'+
    '<div class="chips">'+GNAMES.map(n=>'<button class="'+(g===n?'on':'')+'" data-v="'+n+'" onclick="act(\'garment\',event)">'+n+'</button>').join('')+'</div>'+
    '<div class="card"><b>'+g+'</b>'+
    GARMENTS[g].map(f=>'<label>'+f+' (inch)</label><input id="np-'+f+'" inputmode="decimal" value="'+esc(e.naap[f]||'')+'">').join('')+
    '<label>Order date</label><input id="en-date" type="date" value="'+esc(e.date)+'">'+
    '<div class="lbl">Delivery</div><div class="chips">'+[['Aaj',today],['Kal',tomorrow],['Parson',iso(new Date(Date.now()+2*864e5))],['5 din baad',iso(new Date(Date.now()+5*864e5))]].map(d=>'<button class="'+(e.delivery===d[1]?'on':'')+'" data-v="'+d[1]+'" onclick="act(\'deli\',event)">'+d[0]+'</button>').join('')+'</div>'+
    '<input id="en-delivery" type="date" value="'+esc(e.delivery)+'">'+
    '<label>Total (Rs)</label><input id="en-total" inputmode="numeric" value="'+esc(e.total)+'">'+
    '<label>Advance (Rs)</label><input id="en-advance" inputmode="numeric" value="'+esc(e.advance)+'">'+
    '<div class="row"><span>Baaki</span><b>Rs '+baaki(e)+'</b></div>'+
    '<label>Note</label><input id="en-note" value="'+esc(e.note)+'">'+
    '<div class="btnrow"><button class="pri" onclick="act(\'saveEntry\',event)">Naap save kijiye</button></div></div>'+
    '<div class="lbl">Pasand ka design</div><div class="grid">'+[1,2,3,4,5,6,7,8].map(i=>'<button class="'+(e.design===String(i)?'on':'')+'" data-v="'+i+'" aria-label="Design '+i+'" onclick="act(\'design\',event)"><img src="g'+i+'.jpg" alt="Design '+i+'"><span>'+i+'</span></button>').join('')+'</div>'+
    '<p class="note">Yeh sample photos hain. Customer ki apni photo yahan save nahi hoti, woh WhatsApp chat mein rakhiye.</p>'+
    '<div class="btnrow"><button onclick="act(\'card\',event)">Naap card banaiye</button>'+
    (c.phone?'<a class="btn" href="'+wa(c.phone,naapText(c,g,e))+'">Naap WhatsApp par bhejiye</a>':'')+
    (c.phone?'<a class="btn pri" href="'+wa(c.phone,'Namaste '+c.name+' ji, aapka '+g+' ready hai. Dukaan subah 7:30 se shaam 6:30 baje tak khuli hai. Dhanyavaad, '+SHOP+'.')+'">Ready message bhejiye</a>':'')+'</div>'+
    (cardUrl?'<img class="mimg" src="'+cardUrl+'" alt="Naap card"><div class="btnrow"><a class="btn pri" href="'+cardUrl+'" download="naap-card-'+esc(c.name)+'.png">Card download kijiye</a><button onclick="shareCard()">Phone se share kijiye</button></div><p class="note">'+esc(shareMsg||'Card ko dabake rakh ke save ya share bhi kar sakte hain.')+'</p>':'')+
    '<div class="btnrow">'+(confirm!=='del'?'<button class="ghost" onclick="act(\'delCust\',event)">Customer hataiye</button>':'<button class="pri" onclick="act(\'delCust\',event)">Pakka hataiye? Dobara dabaiye</button>')+'</div>';
  }
  h+='<div class="lbl">WhatsApp se aaya naap</div><h2>Naap import kijiye</h2>'+
  '<p class="note">Customer ne site se jo naap message bheja hai, woh poora WhatsApp message yahan paste kijiye. Naam aur naap apne aap save ho jayega.</p>'+
  '<textarea id="imp-text" rows="4" placeholder="WhatsApp message yahan paste kijiye"></textarea>'+
  '<div class="btnrow"><button class="pri" onclick="act(\'import\',event)">Naap save kijiye</button></div>'+
  '<div class="lbl">Naya customer</div><h2>Customer jodiye</h2>'+
  '<label>Naam</label><input id="nn-name"><label>Mobile number</label><input id="nn-phone" inputmode="numeric">'+
  '<div class="btnrow"><button class="pri" onclick="act(\'addCust\',event)">Customer jodiye</button></div>'+
  '<div class="lbl">WhatsApp</div><h2>Customer ko message bhejiye</h2>'+
  '<p class="note">Kapde ready hain: upar se customer kholiye, kapda chuniye, wahan Ready message bhejiye button milega.</p>'+
  '<label>Naya kapda silwao - mobile number</label><input id="promo" inputmode="numeric">'+
  '<div class="btnrow"><button class="pri" onclick="promoSend()">Naya kapda silwao message bhejiye</button></div>'+
  '<p class="note">Button dabane par WhatsApp khulta hai. Bhejna aap ke haath mein hai, apne aap kuch nahi jaata.</p>';
  return h;
}
function custRow(c){return '<button class="row" data-id="'+c.id+'" onclick="act(\'sel\',event)"><span><b>'+esc(c.name)+'</b><br><span class="note">'+esc(c.phone||'')+'</span></span><b>'+Object.keys(c.entries).length+' naap</b></button>'}
function renderList(){
  const ql=q.toLowerCase();
  const shown=customers.filter(c=>!q||c.name.toLowerCase().includes(ql)||c.phone.includes(q));
  const el=document.getElementById('cust-list');
  if(el)el.innerHTML=customers.length===0?'<p class="note">Abhi koi customer nahi hai. Neeche se naya customer jodiye.</p>':shown.map(custRow).join('');
}
function naapText(c,g,e){
  const parts=GARMENTS[g].filter(f=>e.naap[f]).map(f=>f+' '+e.naap[f]).join(', ');
  return 'Namaste '+c.name+' ji, aapke '+g+' ka naap (inch): '+parts+'.'+(e.delivery?' Delivery: '+fmtD(e.delivery)+'.':'')+(baaki(e)?' Baaki paisa: Rs '+baaki(e)+'.':'')+' '+SHOP+'.';
}

function vUdhar(){
  const rows=customers.map(c=>({c,b:bal(c.id)})).sort((a,b)=>b.b-a.b);
  let h='<div class="lbl">Udhar</div><h2>Total baaki Rs '+totalUdhar()+'</h2>'+
  (customers.length===0?'<p class="note">Pehle Customer mein customer jodiye.</p>':
   rows.map(r=>'<button class="row" data-id="'+r.c.id+'" onclick="act(\'sel\',event)"><span><b>'+esc(r.c.name)+'</b><br><span class="note">'+esc(r.c.phone||'')+'</span></span><b>'+(r.b>0?'Rs '+r.b+' baaki':r.b<0?'Rs '+(-r.b)+' advance':'Hisaab saaf')+'</b></button>').join('')+
   '<p class="note">Sabse zyada udhar wale upar hain. Yeh udhar naap wale total/advance se alag hai.</p>');
  const c=cust(selId);
  if(c){
    const mine=ledger.filter(l=>l.cid===c.id);
    h+='<h3>'+esc(c.name)+' - Baaki Rs '+bal(c.id)+'</h3>'+
    '<div class="chips"><button class="'+(lk==='u'?'on':'')+'" data-v="u" onclick="act(\'lk\',event)">Udhar diya</button><button class="'+(lk==='j'?'on':'')+'" data-v="j" onclick="act(\'lk\',event)">Paisa mila (jama)</button></div>'+
    '<label>Rupaye</label><input id="ld-amt" inputmode="numeric"><label>Note</label><input id="ld-note">'+
    '<div class="btnrow"><button class="pri" onclick="act(\'ledger\',event)">Entry jodiye</button>'+
    ((bal(c.id)>0&&c.phone)?'<a class="btn" href="'+wa(c.phone,'Namaste '+c.name+' ji, '+SHOP+' mein aapka Rs '+bal(c.id)+' baaki hai. Jab suvidha ho de dijiye. Dhanyavaad.')+'">Yaad dilao (WhatsApp)</a>':'')+'</div>'+
    mine.slice().reverse().map(l=>'<div class="row"><span><b>'+(l.k==='u'?'Udhar':'Jama')+'</b><br><span class="note">'+fmtD(l.d)+(l.n?' | '+esc(l.n):'')+'</span></span><b>Rs '+l.a+'</b></div>').join('')+
    (mine.length?'<div class="btnrow">'+(confirm!=='led'?'<button class="ghost" onclick="act(\'delLedger\',event)">Aakhri entry hataiye</button>':'<button class="pri" onclick="act(\'delLedger\',event)">Pakka hataiye? Dobara dabaiye</button>')+'</div>':'');
  }
  return h;
}
function vHisaab(){
  const t=daily.filter(d=>d.d===today);
  const past=daily.filter(d=>d.d!==today).slice(-7).reverse();
  return '<div class="lbl">Roz ka hisaab</div><h2>Aaj ka hisaab</h2>'+
  '<div class="row"><span>Aaj kaam aaya</span><b>'+todayKapde()+' kapde</b></div>'+
  '<div class="row"><span>Aaj paisa mila</span><b>Rs '+todayPaisa()+'</b></div>'+
  '<label>Kitne kapde aaye</label><input id="dy-w" inputmode="numeric">'+
  '<label>Paisa mila (Rs)</label><input id="dy-p" inputmode="numeric">'+
  '<label>Note (jaise naam, kaam)</label><input id="dy-n">'+
  '<div class="btnrow"><button class="pri" onclick="act(\'day\',event)">Hisaab mein jodiye</button></div>'+
  t.map(d=>'<div class="row"><span><b>'+esc(d.n||'Entry')+'</b><br><span class="note">'+d.w+' kapde</span></span><b>Rs '+d.p+'</b></div>').join('')+
  (daily.length?'<div class="btnrow">'+(confirm!=='day'?'<button class="ghost" onclick="act(\'delDay\',event)">Aakhri entry hataiye</button>':'<button class="pri" onclick="act(\'delDay\',event)">Pakka hataiye? Dobara dabaiye</button>')+'</div>':'')+
  '<h3>Pichle 7 din</h3>'+(past.length?past.map(d=>'<div class="row"><span><b>'+fmtD(d.d)+'</b><br><span class="note">'+d.w+' kapde'+(d.n?' | '+esc(d.n):'')+'</span></span><b>Rs '+d.p+'</b></div>').join(''):'<p class="note">Pichle dinon ki koi entry nahi.</p>');
}
function vBackup(){
  const used=JSON.stringify({customers,ledger,daily}).length;
  return '<div class="lbl">Backup</div><h2>Data ka backup aur restore</h2>'+
  '<div class="warn"><b>Zaroori:</b> Data sirf is phone ke is browser mein rehta hai, kisi server par nahi. Browser ka data saaf karne ya naya phone lene par sab chala jayega. Isliye roz backup download ya copy karke WhatsApp par khud ko bhej dijiye.</div>'+
  '<div class="row"><span>Customer</span><b>'+customers.length+'</b></div>'+
  '<div class="row"><span>Backup ka size</span><b>'+Math.round(used/1024)+' KB</b></div>'+
  '<div class="btnrow"><button class="pri" onclick="act(\'dlBackup\',event)">Backup download kijiye</button><button onclick="act(\'copyBackup\',event)">Backup copy kijiye</button></div>'+
  '<div class="lbl">Restore</div><p class="note">Backup ka text yahan paste kijiye, ya backup ki file chuniye. Isse abhi ka data badal jayega.</p>'+
  '<textarea id="bk-paste" rows="4" placeholder="Backup yahan paste kijiye"></textarea>'+
  '<input type="file" accept=".json,application/json" onchange="act(\'restoreFile\',event)">'+
  '<div class="btnrow">'+(confirm!=='rs'?'<button onclick="act(\'restore\',event)">Restore kijiye</button>':'<button class="pri" onclick="act(\'restore\',event)">Pakka restore? Dobara dabaiye</button>')+'</div>'+
  '<div class="lbl">PIN</div><h2>PIN badliye</h2>'+
  '<label>Naya PIN (4 ya zyada number)</label><input id="npin" inputmode="numeric">'+
  '<div class="btnrow"><button onclick="act(\'pin\',event)">PIN badliye</button></div>'+
  (msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function makeCard(){
  const c=cust(selId);if(!c)return;const e=Object.assign(blank(),c.entries[g]||{});
  const cv=document.createElement('canvas');cv.width=800;cv.height=1000;const x=cv.getContext('2d');
  x.fillStyle='#fff8ec';x.fillRect(0,0,800,1000);
  x.strokeStyle='#8e2a4a';x.lineWidth=10;x.strokeRect(18,18,764,964);
  x.fillStyle='#8e2a4a';x.textAlign='center';
  x.font='italic bold 64px Georgia,serif';x.fillText(SHOP,400,110);
  x.font='26px Arial';x.fillText('Naap card | Mammar khera | 78499 24629',400,160);
  x.font='bold 36px Arial';x.fillText(c.name+(c.phone?' | '+c.phone:''),400,220);
  x.textAlign='left';x.fillStyle='#3b1f26';
  x.font='bold 30px Arial';x.fillText(g,60,290);
  let y=340;x.font='28px Arial';
  GARMENTS[g].forEach(f=>{if(e.naap[f]){x.textAlign='left';x.fillText(f,60,y);x.textAlign='right';x.fillText(e.naap[f]+' inch',740,y);y+=48}});
  x.textAlign='left';
  if(e.delivery){x.fillText('Delivery',60,y);x.textAlign='right';x.fillText(fmtD(e.delivery),740,y);y+=48;x.textAlign='left'}
  if(e.design){x.fillText('Design',60,y);x.textAlign='right';x.fillText('Number '+e.design,740,y);y+=48;x.textAlign='left'}
  if(num(e.total)||num(e.advance)){x.fillText('Total / Advance',60,y);x.textAlign='right';x.fillText('Rs '+num(e.total)+' / Rs '+num(e.advance),740,y);y+=48;x.textAlign='left';x.fillText('Baaki',60,y);x.textAlign='right';x.fillText('Rs '+baaki(e),740,y)}
  cardUrl=cv.toDataURL('image/png');shareMsg='';render();
}
function shareCard(){
  if(!cardUrl)return;
  fetch(cardUrl).then(r=>r.blob()).then(b=>{
    const f=new File([b],'naap-card.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Naap card'}).catch(()=>{})}
    else{shareMsg='Is phone par seedha share nahi ho raha. Card download karke WhatsApp par bhejiye.';render()}
  });
}
function promoSend(){
  const v=$('#promo').value.replace(/\D/g,'');
  if(v.length<10){alert('10 digit ka mobile number likhiye.');return}
  window.open(wa(v,'Namaste! '+SHOP+', Mammar khera. Naya kapda silwana ho - shirt Rs 300, pant Rs 400, kurta pajama Rs 700, pant shirt combo Rs 700, pathani suit Rs 600 - to aaiye. Dukaan subah 7:30 se shaam 6:30 baje tak khuli hai.'),'_blank');
}
function render(){
  const app=$('#app');
  if(!open){app.innerHTML=vPin();return}
  let body='';
  if(sec==='Customer')body=vCustomer();
  else if(sec==='Udhar')body=vUdhar();
  else if(sec==='Hisaab')body=vHisaab();
  else body=vBackup();
  app.innerHTML=vHead()+body;
}
render();
