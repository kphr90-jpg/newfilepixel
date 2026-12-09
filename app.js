const paths={
 search:'<circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 4 4"/>',
 heart:'<path d="M20.8 8.8c0 4.2-8.8 9.3-8.8 9.3s-8.8-5.1-8.8-9.3A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.8 1.8Z"/>',
 bag:'<path d="M5 7h14l2 14H3L5 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
 user:'<circle cx="12" cy="7" r="3.5"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
 arrow:'<path d="M3 12h17m-7-6 6 6-6 6"/>',
 moon:'<path d="M20.5 13.2A8.7 8.7 0 0 1 10.8 3.5a9 9 0 1 0 9.7 9.7Z"/>',
 truck:'<path d="M2 5h12v12H2V5Zm12 4h4l4 4v4h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 sparkle:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z"/>',
 shield:'<path d="M12 22s8-3 8-10V6l-8-4-8 4v6c0 7 8 10 8 10Z"/><path d="m8 12 3 3 5-6"/>',
 box:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10L3 7m9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
 car:'<path d="m4 11 2-6h12l2 6m-16 0h16l2 3v5H2v-5l2-3ZM5 15h2m10 0h2M4 19v2m16-2v2"/>',
 game:'<path d="M6 7h12a3 3 0 0 1 3 2l1 6a3 3 0 0 1-5 3l-2-2H9l-2 2a3 3 0 0 1-5-3l1-6a3 3 0 0 1 3-2Zm1 3v5m-2.5-2.5h5m6-1h.1m3 2h.1"/>',
 music:'<path d="M9 18V5l11-3v13M9 9l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
 frame:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
 chat:'<path d="M21 11.5A9 9 0 0 1 8 20l-5 1 1-5a9 9 0 1 1 17-4.5Z"/><path d="M8 12h8"/>',
 home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3V10Z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.frame)+'</svg>';
const app=document.querySelector('#app'), dialog=document.querySelector('#dialog'), intro=document.querySelector('#intro');
const tu={Home:'முகப்பு',Shop:'கடை',Collections:'தொகுப்புகள்',Offers:'சலுகைகள்',Wishlist:'விருப்பப்பட்டியல்',Bag:'கூடை',Account:'கணக்கு','Shop posters':'போஸ்டர்களை வாங்க','Explore collections':'தொகுப்புகளைப் பார்க்க','Shop by category':'வகைப்படி வாங்க','Trending now':'பிரபலமானவை','All posters':'அனைத்து போஸ்டர்களும்','Search posters…':'போஸ்டர்களைத் தேடுங்கள்…','Add to bag':'கூடையில் சேர்','Buy now':'இப்போதே வாங்கு','Your bag':'உங்கள் கூடை','Support':'உதவி','Sign in':'உள்நுழைக','Enter storefront':'கடைக்குள் நுழைக','Skip intro':'அறிமுகத்தைத் தவிர்','My orders':'எனது ஆர்டர்கள்','Continue shopping':'வாங்குவதைத் தொடர','New arrivals':'புதிய வரவுகள்','Featured prints':'சிறப்புப் போஸ்டர்கள்','Search results':'தேடல் முடிவுகள்','Checkout':'வாங்கி முடிக்க','Free delivery':'இலவச விநியோகம்','Premium print quality':'தரமான அச்சு','Secure checkout':'பாதுகாப்பான கட்டணம்','Careful packaging':'பாதுகாப்பான பேக்கிங்','Make your':'உங்கள் சுவர்களுக்கு','walls talk.':'உயிர் கொடுங்கள்.'};
let lang=localStorage.ppLang||'en';
const t=word=>lang==='ta'?(tu[word]||word):word;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const url=encodeURIComponent;
const rupee=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
const date=value=>new Date(value).toLocaleDateString('en-IN',{dateStyle:'medium'});
const storage=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
let boot, catalogue, account, settings, slide=0, notifyTimer, renderId=0, coupon='', orderAddress=0, ticketStream;
let state={cart:storage('pp-cart'),wishlist:storage('pp-wishlist'),recent:storage('pp-recent'),addresses:[]};
const steps=['Order placed','Order confirmed','Printing','Quality check','Packed','Shipped','Out for delivery','Delivered'];
const spotlight=['Movies','Anime','Cars & Bikes','Gaming','Music','Minimalist'];
const catIcons=['film','bolt','car','game','music','frame'];
const byId=id=>catalogue?.posters.find(p=>p.id===id);
const route=()=>new URL(location.href);
const image=(src,alt,attributes='')=>'<img src="'+esc(src)+'" alt="'+esc(alt)+'" '+attributes+'>';
const button=(label,action,cls='secondary',attributes='')=>'<button type="button" class="'+cls+'" data-action="'+esc(action)+'" '+attributes+'>'+label+'</button>';
const link=(label,href,cls='')=>'<a class="'+cls+'" href="'+esc(href)+'" data-route>'+label+'</a>';
const primary=(text,href)=>link(esc(t(text))+' '+icon('arrow'),href,'primary');
const formInput=(label,key,value='',attrs='')=>'<label>'+esc(label)+'<input name="'+key+'" value="'+esc(value)+'" '+attrs+'></label>';
const select=(label,key,options,current)=>'<label>'+esc(label)+'<select name="'+key+'">'+options.map(option=>'<option '+(option===current?'selected':'')+'>'+esc(option)+'</option>').join('')+'</select></label>';
const check=(label,key,checked=false,attrs='')=>'<label class="check"><input name="'+key+'" type="checkbox" '+(checked?'checked ':'')+attrs+'> '+esc(label)+'</label>';
const textarea=(label,key,value='',attrs='')=>'<label>'+esc(label)+'<textarea name="'+key+'" '+attrs+'>'+esc(value)+'</textarea></label>';
const picker=(label,key)=>'<label>'+label+'<input type="file" name="'+key+'" accept="image/png,image/jpeg,image/webp"></label>';
const submit=(label)=>'<button class="primary" type="submit">'+esc(t(label))+' '+icon('arrow')+'</button>';
const head=(tag,title,extra='')=>'<div class="heading"><div>'+(tag?'<div class="eyebrow">'+esc(tag)+'</div>':'')+'<h2>'+esc(t(title))+'</h2></div>'+extra+'</div>';
const empty=(message,action='')=>'<div class="empty">'+esc(message)+(action?'<br>'+action:'')+'</div>';
const page=content=>'<main id="main" class="wrap page">'+content+'</main>';
const go=(href,replace=false)=>{history[replace?'replaceState':'pushState']({},'',href); if(dialog.open)dialog.close(); scrollTo(0,0); render();};
function toast(message) {
 const node=document.querySelector('#toast');node.textContent=message;node.classList.add('show');
 clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>node.classList.remove('show'),3300);
}
async function api(path,data) {
 const options=data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};
 const response=await fetch('/api/'+path,options);
 const result=await response.json();
 if(!response.ok) throw Error(result.error||'Please try again.');
 return result;
}
function setBrand() {
 document.title=settings.name+' — Posters for every vibe';document.documentElement.lang=lang;
 document.documentElement.style.setProperty('--accent',settings.accent);
 document.querySelector('#intro img').src=settings.logo;
 document.querySelector('#intro h1').innerHTML=brandText(settings.name);
 document.querySelector('#enter').innerHTML=esc(t('Enter storefront'))+' <span>→</span>';
 document.querySelector('#skip').textContent=t('Skip intro');
}
function brandText(name) {
 const parts=name.split(' ');const last=parts.length>1?parts.pop():'';return esc(parts.join(' ').toUpperCase())+(last?' <em>'+esc(last.toUpperCase())+'</em>':'');
}
function brand() {
 return link(image(settings.logo,settings.name)+'<span><b>'+brandText(settings.name)+'</b><small>POSTERS FOR EVERY VIBE</small></span>','/','brand');
}
function openIntro() {
 intro.hidden=false;document.querySelector('#site').inert=true;document.body.style.overflow='hidden';
 document.querySelector('#enter').focus();
}
function closeIntro() {
 sessionStorage.ppIntro='1';intro.classList.add('leaving');
 setTimeout(()=>{intro.hidden=true;intro.classList.remove('leaving');document.querySelector('#site').inert=false;document.body.style.overflow='';const main=document.querySelector('#main');if(main){main.tabIndex=-1;main.focus({preventScroll:true});}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:490);
}
document.querySelector('#enter').onclick=closeIntro;
document.querySelector('#skip').onclick=closeIntro;
document.documentElement.dataset.theme=localStorage.ppTheme||'dark';
function header() {
 const count=state.cart.reduce((n,x)=>n+x.qty,0);
 const nav=[['Home','/'],['Shop','/shop'],['Collections','/collections'],['Offers','/offers']];
 return '<div class="topline"><div><span>✦</span> '+(boot.demo?'FREE SHIPPING ON ORDERS OVER '+rupee(settings.free):'POSTERS FOR EVERY VIBE')+' <span>✦</span></div></div><header class="header"><div class="mainnav wrap">'+brand()+'<nav class="navlinks" aria-label="Main navigation">'+nav.map(([name,href])=>link(esc(t(name)),href)).join('')+'</nav><form class="search" id="search" data-form="search">'+icon('search')+'<input name="q" placeholder="'+esc(t('Search posters…'))+'" aria-label="'+esc(t('Search posters…'))+'" value="'+esc(route().searchParams.get('q')||'')+'" autocomplete="off"><div class="suggest" hidden></div></form><div class="actions">'+
 button(icon('moon'),'theme','iconbtn desktop','aria-label="Toggle color theme"')+
 button(lang==='en'?'தமிழ்':'EN','lang','iconbtn','aria-label="Change language"')+
 link(icon('user'),'/account','iconbtn desktop').replace('<a ','<a aria-label="Account" ')+
 link(icon('heart'),'/wishlist','iconbtn desktop').replace('<a ','<a aria-label="Wishlist" ')+
 link(icon('bag')+(count?'<span class="badge">'+count+'</span>':''),'/cart','iconbtn').replace('<a ','<a aria-label="Shopping bag" ')+
 '</div></div></header>';
}
function footer() {
 const navigation=[['Shop','/shop'],['Collections','/collections'],['My orders','/orders'],['Wishlist','/wishlist']];
 const support=[['Support','/contact'],['FAQ','/faq'],['Shipping','/shipping'],['Returns','/returns']];
 const legal=[['About','/about'],['Privacy','/privacy'],['Terms','/terms']];
 return '<footer class="footer"><div class="wrap"><div class="footgrid"><section>'+brand()+'<small>Artwork for the things you love.</small>'+(settings.instagram?'<a href="'+esc(settings.instagram)+'" rel="noopener noreferrer">Instagram ↗</a>':'')+'</section>'+
 [['Explore',navigation],['Customer care',support],['Pixel Posterz',legal]].map(([name,items])=>'<section><b>'+esc(name)+'</b>'+items.map(([label,href])=>link(esc(t(label)),href)).join('')+'</section>').join('')+
 '</div><div class="copyright">© '+new Date().getFullYear()+' '+esc(settings.name)+(settings.developerCredit?' · Developed by '+esc(settings.developerCredit):'')+(boot.demo?' · Development preview':'')+' '+button('Toggle theme','theme','plain')+'</div></div></footer>'+
 button(icon('chat'),'support','chatbutton','aria-label="Customer support"')+
 '<nav class="mobilebar" aria-label="Mobile navigation">'+[['home','Home','/'],['search','Shop','/shop'],['heart','Wishlist','/wishlist'],['user','Account','/account']].map(([symbol,name,href])=>link(icon(symbol)+esc(t(name)),href)).join('')+'</nav>';
}
const panels=[
 ['THE POSTER STORE FOR FANS','Make your','walls talk.','Discover premium posters inspired by cinema, anime, music and more. Find the print that feels like you.','/shop'],
 ['SHOP BY COLLECTION','Find your','kind of art.','From cinema to street culture, explore artwork inspired by the worlds you love.','/collections'],
 ['PRICE DROPS','Big art.','Small prices.','Find marked-down prints, pick your size, and give your wall something new.','/offers']
];
function hero() {
 const [tag,title,accent,description,destination]=panels[slide];const banner=settings.banner?' style="--hero:url('+esc(settings.banner)+')"':'';
 return '<section class="hero"'+banner+' aria-label="Store promotions"><div class="wrap"><div class="eyebrow">'+esc(settings.promo||tag)+'</div><h1>'+esc(t(title))+'<em>'+esc(t(accent))+'</em></h1><p>'+esc(description)+'</p><div class="buttons">'+primary('Shop posters',destination)+link(esc(t('Explore collections')),'/collections','secondary')+'</div><div class="dots" aria-label="Promotions">'+panels.map((_,i)=>button('','slide',''+(i===slide?'active':''),'data-index="'+i+'" aria-label="Promotion '+(i+1)+'" aria-pressed="'+(i===slide)+'"')).join('')+'</div></div></section>';
}
const perks=()=>'<div class="perks"><div class="wrap">'+[['sparkle','Premium print quality','Rich color on quality paper'],['truck','Free delivery','On orders over '+rupee(settings.free)],['shield','Secure checkout','Pay with supported methods'],['box','Careful packaging','Packed to protect your print']].map(([symbol,label,detail])=>'<div class="perk">'+icon(symbol)+'<div><b>'+esc(t(label))+'</b><small>'+esc(detail)+'</small></div></div>').join('')+'</div></div>';
function categoryGrid(categories) {
 return '<div class="categories">'+categories.map(name=>link(icon(catIcons[spotlight.indexOf(name)]||'frame')+esc(name),'/shop?category='+url(name),'category')).join('')+'</div>';
}
function card(p) {
 const discount=Math.round((p.original-p.price)/p.original*100), saved=state.wishlist.includes(p.id);
 return '<article class="card">'+link(image(p.image,p.name,'loading="lazy"'),'/poster/'+url(p.id),'poster')+
 (discount?'<span class="tag">−'+discount+'%</span>':'')+
 button(icon('heart'),'wish','heart'+(saved?' saved':''),'data-id="'+esc(p.id)+'" aria-pressed="'+saved+'" aria-label="Save '+esc(p.name)+'"')+
 '<div class="cardbody"><small>'+esc(p.category)+' · '+(p.stock?'In stock':'Sold out')+'</small><h3>'+link(esc(p.name),'/poster/'+url(p.id))+'</h3><div class="price">'+rupee(p.price)+(discount?'<del>'+rupee(p.original)+'</del>':'')+'<span class="rating">'+(p.rating?'★ '+Number(p.rating).toFixed(1):'New')+'</span></div><div class="buttons">'+
 button(esc(t('Add to bag')),'add','primary','data-id="'+esc(p.id)+'" '+(!p.stock?'disabled':''))+
 button('Quick view','quick','secondary','data-id="'+esc(p.id)+'"')+
 '</div></div></article>';
}
const cards=posters=>posters.length?'<div class="grid">'+posters.map(card).join('')+'</div>':empty('No posters match your selection.');
function home() {
 const posters=catalogue?.posters||[];
 const recent=state.recent.map(byId).filter(Boolean).slice(0,4);
 return '<main id="main">'+hero()+perks()+'<div class="wrap"><section class="section" id="collections">'+head('Find your vibe','Shop by category',link('All collections '+icon('arrow'),'/collections','plain'))+categoryGrid(spotlight.filter(x=>catalogue?.categories.includes(x)||!catalogue))+'</section>'+
 '<section class="section">'+head('The collection','Trending now',link('View all posters '+icon('arrow'),'/shop','plain'))+(catalogue?cards([...posters].sort((a,b)=>b.featured-a.featured).slice(0,4)):empty('Sign in to explore the poster catalogue.',primary('Sign in','/login?next=/shop')))+'</section>'+
 (posters.length?'<div class="promo"><div><div class="eyebrow">The poster edit</div><h3>More art for your walls.</h3><p>Explore the latest offers and add a new print to your space.</p></div>'+primary('Offers','/offers')+'</div>':'')+
 (recent.length?'<section class="section">'+head('Pick up where you left off','Recently viewed')+cards(recent)+'</section>':'')+
 (posters.length>4?'<section class="section">'+head('Fresh off the press','New arrivals')+cards(posters.slice(0,4))+'</section>':'')+
 '<section class="section">'+head('Made for your space','Why Pixel Posterz?')+'<p class="muted">Choose your print, paper and frame. Every order is packed to protect your artwork in transit.</p></section></div></main>';
}
function shop() {
 const u=route(), params=u.searchParams, q=params.get('q')||'', category=params.get('category')||'All', offers=u.pathname==='/offers';
 const p=Number(params.get('page'))||1;
 const query=Object.fromEntries(params), sort=query.sort||'Newest';
 let list=catalogue.posters.filter(item=>(category==='All'||item.category===category)&&(!q||[item.name,item.category,item.tags].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!offers||item.price<item.original)&&(!query.size||query.size==='Any size'||Object.hasOwn(item.variants.sizes,query.size))&&(!query.max||item.price<=Number(query.max))&&(!query.instock||item.stock>0));
 const sorts={'Price: low to high':(a,b)=>a.price-b.price,'Price: high to low':(a,b)=>b.price-a.price,'Top rated':(a,b)=>(b.rating||0)-(a.rating||0),'Popularity':(a,b)=>b.ratings-a.ratings||b.featured-a.featured,'Newest':(a,b)=>b.created-a.created};
 list.sort(sorts[sort]||sorts.Newest);
 const queryLink=(key,value)=>{const next=new URLSearchParams(params);if(key!=='page')next.delete('page');if(value)next.set(key,value);else next.delete(key);return u.pathname+'?'+next};
 return page(head(q?'Search':offers?'Special offers':'The poster catalogue',q?'Search results':offers?'Offers':'All posters')+
 (q?'<p>Results for “'+esc(q)+'”</p>':'')+
 '<div class="filters">'+['All',...new Set([...spotlight.filter(x=>catalogue.categories.includes(x)),...list.map(x=>x.category),...(category!=='All'?[category]:[])])].map(c=>link(esc(c),queryLink('category',c==='All'?'':c),'chip'+(c===category?' active':''))).join('')+'</div>'+
 '<form class="filters" data-form="filters">'+select('Category','category',['All',...catalogue.categories],category)+select('Sort by','sort',Object.keys(sorts),sort)+select('Size','size',['Any size',...new Set(catalogue.posters.flatMap(item=>Object.keys(item.variants.sizes)))],query.size||'Any size')+formInput('Maximum price (₹)','max',query.max,'type="number" min="1"')+check('In stock','instock',Boolean(query.instock))+submit('Apply filters')+'</form>'+
 cards(list.slice((p-1)*12,p*12))+(list.length>12?'<div class="filters pagination">'+Array.from({length:Math.ceil(list.length/12)},(_,i)=>link(i+1,queryLink('page',i+1),'chip'+(p===i+1?' active':''))).join('')+'</div>':''));
}
function productForm(p,quick=false) {
 const v=p.variants;
 return '<div class="eyebrow">'+esc(p.category)+'</div><h2>'+esc(p.name)+'</h2><small>SKU '+esc(p.sku)+' · '+(p.stock?'In stock':'Sold out')+'</small><p>'+esc(p.description)+'</p><div class="price"><strong class="variant-price">'+rupee(p.price)+'</strong><del>'+rupee(p.original)+'</del></div>'+
 '<form class="stack productform" data-form="product" data-id="'+esc(p.id)+'"><div class="formgrid">'+select('Size','size',Object.keys(v.sizes))+select('Paper','paper',Object.keys(v.papers))+select('Frame','frame',Object.keys(v.frames))+formInput('Quantity','qty',1,'type="number" required min="1" max="'+Math.min(p.stock,99)+'"')+'</div><div class="buttons"><button class="primary" '+(p.stock?'':'disabled')+'>'+esc(t('Add to bag'))+'</button><button class="secondary" name="buy" value="1" '+(p.stock?'':'disabled')+'>'+esc(t('Buy now'))+'</button>'+button(icon('heart'),'wish','secondary','data-id="'+esc(p.id)+'" aria-label="Toggle wishlist"')+'</div></form>'+
 (quick?link('View full details '+icon('arrow'),'/poster/'+url(p.id),'plain'):'<div class="buttons">'+button('Share','share','plain','data-id="'+esc(p.id)+'"')+button('Wall preview','room','plain')+'</div><form class="stack" data-form="pin" data-id="'+esc(p.id)+'">'+formInput('Estimate delivery by PIN code','pin','','pattern="[1-9][0-9]{5}" inputmode="numeric" required')+submit('Check PIN')+'</form>');
}
function product(p,reviews) {
 const related=catalogue.posters.filter(x=>x.id!==p.id).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,4);
 return page('<div class="detail">'+button(image(p.image,p.name),'zoom','poster','data-id="'+esc(p.id)+'" aria-label="Zoom poster image"')+'<div>'+productForm(p)+'</div></div>'+
 '<section class="section">'+head('Customer feedback','Ratings and reviews')+(reviews.length?reviews.map(r=>'<div class="box"><b>'+esc(r.name)+' · '+r.rating+'/5</b><p>'+esc(r.body)+'</p></div>').join(''):empty('No reviews yet.'))+
 (account?'<form class="box stack" data-id="'+esc(p.id)+'" data-form="review">'+select('Rating','rating',['5','4','3','2','1'])+textarea('Review','body','','required')+submit('Submit review')+'</form>':'')+'</section>'+
 (related.length?'<section class="section">'+head('You may also like','Related posters')+cards(related)+'</section>':''));
}
function requireLogin(content) {
 return page('<div class="login box">'+image(settings.logo,settings.name)+head('Welcome to '+settings.name,'Sign in')+(content||'')+
 '<form class="stack" data-form="login">'+formInput('Full name','name','','autocomplete="name" required maxlength="100"')+formInput('Indian mobile number (+91)','phone','','pattern="[6-9][0-9]{9}" inputmode="numeric" autocomplete="tel-national" required')+
 '<label class="check"><input type="checkbox" name="terms" required> <span>I accept the '+link('terms and conditions','/terms','plain')+'.</span></label><div id="captcha"></div>'+
 submit(boot.otp?'Send OTP':boot.demo?'Continue in preview':'Send OTP')+'</form>'+(boot.demo&&!boot.otp?'<p><small>Development sign-in uses sample details and skips SMS verification.</small></p>':'')+'</div>');
}
function bagSummary(totals) {
 return '<div class="line"><span>Subtotal</span><b>'+rupee(totals.subtotal)+'</b></div><div class="line"><span>Discount</span><b>−'+rupee(totals.discount)+'</b></div><div class="line"><span>Delivery</span><b>'+rupee(totals.delivery)+'</b></div><div class="line"><span>Tax</span><b>'+rupee(totals.tax)+'</b></div><div class="line"><strong>Total</strong><strong>'+rupee(totals.total)+'</strong></div>';
}
function localQuote() {
 const subtotal=state.cart.reduce((sum,item)=>sum+item.qty*item.price,0),delivery=subtotal<settings.free?settings.delivery:0,tax=Math.round(subtotal*settings.tax/100);
 return {subtotal,delivery,discount:0,tax,total:subtotal+delivery+tax};
}
function bag(quote) {
 return page(head('Make it yours','Your bag')+(!state.cart.length?empty('Your bag is empty.',primary('Continue shopping','/shop')):
 '<div class="twocol"><div>'+state.cart.map((item,i)=>'<div class="box"><div class="line">'+image(item.image,item.name)+'<div><b>'+link(esc(item.name),'/poster/'+url(item.id))+'</b><br><small>'+esc([item.size,item.paper,item.frame].join(' · '))+'</small></div><b>'+rupee(item.price*item.qty)+'</b></div><div class="buttons">'+button('−','quantity','chip','data-index="'+i+'" data-delta="-1" aria-label="Decrease quantity"')+'<span class="chip">'+item.qty+'</span>'+button('+','quantity','chip','data-index="'+i+'" data-delta="1" aria-label="Increase quantity"')+button('Remove','remove','plain','data-index="'+i+'"')+button('Move to wishlist','move','plain','data-index="'+i+'"')+'</div></div>').join('')+link('← '+esc(t('Continue shopping')),'/shop','plain')+'</div>'+
 '<aside class="box stack"><h3>Order summary</h3>'+bagSummary(quote)+'<form class="stack" data-form="coupon">'+formInput('Coupon code','coupon',coupon,'placeholder="'+(boot.demo?'WALL10':'Enter a code')+'"')+submit('Apply coupon')+'</form>'+primary('Checkout','/checkout')+'</aside></div>'));
}
const addressFields=[['Full name','name','required'],['Mobile number','phone','required inputmode="numeric" pattern="[6-9][0-9]{9}"'],['Email (optional)','email','type="email"'],['House or flat number','house','required'],['Street address','street','required'],['Landmark','landmark',''],['City','city','required'],['District','district','required'],['State','state','required'],['PIN code','pin','required inputmode="numeric" pattern="[1-9][0-9]{5}"']];
function checkout(totals) {
 const address=state.addresses[orderAddress]||{name:account.name,phone:account.phone?.slice(-10),email:account.email};
 return page(head('Delivery & payment','Checkout')+'<div class="twocol"><form class="box stack" data-form="checkout"><h3>Delivery address</h3>'+
 (state.addresses.length?'<label>Saved addresses<select id="saved-address">'+state.addresses.map((item,i)=>'<option value="'+i+'" '+(i===orderAddress?'selected':'')+'>'+esc(item.house+', '+item.street+', '+item.city)+'</option>').join('')+'<option value="-1" '+(orderAddress===-1?'selected':'')+'>Use a new address</option></select></label>':'')+
 '<div class="formgrid">'+addressFields.map(([label,key,attrs])=>formInput(label,key,address[key],attrs)).join('')+'</div>'+textarea('Delivery instructions','instructions',address.instructions)+check('Save this address','save')+
 (settings.cod||boot.online?select('Payment method','method',[...(settings.cod?['Cash on delivery']:[]),...(boot.online?['Pay online']:[])])+submit('Place order'):empty('No payment methods are configured.'))+'</form><aside class="box stack"><h3>Review your order</h3>'+state.cart.map(item=>'<div class="line"><span>'+esc(item.name)+' × '+item.qty+'</span><b>'+rupee(item.qty*item.price)+'</b></div>').join('')+bagSummary(totals)+'</aside></div>');
}
function orderList(orders) {
 return page(head(account.name,'My orders')+(orders.length?orders.map(order=>'<article class="box"><div class="heading"><div><h3>'+esc(order.id)+'</h3><small>'+date(order.created)+' · '+esc(order.payment)+' · '+rupee(order.total)+'</small></div><b>'+esc(order.status)+'</b></div><div class="timeline">'+steps.map((step,i)=>'<span class="'+(i<=steps.indexOf(order.status)?'done':'')+'">'+esc(step)+'</span>').join('')+'</div>'+
 order.items.map(item=>'<div class="line"><span>'+esc(item.name)+' · '+esc(item.size)+' × '+item.qty+'</span><span>'+rupee(item.price*item.qty)+'</span></div>').join('')+
 (order.courier?'<p>Courier tracking: '+esc(order.courier)+'</p>':'')+'<div class="buttons">'+
 (!['Awaiting payment','Cancelled'].includes(order.status)?'<a class="secondary" href="/api/order/'+url(order.id)+'/invoice">Download invoice</a>':'')+
 (order.status==='Awaiting payment'?button('Retry payment','retry','primary','data-id="'+esc(order.id)+'"'):'')+
 (['Order placed','Order confirmed'].includes(order.status)&&order.payment!=='Paid'?button('Cancel order','cancel','secondary','data-id="'+esc(order.id)+'"'):'')+
 button('Reorder','reorder','secondary','data-id="'+esc(order.id)+'"')+button('Contact support','support','plain','data-id="'+esc(order.id)+'"')+'</div></article>').join(''):empty('You have not placed any orders.',primary('Shop posters','/shop'))));
}
function profile() {
 return page(head('Your account',account.name)+'<div class="twocol"><form class="box stack" data-form="profile"><h3>Personal details</h3><small>'+esc(account.phone||account.role)+'</small>'+formInput('Full name','name',account.name,'required')+formInput('Email','email',account.email,'type="email"')+submit('Save changes')+'</form><div class="box stack"><h3>Manage your account</h3>'+[['My orders','/orders'],['Wishlist','/wishlist'],['Recently viewed','/recent'],['Notifications','/notifications'],['Support','/contact']].map(([a,b])=>link(esc(t(a)),b,'secondary')).join('')+button('Sign out','logout','secondary')+button('Replay logo intro','intro','secondary')+'</div></div>'+
 '<section class="section">'+head('Delivery details','Saved addresses')+(state.addresses.length?state.addresses.map((item,i)=>'<div class="box line"><span>'+esc([item.name,item.house,item.street,item.city,item.state,item.pin].join(', '))+'</span>'+button('Remove address','address-remove','plain','data-index="'+i+'"')+'</div>').join(''):empty('Addresses can be saved at checkout.'))+'</section>');
}
const info={
 about:['About us','Pixel Posterz is a poster shop for fans of cinema, anime, music and more. Browse available prints, choose a size and make your walls your own.'],
 terms:['Terms and conditions',()=>settings.terms],privacy:['Privacy policy',()=>settings.privacy],shipping:['Shipping policy',()=>settings.shipping],returns:['Returns and refunds',()=>settings.returns]
};
function information(key) {
 if(key==='faq') return page(head('Customer care','Frequently asked questions')+[['Which sizes are available?','Available sizes are shown on each poster.'],['What does delivery cost?','Delivery is '+rupee(settings.delivery)+' below '+rupee(settings.free)+'.'],['How do I track my order?','Open My orders to see the current status and available tracking details.']].map(([q,a])=>'<details class="box"><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join(''));
 if(key==='contact') return page(head('Customer care','Contact us')+'<div class="box stack"><p>Need help choosing a print or checking an order?</p>'+(settings.contact?'<p>'+esc(settings.contact)+'</p>':'')+(settings.address?'<p>'+esc(settings.address)+'</p>':'')+button('Start a support conversation','support','primary')+(settings.whatsapp?'<a class="secondary" rel="noopener noreferrer" href="https://wa.me/'+esc(settings.whatsapp.replace(/\D/g,''))+'">Open WhatsApp</a>':'')+link('Read the FAQ','/faq','plain')+'</div>');
 const [title,body]=info[key];return page(head(settings.name,title)+'<article class="box prose"><p>'+esc(typeof body==='function'?body():body)+'</p></article>');
}
const adminTabs=['Dashboard','Posters','Categories','Orders','Support','Coupons','Settings','Activity'];
let adminProducts=[], adminOrders=[], adminCoupons=[], adminCats=[];
function adminHeader(tab) {
 const tabs=adminTabs.filter(x=>x!=='Settings'||account?.role==='admin');
 return '<header class="header"><div class="mainnav wrap">'+brand()+'<strong>Store administration</strong>'+(account?button('Sign out','logout','secondary'):'')+'</div></header>'+
 (account&&['staff','admin'].includes(account.role)?'<nav class="wrap filters" aria-label="Admin navigation">'+tabs.map(x=>link(x,'/admin'+(x==='Dashboard'?'':'/'+x.toLowerCase()),'chip'+(tab===x.toLowerCase()?' active':''))).join('')+'</nav>':'');
}
async function adminPage(tab) {
 if(!account||!['staff','admin'].includes(account.role)) return page('<form class="login box stack" data-form="adminlogin">'+image(settings.logo,settings.name)+head('Store administration','Sign in')+formInput('Administrator password','password','','type="password" required autocomplete="current-password"')+submit('Sign in')+(boot.demoAdmin?button('Enter demo admin','admindemo','secondary'):'')+'</form>');
 if(!adminTabs.map(x=>x.toLowerCase()).includes(tab)) return page(empty('Admin page not found.'));
 let content='';
 if(tab==='dashboard') {
   const params=route().searchParams,after=params.get('after')||'',before=params.get('before')||'';
   const q=new URLSearchParams({after:after?Date.parse(after):0,before:before?Date.parse(before)+86399999:0});
   const d=await api('admin/dashboard?'+q);
   const chart=(heading,records,format)=>'<div class="box stack"><h3>'+heading+'</h3>'+Object.entries(records).slice(0,14).map(([label,value])=>'<label>'+esc(label)+' · '+esc(format(value))+'<meter min="0" max="'+Math.max(1,...Object.values(records))+'" value="'+value+'">'+value+'</meter></label>').join('')+(!Object.keys(records).length?'<small>No sales in this period.</small>':'')+'</div>';
   content='<form class="filters" data-form="dates">'+formInput('From','after',after,'type="date"')+formInput('Through','before',before,'type="date"')+submit('Filter')+'<a class="secondary" href="/api/admin/export">Export CSV</a></form>'+
   '<div class="stats">'+[['Customers',d.customers],['Posters',d.posters],['Orders',d.orders],['Pending',d.pending],['Completed',d.completed],['Cancelled',d.cancelled],['Revenue',rupee(d.revenue)],['Revenue this month',rupee(d.monthlyRevenue)],['Open queries',d.tickets]].map(([label,value])=>'<div class="box"><small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</div>'+
   '<div class="twocol"><div class="box stack"><h3>Best sellers</h3>'+Object.entries(d.sales).sort((a,b)=>b[1]-a[1]).map(([name,value])=>'<label>'+esc(name)+'<meter min="0" max="'+Math.max(...Object.values(d.sales))+'" value="'+value+'">'+value+'</meter></label>').join('')+(!Object.keys(d.sales).length?'<small>No sales in this period.</small>':'')+'</div>'+
   '<div class="box stack"><h3>Low stock</h3>'+d.low.map(x=>'<div class="line"><span>'+esc(x.name)+'</span><b>'+x.stock+'</b></div>').join('')+(!d.low.length?'<small>No low-stock posters.</small>':'')+'</div></div><div class="box"><h3>Recent orders</h3>'+d.recent.map(x=>'<div class="line"><span>'+esc(x.id)+' · '+esc(x.status)+'</span><b>'+rupee(x.total)+'</b></div>').join('')+(!d.recent.length?'<small>No recent orders.</small>':'')+'</div>';
   content+='<div class="twocol">'+chart('Daily revenue',d.daily,rupee)+chart('Sales by category',d.categorySales,String)+'</div>';
 }
 if(tab==='posters') {
   [adminProducts,adminCats]=await Promise.all([api('admin/posters'),api('admin/categories')]);
   content='<div class="buttons">'+button('Upload poster','poster-edit','primary')+'</div><div class="section">'+(adminProducts.length?adminProducts.map(p=>'<div class="box line">'+image(p.image,p.name)+'<div><b>'+esc(p.name)+'</b><br><small>'+esc(p.category)+' · '+(p.published?'Published':'Draft')+' · '+p.stock+' in stock</small></div><strong>'+rupee(p.price)+'</strong>'+button('Edit','poster-edit','secondary','data-id="'+esc(p.id)+'"')+'</div>').join(''):empty('Upload your first poster.'))+'</div>';
 }
 if(tab==='categories') {
   adminCats=await api('admin/categories');
   content='<form class="box stack" data-form="category">'+formInput('Category name','name','','required')+submit('Add category')+'</form>'+adminCats.map(c=>'<form class="box filters" data-form="category"><input type="hidden" name="old" value="'+esc(c)+'">'+formInput('Category name','name',c,'required')+submit('Rename')+button('Delete','category-delete','secondary','data-id="'+esc(c)+'"')+'</form>').join('');
 }
 if(tab==='orders') {
   adminOrders=await api('admin/orders');
   const q=route().searchParams.get('q')||'', status=route().searchParams.get('status')||'All';
   const filtered=adminOrders.filter(x=>(''+x.id+' '+x.phone).toLowerCase().includes(q.toLowerCase())&&(status==='All'||status===x.status));
   content='<form class="filters" data-form="adminorders">'+formInput('Order ID or phone','q',q)+select('Status','status',['All','Awaiting payment',...steps,'Cancelled'],status)+submit('Filter')+'<a class="secondary" href="/api/admin/export">Export CSV</a></form>'+
   (filtered.length?filtered.map(x=>'<article class="box stack"><div class="heading"><div><h3>'+esc(x.id)+'</h3><small>'+date(x.created)+' · '+esc(x.payment)+' · '+rupee(x.total)+'</small></div><strong>'+esc(x.status)+'</strong></div><p>'+esc([x.address.name,x.address.phone,x.address.house,x.address.street,x.address.city,x.address.state,x.address.pin].join(' · '))+'</p>'+
   x.items.map(item=>'<p>'+esc(item.name)+' × '+item.qty+'</p>').join('')+
   (!['Cancelled','Awaiting payment'].includes(x.status)?'<form class="filters" data-form="order-admin" data-id="'+esc(x.id)+'">'+select('Status','status',[...steps,'Cancelled'],x.status)+formInput('Courier tracking','courier',x.courier)+submit('Update order')+'<a class="secondary" href="/api/order/'+url(x.id)+'/invoice">Invoice</a></form>':'')+'</article>').join(''):empty('No orders match your filters.'));
 }
 if(tab==='support') {
   const tickets=await api('tickets');
   content=tickets.length?tickets.map(x=>'<div class="box line"><div><b>'+esc(x.subject)+'</b><br><small>'+esc([x.id,x.name,x.phone,x.status].join(' · '))+'</small></div>'+button('Open conversation','ticket','primary','data-id="'+esc(x.id)+'"')+'</div>').join(''):empty('There are no support conversations yet.');
 }
 if(tab==='coupons') {
   adminCoupons=await api('admin/coupons');
   content='<div class="buttons">'+button('Create coupon','coupon-edit','primary')+'</div><div class="section">'+adminCoupons.map(x=>'<div class="box line"><div><b>'+esc(x.code)+'</b><br><small>'+x.amount+(x.kind==='percent'?'%':' INR')+' · '+(x.enabled?'Enabled':'Disabled')+' · Expires '+date(x.expires)+'</small></div>'+button('Edit','coupon-edit','secondary','data-id="'+esc(x.code)+'"')+'</div>').join('')+'</div>';
 }
 if(tab==='settings') content='<form class="box stack" data-form="settings"><div class="formgrid">'+[
   ['Business name','name'],['Contact phone','contact'],['WhatsApp number','whatsapp'],['Business address','address'],['Instagram URL','instagram'],['Promotional headline','promo']
 ].map(([a,b])=>formInput(a,b,settings[b])).join('')+formInput('Developer name (footer credit)','developerCredit',settings.developerCredit,'maxlength="100"')+
 formInput('Accent colour','accent',settings.accent,'type="color"')+formInput('Delivery fee (₹)','delivery',settings.delivery,'type="number" min="0" required')+formInput('Free delivery threshold (₹)','free',settings.free,'type="number" min="0" required')+formInput('Tax (%)','tax',settings.tax,'type="number" min="0" max="100" required')+picker('New round brand logo','logo')+picker('New promotional banner','banner')+'</div>'+check('Enable cash on delivery','cod',settings.cod)+
 [['Terms','terms'],['Privacy policy','privacy'],['Shipping policy','shipping'],['Returns policy','returns']].map(([a,b])=>textarea(a,b,settings[b])).join('')+submit('Save settings')+'</form>';
 if(tab==='activity') {
   const logs=await api('admin/activity');
   content=logs.length?logs.map(x=>'<div class="box line"><span>'+esc(x.action)+' · '+esc(x.user)+'</span><small>'+date(x.created)+'</small></div>').join(''):empty('No activity recorded.');
 }
 return page(head('Store administration',tab)+content);
}
function posterEditor(id) {
 const p=adminProducts.find(x=>x.id===id);
 const defaults={sizes:{A5:0,A4:50,A3:120,A2:240,A1:450},papers:{Matte:0,'Premium satin':40},frames:{Unframed:0,'Black frame':199}};
 const optionText=key=>Object.entries(p?.variants[key]||defaults[key]).map(([name,amount])=>name+' = '+amount).join('\n');
 modal(p?'Edit poster':'Upload poster','<form class="stack" data-form="poster-admin" data-id="'+esc(id)+'"><div class="formgrid">'+formInput('Poster name','name',p?.name,'required')+select('Category','category',adminCats,p?.category)+formInput('SKU','sku',p?.sku)+formInput('Stock quantity','stock',p?.stock??0,'type="number" min="0" required')+formInput('Original price (₹)','original',p?.original,'type="number" min="1" required')+formInput('Selling price (₹)','price',p?.price,'type="number" min="1" required')+formInput('Printing days','printing',p?.printing||1,'type="number" min="1" required')+formInput('Search tags','tags',p?.tags)+'</div>'+textarea('Description','description',p?.description)+picker('Customer preview image','image')+
 '<img id="upload-preview" '+(p?'src="'+esc(p.image)+'"':'hidden')+' alt="Poster upload preview" style="max-width:180px">'+
 '<small>Enter one option per line. Use the format “option = additional price in rupees”.</small>'+textarea('Sizes','sizes',optionText('sizes'), 'required')+textarea('Paper options','papers',optionText('papers'),'required')+textarea('Frame options','frames',optionText('frames'),'required')+
 check('Featured poster','featured',p?.featured)+check('Publish to storefront','published',p?.published)+'<div class="buttons">'+submit('Save poster')+(p?button('Archive poster','poster-delete','secondary','data-id="'+esc(p.id)+'"'):'')+'</div></form>');
}
function couponEditor(id) {
 const x=adminCoupons.find(c=>c.code===id);
 return modal(x?'Edit coupon':'Create coupon','<form class="stack" data-form="coupon-admin">'+formInput('Code','code',x?.code,'required')+select('Discount type','kind',['percent','fixed'],x?.kind)+formInput('Discount amount','amount',x?.amount,'type="number" min="1" required')+formInput('Minimum order (₹)','minimum',x?.minimum??0,'type="number" min="0" required')+formInput('Expiry date','expires',x?new Date(x.expires).toISOString().slice(0,10):'','type="date" required')+formInput('Maximum uses','maxuses',x?.maxuses||100,'type="number" min="1" required')+check('Enabled','enabled',x?.enabled??true)+submit('Save coupon')+'</form>');
}
async function render() {
 const id=++renderId, path=route().pathname, key=path.split('/')[1]||'';
 let body;
 if(key==='admin') {
   const tab=path.split('/')[2]||'dashboard';
   try {body=await adminPage(tab)}catch(e){body=page(empty(e.message));}
   if(id===renderId)app.innerHTML=adminHeader(tab)+body;
   return;
 }
 try {
   if(['shop','offers','poster','collections','wishlist','recent'].includes(key)&&!catalogue) body=requireLogin();
   else if(!account&&['checkout','orders','notifications'].includes(key)) body=requireLogin();
   else if(!key)body=home();
   else if(key==='shop'||key==='offers')body=shop();
   else if(key==='collections')body=page(head('Find your vibe','Shop by category')+categoryGrid(catalogue.categories));
   else if(key==='poster') {
     const p=byId(decodeURIComponent(path.split('/')[2]||''));
     if(!p)body=page(head('404','Poster unavailable')+primary('Shop posters','/shop'));
     else {
       if(state.recent[0]!==p.id) {
         state.recent=[p.id,...state.recent.filter(x=>x!==p.id)].slice(0,16);
         sync('recent').catch(()=>{});
       }
       body=product(p,account?await api('reviews/'+url(p.id)):[]);
     }
   } else if(key==='cart'||key==='checkout') {
     let totals=localQuote();
     if(account&&state.cart.length)try{totals=await api('quote',{items:state.cart,coupon});}catch(e){toast(e.message);}
     body=key==='checkout'&&state.cart.length?checkout(totals):bag(totals);
   } else if(key==='wishlist'||key==='recent') {
     const isWish=key==='wishlist', list=state[isWish?'wishlist':'recent'].map(byId).filter(Boolean);
     body=page(head('Your picks',isWish?'Wishlist':'Recently viewed')+(list.length?cards(list):empty(isWish?'Save a poster with the heart button.':'Posters you view will appear here.',primary('Shop posters','/shop'))));
   } else if(key==='login'||key==='account')body=account?profile():requireLogin();
   else if(key==='orders')body=orderList(await api('orders'));
   else if(key==='notifications') {
     const notices=await api('notifications');
     body=page(head('Order updates','Notifications')+(notices.length?notices.map(x=>'<div class="box line"><b>'+esc(x.order_id)+' · '+esc(x.status)+'</b><small>'+date(x.created)+'</small></div>').join(''):empty('No notifications yet.')));
   } else if(key==='confirmation')body=page(head('Order received','Thank you!')+'<div class="box stack"><p>Order '+esc(route().searchParams.get('id'))+' has been placed.</p>'+primary('My orders','/orders')+'</div>');
   else if(key==='payment-failed')body=page(head('Checkout','Payment incomplete')+empty('Open My orders to check the payment status or retry.',primary('My orders','/orders')));
   else if(Object.hasOwn(info,key)||['contact','faq'].includes(key))body=information(key);
   else body=page(head('404','Page not found')+empty('This page is unavailable.',primary('Shop posters','/shop')));
 }catch(e){body=page(head('Storefront','Try again')+empty(e.message,primary('Home','/')));}
 if(id!==renderId)return;
 app.innerHTML=header()+body+footer();
}
let writeQueue=Promise.resolve();
function sync(key) {
 if(!account) {localStorage.setItem('pp-'+key,JSON.stringify(state[key]));return Promise.resolve();}
 const snapshot=structuredClone(state[key]);
 const task=writeQueue.catch(()=>{}).then(()=>api('state',{[key]:snapshot}));
 writeQueue=task;
 return task;
}
async function update(key,list) {
 const before=state[key];state[key]=list;
 try{await sync(key);}catch(e){state[key]=before;throw e;}
}
async function refresh() {
 boot=await api('bootstrap');account=boot.account;settings=boot.settings;
 catalogue=(account||boot.demo)?await api('catalogue'):null;
 setBrand();
}
async function signedIn() {
 const guest=state;
 await refresh();state=await api('profile');
 if(!['admin','staff'].includes(account.role)) {
   for(const key of ['cart','wishlist','recent']) {
     if(!state[key].length&&guest[key].length) {
       try {await update(key,guest[key]);}catch(e){toast(e.message);}
     }
     localStorage.removeItem('pp-'+key);
   }
 }
 if(route().pathname.startsWith('/admin'))go('/admin',true);
 else {
   const next=route().searchParams.get('next');
   const current=location.pathname+location.search;
   go(next&&/^\/[a-z]/i.test(next)?next:['/login','/account'].includes(location.pathname)?'/':current,true);
 }
}
function optionItem(p, data={}) {
 const {sizes,papers,frames}=p.variants;
 const size=data.size||Object.keys(sizes)[0],paper=data.paper||Object.keys(papers)[0],frame=data.frame||Object.keys(frames)[0];
 return {id:p.id,name:p.name,image:p.image,size,paper,frame,qty:Number(data.qty)||1,price:p.price+sizes[size]+papers[paper]+frames[frame]};
}
async function add(item) {
 const p=byId(item.id);
 const cart=structuredClone(state.cart);
 const max=cart.filter(x=>x.id===item.id).reduce((n,x)=>n+x.qty,0)+item.qty;
 if(!p||p.stock<max||item.qty<1)throw Error('Requested quantity is unavailable.');
 const existing=cart.find(x=>['id','size','paper','frame'].every(key=>x[key]===item[key]));
 if(existing)existing.qty+=item.qty;else cart.push(item);
 await update('cart',cart);toast('Added to your bag.');
}
function modal(title,body) {
 dialog.innerHTML=button(icon('close'),'close','iconbtn close','aria-label="Close dialog"')+'<h3 class="dialoghead">'+esc(title)+'</h3>'+body;
 if(!dialog.open)dialog.showModal();
}
dialog.addEventListener('close',()=>{ticketStream?.close();ticketStream=null;});
let activeTicket;
async function support(order) {
 if(!account) {go('/login?next=/contact');return;}
 const tickets=await api('tickets');
 modal('Customer support','<div class="stack">'+(tickets.length?tickets.map(x=>button(esc(x.id+' · '+x.subject+' · '+x.status),'ticket','secondary','data-id="'+esc(x.id)+'"')).join(''):'')+
 '<form class="stack" data-form="ticket-new">'+formInput('Subject','subject',order?'Order '+order:'','required maxlength="100"')+textarea('How can we help?','body','','required maxlength="2500"')+submit('Start conversation')+'</form>'+link('Frequently asked questions','/faq','plain')+'</div>');
}
async function ticket(id,start=true) {
 activeTicket=id;
 const result=await api('ticket/'+url(id)), team=['admin','staff'].includes(account.role);
 if(activeTicket!==id)return;
 modal(result.ticket.subject,'<div class="stack"><small>'+esc(id)+' · '+esc(result.ticket.status)+'</small><div class="chatlog">'+result.messages.map(m=>'<p><small>'+esc(m.name)+' · '+new Date(m.created).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})+'</small><br>'+esc(m.body)+'</p>').join('')+'</div><form class="stack" data-form="ticket-reply" data-id="'+esc(id)+'">'+
 (team?select('Status','status',['Open','Pending','Resolved'],result.ticket.status)+formInput('Assigned to','assignee',result.ticket.assignee):'')+textarea('Message','body','','maxlength="2500" '+(team?'':'required'))+submit(team?'Update conversation':'Send message')+'</form></div>');
 const log=dialog.querySelector('.chatlog');log.scrollTop=log.scrollHeight;
 if(start) {
   ticketStream?.close();ticketStream=new EventSource('/api/events');
   ticketStream.addEventListener('message',event=>{
     if(dialog.open&&JSON.parse(event.data).ticket===id) {
       const draft=dialog.querySelector('textarea')?.value;
       ticket(id,false).then(()=>{if(draft&&dialog.querySelector('textarea'))dialog.querySelector('textarea').value=draft;}).catch(()=>{});
     }
   });
 }
}
function fileData(file) {
 if(!file?.size)return Promise.resolve('');
 if(file.size>5500000)return Promise.reject(Error('Choose a file smaller than 5.5 MB.'));
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Unable to read the image.'));reader.readAsDataURL(file);});
}
function loadScript(src) {
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('Could not load the payment provider.'));document.head.append(script);
 });
}
async function confirmOrder(id) {await update('cart',[]);coupon='';go('/confirmation?id='+url(id));}
async function payment(result) {
 if(!window.Razorpay)await loadScript('https://checkout.razorpay.com/v1/checkout.js');
 const widget=new window.Razorpay({key:result.key,order_id:result.payment.id,name:settings.name,description:result.id,prefill:{name:account.name,email:account.email||'',contact:account.phone||''},
  handler: async data=>{
   try{await api('order/'+url(result.id)+'/verify',data);await confirmOrder(result.id);}
   catch(e){toast(e.message);go('/orders');}
  },modal:{ondismiss:()=>go('/payment-failed?id='+url(result.id))}});
 widget.on('payment.failed',()=>{widget.close();go('/payment-failed?id='+url(result.id));});
 widget.open();
}
let sms, firebase, verification;
async function sendOtp(phone) {
 if(!firebase) {
   const [appModule,authModule]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')]);
   firebase={...authModule,auth:authModule.getAuth(appModule.initializeApp(boot.otp))};
 }
 verification?.clear();
 if(!document.querySelector('#captcha'))document.querySelector('.login').insertAdjacentHTML('beforeend','<div id="captcha"></div>');
 verification=new firebase.RecaptchaVerifier(firebase.auth,'captcha',{size:'invisible'});
 sms=await firebase.signInWithPhoneNumber(firebase.auth,'+91'+phone,verification);
}
function otpForm(data) {
 const form=document.querySelector('.login form');
 form.dataset.form='otp';
 form.innerHTML=formInput('Six-digit code','code','','inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code" required')+submit('Verify and sign in')+
 '<input type="hidden" name="name" value="'+esc(data.name)+'"><input type="hidden" name="phone" value="'+esc(data.phone)+'">'+button('Resend in 30 seconds','resend','secondary','disabled');
 const buttonEl=form.querySelector('[data-action=resend]');let seconds=30;
 const timer=setInterval(()=>{if(!buttonEl.isConnected||--seconds===0){clearInterval(timer);buttonEl.disabled=false;buttonEl.textContent='Resend code';}else buttonEl.textContent='Resend in '+seconds+' seconds';},1000);
}
const actions={
 theme:()=>{const value=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=value;localStorage.ppTheme=value;},
 lang:()=>{lang=lang==='en'?'ta':'en';localStorage.ppLang=lang;setBrand();return render();},
 intro:openIntro,
 slide:el=>{slide=Number(el.dataset.index);document.querySelector('.hero').outerHTML=hero();document.querySelector('.dots .active').focus();},
 close:()=>dialog.close(),
 quick:el=>{const p=byId(el.dataset.id);modal('Quick view','<div class="detail">'+image(p.image,p.name)+'<div>'+productForm(p,true)+'</div></div>');},
 zoom:el=>{const p=byId(el.dataset.id);modal(p.name,image(p.image,p.name));},
 room:()=>document.querySelector('.detail>.poster')?.classList.toggle('room'),
 share:async el=>{const shareUrl=new URL('/poster/'+url(el.dataset.id),location.href).href;if(navigator.share)await navigator.share({title:byId(el.dataset.id).name,url:shareUrl});else{await navigator.clipboard.writeText(shareUrl);toast('Poster link copied.');}},
 add:async el=>{await add(optionItem(byId(el.dataset.id)));await render();},
 wish:async el=>{
   const id=el.dataset.id,exists=state.wishlist.includes(id);await update('wishlist',exists?state.wishlist.filter(x=>x!==id):[id,...state.wishlist]);
   toast(exists?'Removed from wishlist.':'Saved to wishlist.');await render();
 },
 quantity:async el=>{
   const cart=structuredClone(state.cart),item=cart[el.dataset.index],qty=item.qty+Number(el.dataset.delta);
   if(qty<1){cart.splice(Number(el.dataset.index),1);}
   else {
     const stock=byId(item.id)?.stock||0;
     if(cart.filter(x=>x.id===item.id).reduce((sum,x)=>sum+x.qty,0)+Number(el.dataset.delta)>Math.min(99,stock))throw Error('Requested quantity is unavailable.');
     item.qty=qty;
   }
   coupon='';await update('cart',cart);await render();
 },
 remove:async el=>{coupon='';await update('cart',state.cart.filter((_,i)=>i!==Number(el.dataset.index)));await render();},
 move:async el=>{const id=state.cart[el.dataset.index].id;await update('wishlist',[...new Set([id,...state.wishlist])]);await actions.remove(el);toast('Moved to wishlist.');},
 logout:async ()=>{await api('auth/logout',{});state={cart:[],wishlist:[],recent:[],addresses:[]};await refresh();go('/');},
 admindemo:async ()=>{await api('auth/admin',{demo:true});await signedIn();},
 support:el=>support(el.dataset.id),
 ticket:el=>ticket(el.dataset.id),
 resend:async el=>{const data=Object.fromEntries(new FormData(el.closest('form')));await sendOtp(data.phone);otpForm(data);toast('Code sent.');},
 'address-remove':async el=>{state=await api('profile',{addresses:state.addresses.filter((_,i)=>i!==Number(el.dataset.index))});await render();},
 retry:async el=>payment(await api('order/'+url(el.dataset.id)+'/retry',{})),
 cancel:el=>modal('Cancel order?','<p>Order '+esc(el.dataset.id)+' will be cancelled.</p><div class="buttons">'+button('Keep order','close','secondary')+button('Confirm cancellation','cancel-confirm','primary','data-id="'+esc(el.dataset.id)+'"')+'</div>'),
 'cancel-confirm':async el=>{await api('order/'+url(el.dataset.id)+'/cancel',{});dialog.close();toast('Order cancelled.');await render();},
 reorder:async el=>{
   const order=(await api('orders')).find(x=>x.id===el.dataset.id);
   const items=order.items.map(item=>{const p=byId(item.id);if(!p)throw Error('A poster is no longer available.');return optionItem(p,item);});
   const quote=await api('quote',{items:[...state.cart,...items]});
   await update('cart',quote.list);go('/cart');
 },
 'poster-edit':el=>posterEditor(el.dataset.id),
 'poster-delete':el=>modal('Archive poster?','<p>It will be removed from the storefront.</p>'+button('Archive poster','poster-delete-confirm','primary','data-id="'+esc(el.dataset.id)+'"')),
 'poster-delete-confirm':async el=>{await api('admin/posters',{id:el.dataset.id,delete:true});dialog.close();await refresh();await render();toast('Poster archived.');},
 'category-delete':async el=>{await api('admin/categories',{old:el.dataset.id,delete:true});await refresh();await render();toast('Category deleted.');},
 'coupon-edit':el=>couponEditor(el.dataset.id)
};
const forms={
 search:data=>go('/shop?q='+url(data.q.trim())),
 filters:data=>{
   const params=new URLSearchParams(route().search);
   for(const name of ['category','max','sort','size','instock','page'])params.delete(name);
   for(const [key,value] of Object.entries(data))if(value&&value!=='All'&&value!=='Any size')params.set(key,value);
   go(location.pathname+'?'+params);
 },
 login:async data=>{
   if(boot.otp){await sendOtp(data.phone);otpForm(data);toast('Verification code sent.');}
   else if(boot.demo){await api('auth/demo',{...data,terms:Boolean(data.terms)});await signedIn();}
   else throw Error('Phone sign-in is unavailable. Please contact the store.');
 },
 otp:async data=>{
   const credentials=await sms.confirm(data.code);
   const token=await credentials.user.getIdToken();
   await api('auth/otp',{token,name:data.name,terms:true});await firebase.signOut(firebase.auth);await signedIn();
 },
 adminlogin:async data=>{await api('auth/admin',data);await signedIn();},
 product:async (data,form,event)=>{
   await add(optionItem(byId(form.dataset.id),data));
   if(event.submitter?.name==='buy')go(account?'/checkout':'/login?next=/checkout');
   else {if(dialog.open)dialog.close();await render();}
 },
 pin:async (data,form)=>{
   const p=byId(form.dataset.id);
   toast('Estimated delivery by '+date(Date.now()+(p.printing+5)*86400000)+' for PIN '+data.pin+'.');
 },
 coupon:async data=>{
   const value=data.coupon.trim().toUpperCase();
   if(!account){go('/login?next=/cart');return;}
   await api('quote',{items:state.cart,coupon:value});coupon=value;await render();toast(value?'Coupon applied.':'Coupon removed.');
 },
 checkout:async data=>{
   const result=await api('orders',{items:state.cart,coupon,address:data,save:Boolean(data.save),method:data.method==='Cash on delivery'?'cod':'online'});
   if(result.payment)await payment(result);else await confirmOrder(result.id);
 },
 profile:async data=>{state=await api('profile',data);await refresh();await render();toast('Profile updated.');},
 review:async (data,form)=>{await api('reviews/'+url(form.dataset.id),data);await render();toast('Review submitted.');},
 'ticket-new':async data=>{const {id}=await api('tickets',data);await ticket(id);},
 'ticket-reply':async (data,form)=>{await api('ticket/'+url(form.dataset.id),data);await ticket(form.dataset.id,false);},
 dates:data=>go('/admin?'+new URLSearchParams(data)),
 adminorders:data=>go('/admin/orders?'+new URLSearchParams(data)),
 'order-admin':async (data,form)=>{await api('admin/orders',{...data,id:form.dataset.id});await render();toast('Order updated.');},
 category:async data=>{await api('admin/categories',data);await refresh();await render();toast('Category saved.');},
 'poster-admin':async (data,form)=>{
   const variants={};
   for(const key of ['sizes','papers','frames']){
     const rows=data[key].split('\n').map(x=>x.trim()).filter(Boolean).map(line=>line.split('=').map(x=>x.trim()));
     if(rows.some(row=>row.length!==2||!row[0]||!/^[0-9]+$/.test(row[1])))throw Error('Use “option = amount” on each option line.');
     variants[key]=Object.fromEntries(rows);
   }
   await api('admin/posters',{...data,image:await fileData(data.image),id:form.dataset.id,variants,published:Boolean(data.published),featured:Boolean(data.featured)});
   dialog.close();await refresh();await render();toast('Poster saved.');
 },
 'coupon-admin':async data=>{await api('admin/coupons',{...data,enabled:Boolean(data.enabled)});dialog.close();await render();toast('Coupon saved.');},
 settings:async data=>{await api('admin/settings',{...data,logo:await fileData(data.logo),banner:await fileData(data.banner),cod:Boolean(data.cod)});await refresh();await render();toast('Settings saved.');}
};
document.addEventListener('click',async event=>{
 const anchor=event.target.closest('[data-route]');
 if(anchor&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&event.button===0){event.preventDefault();go(anchor.getAttribute('href'));return;}
 const el=event.target.closest('[data-action]');
 if(!el||el.disabled)return;
 try{await actions[el.dataset.action]?.(el);}catch(e){if(e.name!=='AbortError')toast(e.message);}
});
document.addEventListener('submit',async event=>{
 const form=event.target,handler=forms[form.dataset.form];if(!handler)return;
 event.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 const submitter=event.submitter;if(submitter)submitter.disabled=true;
 try{await handler(data,form,event);}catch(e){toast(e.message);}finally{if(submitter)submitter.disabled=false;}
});
document.addEventListener('input',event=>{
 if(event.target.matches('#search input')){
   const q=event.target.value.trim().toLowerCase(),node=document.querySelector('.suggest');
   const matches=q?(catalogue?.posters.filter(x=>[x.name,x.category].join(' ').toLowerCase().includes(q)).slice(0,5)||[]):[];
   node.innerHTML=matches.map(item=>link(esc(item.name),'/poster/'+url(item.id))).join('');node.hidden=!matches.length;
 }
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.matches('.productform select')){
   const form=el.form,p=byId(form.dataset.id),item=optionItem(p,Object.fromEntries(new FormData(form)));
   form.parentElement.querySelector('.variant-price').textContent=rupee(item.price);
 }
 if(el.id==='saved-address'){orderAddress=Number(el.value);render();}
 if(el.name==='image'&&el.files?.[0]&&document.querySelector('#upload-preview')){
   fileData(el.files[0]).then(result=>{const preview=document.querySelector('#upload-preview');if(preview){preview.src=result;preview.hidden=false;}}).catch(e=>toast(e.message));
 }
});
document.addEventListener('keydown',event=>{
 if(!intro.hidden&&event.key==='Escape')closeIntro();
 if(!intro.hidden&&event.key==='Tab'){
   event.preventDefault();
   (document.activeElement.id==='enter'?document.querySelector('#skip'):document.querySelector('#enter')).focus();
 }
});
window.addEventListener('popstate',()=>{if(dialog.open)dialog.close();render();});
try {
 await refresh();
 if(account)state=await api('profile');
 if(location.pathname==='/'&&!sessionStorage.ppIntro)openIntro();
 await render();
}catch(e){app.innerHTML='<main class="wrap page"><h2>Store unavailable</h2><p>'+esc(e.message)+'</p><a href="/">Reload storefront</a></main>';}
