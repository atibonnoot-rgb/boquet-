const app = document.querySelector('#app')
const flowers = ['Orchid','Tulip','Dahlia','Anemone','Carnation','Zinnia','Ranunculus','Sunflower','Lily','Daisy','Peony','Rose']
const examples = [
  {title:'Morning meadow', f:[9,7,9,5,7,2,4], seed:64},
  {title:'Pressed in ink', f:[1,0,3,4,8,11], seed:24, mono:true},
  {title:'Evening blush', f:[10,11,1,10,6,2,4,5], seed:38}
]
const blank = () => ({f:[],seed:42,green:0,mono:false,to:'',msg:'',from:''})
let draft = blank(), page = 0, route = ''
const escapeText = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button = (text, action, secondary=false) => '<button data-action="'+action+'" class="'+(secondary?'secondary':'')+'">'+text+'</button>'
const artwork = (id,label) => '<canvas id="'+id+'" width="660" height="680" aria-label="'+escapeText(label)+'" role="img"></canvas>'
const print = label => '<figure class="print" style="margin:0">'+artwork('preview',label)+'<figcaption class="caption">'+escapeText(label)+'</figcaption></figure>'
function paint(id,b) {window.drawBouquet(document.getElementById(id),b.f,b.seed,b.green || 0,!!b.mono)}
function home(){
  app.innerHTML='<section class="hero"><div><h1>Flowers for<br><em>your person.</em></h1><p class="intro">Pick a handful of blooms, tuck in a little note, and send a bouquet to someone you love.</p><div class="actions"><a class="action" href="#build/color">Build a bouquet &nbsp; ↗</a><a class="action secondary" href="#build/mono">Build in black &amp; white</a></div></div>'+print('A bouquet of garden flowers')+'</section>'
  paint('preview',examples[2])
}
function field(label,key,limit,area=false){
  return '<label class="field">'+label+(area?'<textarea':'<input')+' data-field="'+key+'" maxlength="'+limit+'" '+(area?'>'+escapeText(draft[key])+'</textarea>':'value="'+escapeText(draft[key])+'">')+'</label>'
}
function builder(){
  const count=draft.f.length
  let panel=''
  if(page===0){
    panel='<h2>Choose your blooms.</h2><p class="muted">Pick 6–10 stems. Tap a flower to add another.</p><div class="picker">'+flowers.map((name,i)=>{
      const n=draft.f.filter(v=>v===i).length
      return '<button class="'+(n?'chosen':'')+'" data-add="'+i+'">'+name+'<span>'+ (n?n+' selected':'Add stem')+'</span></button>'
    }).join('')+'</div><p class="muted">'+count+' / 10 stems</p><div class="tray">'+[...new Set(draft.f)].map(i=>'<button data-remove="'+i+'" aria-label="Remove one '+flowers[i]+'">'+flowers[i]+' −</button>').join('')+'</div>'
  }else if(page===1){
    panel='<h2>Arrange your bouquet.</h2><p class="muted">Find a shape and a little greenery that feel right.</p><div class="actions">'+button('Shuffle arrangement','shuffle',true)+button('Change greenery','green',true)+'</div>'
  }else{
    panel='<h2>Write your card.</h2>'+field('Dear','to',60)+field('Your message','msg',500,true)+field('With love,','from',60)
  }
  app.innerHTML='<section class="studio"><div><p class="step">Bouquet studio &nbsp; / &nbsp; '+(page+1)+' of 3</p>'+panel+'<div class="actions">'+(page?button('Back','back',true):'')+button(page===2?'Finish bouquet':'Continue →','next')+'</div><p class="status" aria-live="polite"></p></div>'+print(draft.mono?'Black & white bouquet':'Your bouquet')+'</section>'
  paint('preview',draft)
}
function valid(b){return b && Array.isArray(b.f)&&b.f.length>=6&&b.f.length<=10&&b.f.every(i=>Number.isInteger(i)&&i>=0&&i<12)&&Number.isInteger(b.seed)&&['to','msg','from'].every(k=>b[k]===undefined||typeof b[k]==='string'&&b[k].length<=500)}
function saved(){try{const items=JSON.parse(localStorage.getItem('petal-post-garden'));return Array.isArray(items)?items.filter(valid):[]}catch{return []}}
const giftHash=b=>'#gift/'+encodeURIComponent(JSON.stringify(b))
function gift(b){
  app.innerHTML='<section class="studio"><div><p class="step">Petal Post</p><h2>'+escapeText(b.to?'Flowers for '+b.to+'.':'A bouquet for you.')+'</h2><p class="note">'+escapeText(b.msg||'')+'</p><p>'+escapeText(b.from?'With love, '+b.from:'')+'</p><div class="actions">'+button('Copy bouquet link','share')+'<a class="action secondary" href="#build/color">Make a bouquet</a></div><p class="status" aria-live="polite"></p></div>'+print(b.mono?'An ink bouquet':'Handpicked for you')+'</section>'
  paint('preview',b)
}
function garden(){
  const all=[...saved(),...examples]
  app.innerHTML='<section class="garden"><h2>The garden</h2><p class="muted">Bouquets saved on this device, alongside our studio arrangements.</p><div class="grid">'+all.map((b,i)=>'<a class="sample" href="'+escapeText(giftHash(b))+'">'+artwork('sample'+i,'Bouquet preview')+'<h3>'+escapeText(b.title||(b.to?'For '+b.to:'Garden bouquet'))+'</h3></a>').join('')+'</div><a href="#build/color" class="action">Build a bouquet</a></section>'
  all.forEach((b,i)=>paint('sample'+i,b))
}
function render(){
  const hash=location.hash
  if(hash==='#build/color'||hash==='#build/mono'){
    if(route!==hash){draft=blank();draft.mono=hash.endsWith('mono');page=0}
    builder()
  }else if(hash==='#garden'){garden()}
  else if(hash.startsWith('#gift/')){
    try{const b=JSON.parse(decodeURIComponent(hash.slice(6)));if(!valid(b))throw Error();gift(b)}
    catch{app.innerHTML='<section class="garden"><h2>This bouquet link is incomplete.</h2><p class="muted">Ask the sender for the full link.</p><a href="#">Return home</a></section>'}
  }else home()
  route=hash
}
const status=s=>{document.querySelector('.status').textContent=s}
app.addEventListener('input',e=>{if(e.target.dataset.field)draft[e.target.dataset.field]=e.target.value})
app.addEventListener('click',async e=>{
  const el=e.target.closest('button');if(!el)return
  if(el.dataset.add!==undefined){
    if(draft.f.length>=10){status('Your bouquet has 10 stems. Remove a stem to add another.');return}
    draft.f.push(Number(el.dataset.add));builder();return
  }
  if(el.dataset.remove!==undefined){draft.f.splice(draft.f.indexOf(Number(el.dataset.remove)),1);builder();return}
  switch(el.dataset.action){
    case 'next':
      if(draft.f.length<6){status('Choose at least 6 stems to continue.');return}
      if(page===2){
        try{localStorage.setItem('petal-post-garden',JSON.stringify([draft,...saved()].slice(0,40)))}catch{}
        location.hash=giftHash(draft);return
      }
      page++;builder();break
    case 'back':page--;builder();break
    case 'shuffle':draft.seed=Math.floor(Math.random()*100000);builder();break
    case 'green':draft.green=(draft.green+1)%3;builder();break
    case 'share':
      if(location.protocol==='file:'){status('Share links work once this site is hosted online.');return}
      try{await navigator.clipboard.writeText(location.href);status('Bouquet link copied.')}
      catch{status('Copy the bouquet link below.');const input=document.createElement('input');input.className='share';input.readOnly=true;input.value=location.href;document.querySelector('.status').after(input);input.select()}
  }
})
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)})
render()
