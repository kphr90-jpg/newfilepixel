import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const env = process.env;
const demo = env.NODE_ENV !== 'production';
const demoAdmin = demo && env.DEMO_ADMIN === '1';
const root = resolve('public');
const dir = resolve(env.DATA_DIR || (demo ? 'data/demo' : 'data/live'));
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(resolve(dir, 'shop.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000');
db.exec(readFileSync('migrations/001.sql', 'utf8'));
const run = (sql, ...args) => db.prepare(sql).run(...args);
const one = (sql, ...args) => db.prepare(sql).get(...args);
const all = (sql, ...args) => db.prepare(sql).all(...args);
const parse = (value, fallback = []) => { try { return JSON.parse(value); } catch { return fallback; } };
const json = JSON.stringify;
const end = (res, value, code = 200) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(json(value)); };
const fail = (message, status = 400) => { throw Object.assign(new Error(message), {status}); };
const str = (value, max = 100) => String(value ?? '').trim().slice(0, max);
const integer = (value, low, high) => { const n = Number(value); if (!Number.isInteger(n)|| n < low || n > high) fail('Enter a valid number.'); return n; };
const steps = ['Order placed','Order confirmed','Printing','Quality check','Packed','Shipped','Out for delivery','Delivered'];
const variants = {sizes:{A5:0,A4:50,A3:120,A2:240,A1:450},papers:{Matte:0,'Premium satin':40},frames:{Unframed:0,'Black frame':199}};
const categories = ['Movies','Anime','Cars & Bikes','Gaming','Music','Minimalist','Sports','Nature','Motivational','Aesthetic','Educational','Birthday','Festival','Business','Football','Cricket','Wall Decoration'];
const defaults = {name:'Pixel Posterz',developerCredit:'',logo:'/assets/logo.webp',accent:'#ff9f43',contact:'',whatsapp:'',address:'',instagram:'',delivery:59,free:499,tax:0,cod:demo,terms:'Use the store to browse and order physical prints. Review the final order details before placing an order.',privacy:'Account and delivery information is used to fulfil orders and answer support requests.',shipping:'Shipping estimates are shown at checkout. Delivery dates can vary by destination.',returns:'Contact support with your order number to request a return or report a damaged print.',banner:'',promo:''};
const settings = () => Object.assign({}, defaults, Object.fromEntries(all('SELECT * FROM settings').map(row => [row.key,parse(row.value,null)])));
const demoPosters = [
 ['ember','City of Embers','Movies',199,349,'A lone figure overlooks a sprawling city bathed in the last light of the day.'],
 ['ronin','Crimson Ronin','Anime',179,299,'A wandering samurai stands beneath a blood-red sun.'],
 ['drift','Midnight Drift','Cars & Bikes',229,399,'A monochrome tribute to night drives and mountain corners.'],
 ['sunline','After the Sun','Minimalist',149,249,'Burnt orange skies and a quiet skyline.']
];
for (const category of categories) run('INSERT OR IGNORE INTO categories VALUES (?)',category);
if (demo) {
 for (const [id,name,category,price,original,description] of demoPosters) run('INSERT OR IGNORE INTO posters VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',id,name,category,price,original,'/assets/'+id+'.webp',description,50,1,Date.now(),'PP-'+id.toUpperCase(),json(variants),2,'',1);
 run('INSERT OR IGNORE INTO coupons VALUES (?,?,?,?,?,?,?)','WALL10','percent',10,199,Date.now()+31536000000,10000,1);
}
const count = new Map();
function rate(key,max,window=60000) {
 if (count.size > 10000) for (const [id,val] of count) if (val.until < Date.now()) count.delete(id);
 const now = Date.now(), entry = count.get(key) || {n:0,until:now+window};
 if (entry.until < now) { entry.n = 0; entry.until = now+window; }
 if (++entry.n > max) fail('Too many attempts. Try again later.',429);
 count.set(key,entry);
}
function login(res, user) {
 const id = randomUUID();
 run('INSERT INTO sessions VALUES (?,?,?)',id,user.id,Date.now()+604800000);
 run('INSERT OR IGNORE INTO profiles(user) VALUES (?)',user.id);
 res.setHeader('Set-Cookie','pp_session='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800'+(demo?'':'; Secure'));
 return user;
}
async function raw(req) {
 const chunks=[]; let bytes=0;
 for await (const chunk of req) {
   bytes += chunk.length;
   if (bytes > 8_000_000) fail('Upload exceeds the size limit.',413);
   chunks.push(chunk);
 }
 return Buffer.concat(chunks);
}
const poster = row => ({...row,variants:parse(row.variants,variants)});
const byId = id => one('SELECT * FROM posters WHERE id=? AND published=1',id);
const safeImage = image => {
 const match = /^data:image\/(png|jpeg|webp);base64,([a-z0-9+/=]+)$/i.exec(image || '');
 if (!match) fail('Choose a PNG, JPEG or WebP image.');
 const bytes = Buffer.from(match[2],'base64');
 if(bytes.length > 5_500_000) fail('Image exceeds 5.5 MB.');
 const [png,jpeg,webp] = [bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a',bytes.subarray(0,3).toString('hex')==='ffd8ff',bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'];
 if (!({png,jpeg,webp})[match[1]]) fail('Invalid image file.');
 const file=randomUUID()+'.'+match[1];
 writeFileSync(resolve(dir,file),bytes,{flag:'wx'});
 return '/media/'+file;
};
const inr = amount => 'INR '+Number(amount).toFixed(2);
const equal = (a,b) => { const x=Buffer.from(a || ''),y=Buffer.from(b || ''); return x.length===y.length&&timingSafeEqual(x,y); };
const signature = (secret,value) => createHmac('sha256',secret).update(value).digest('hex');
async function gateway(path,method='GET',body) {
 if(!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) fail('Online payments are not configured.',503);
 const reply=await fetch('https://api.razorpay.com/v1/'+path,{method,headers:{Authorization:'Basic '+Buffer.from(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET).toString('base64'),'Content-Type':'application/json'},body:body&&json(body),signal:AbortSignal.timeout(10000)});
 if(!reply.ok) fail('Razorpay could not complete the request.',502);
 return reply.json();
}
function cleanItems(items) {
 if(!Array.isArray(items)||items.length>50) fail('Invalid shopping bag.');
 const grouped=new Map();
 for(const item of items) {
   const info=byId(str(item.id)); if(!info) fail('A poster is no longer available.');
   const options=poster(info).variants;
   const {size,paper,frame}=item;
   if(!Object.hasOwn(options.sizes,size)||!Object.hasOwn(options.papers,paper)||!Object.hasOwn(options.frames,frame)) fail('A poster option is unavailable.');
   const key=json([info.id,size,paper,frame]);
   const qty=integer(item.qty,1,99)+(grouped.get(key)?.qty||0);
   if(qty>99) fail('Maximum quantity is 99 per variation.');
   grouped.set(key,{id:info.id,name:info.name,image:info.image,size,paper,frame,qty,price:info.price+options.sizes[size]+options.papers[paper]+options.frames[frame]});
 }
 const totals = {};
 for(const item of grouped.values()) totals[item.id]=(totals[item.id]||0)+item.qty;
 for(const [id,qty] of Object.entries(totals)) if(byId(id).stock<qty) fail('There is not enough stock for one of your posters.');
 return [...grouped.values()];
}
function quote(items, code) {
 const s=settings(), list=cleanItems(items);
 const subtotal=list.reduce((sum,x)=>sum+x.price*x.qty,0);
 const coupon=str(code,24).toUpperCase();
 let discount=0;
 if(coupon) {
   const offer=one('SELECT * FROM coupons WHERE code=? AND enabled=1 AND expires>?',coupon,Date.now());
   const used=one("SELECT count(*) AS n FROM orders WHERE coupon=? AND status!='Cancelled'",coupon).n;
   if(!offer||subtotal<offer.minimum||used>=offer.maxuses) fail('Coupon is unavailable for this order.');
   discount=Math.min(subtotal,offer.kind==='percent'?Math.round(subtotal*offer.amount/100):offer.amount);
 }
 const delivery=subtotal && subtotal<s.free?s.delivery:0;
 const tax=Math.round((subtotal-discount)*s.tax/100);
 return {list,subtotal,discount,delivery,tax,total:subtotal-discount+delivery+tax,coupon};
}
function markPayment(order) {
 if(order.payment==='Paid') return;
 run("UPDATE orders SET payment='Paid',status=CASE WHEN status='Awaiting payment' THEN 'Order placed' ELSE status END WHERE id=?",order.id);
 if(order.status==='Awaiting payment') run('INSERT INTO history(user,order_id,status,created) VALUES (?,?,?,?)',order.user,order.id,steps[0],Date.now());
}
function cancel(order) {
 if(order.status==='Cancelled') return;
 for(const item of parse(order.items)) run('UPDATE posters SET stock=stock+? WHERE id=?',item.qty,item.id);
 run("UPDATE orders SET status='Cancelled',payment=CASE WHEN payment='Awaiting payment' THEN 'Unpaid' ELSE payment END WHERE id=?",order.id);
 run('INSERT INTO history(user,order_id,status,created) VALUES (?,?,?,?)',order.user,order.id,'Cancelled',Date.now());
}
function transaction(fn) {
 db.exec('BEGIN IMMEDIATE');
 try { const result=fn(); db.exec('COMMIT'); return result; }
 catch(error) { db.exec('ROLLBACK'); throw error; }
}
const streams=new Set();
function notify(ticket) {
 for (const stream of streams) if(stream.admin || stream.user===ticket.user) stream.res.write('event: message\ndata: '+json({ticket:ticket.id})+'\n\n');
}
function csv(rows) {
 const cell=value=>'"'+String(value??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
 if(!rows.length) return '';
 const fields=Object.keys(rows[0]);
 return [fields.map(cell).join(','),...rows.map(row=>fields.map(key=>cell(row[key])).join(','))].join('\n');
}
async function api(req,res,url,session) {
 const path=url.pathname.slice(5), method=req.method, account=session?.id?session:null;
 const admin=account && ['admin','staff'].includes(account.role);
 const audit=action=>run('INSERT INTO activity(user,action,created) VALUES (?,?,?)',account.id,action,Date.now());
 const post=method==='POST';
 const buffer=post?await raw(req):null;
 const data=post?parse(buffer.toString(),{}):{};
 if(path==='bootstrap') return end(res,{account,settings:settings(),demo,demoAdmin,otp:env.FIREBASE_API_KEY?{apiKey:env.FIREBASE_API_KEY,authDomain:env.FIREBASE_AUTH_DOMAIN,projectId:env.FIREBASE_PROJECT_ID,appId:env.FIREBASE_APP_ID}:null,online:Boolean(env.RAZORPAY_KEY_ID&&env.RAZORPAY_KEY_SECRET)});
 if(post&&path==='auth/demo'&&demo) {
   const phone=str(data.phone,10); if(!/^[6-9]\d{9}$/.test(phone)||!str(data.name)||!data.terms) fail('Enter your name, a valid Indian mobile number and accept the terms.');
   run('INSERT OR IGNORE INTO users(id,phone,name) VALUES (?,?,?)',randomUUID(),'+91'+phone,str(data.name));
   return end(res,login(res,one('SELECT * FROM users WHERE phone=?','+91'+phone)));
 }
 if(post&&path==='auth/otp') {
   rate('otp:'+req.socket.remoteAddress,20);
   if(!env.FIREBASE_API_KEY || !data.terms || !str(data.name)) fail('Phone authentication is unavailable or required details are missing.');
   const reply=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(env.FIREBASE_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:json({idToken:str(data.token,12000)}),signal:AbortSignal.timeout(7000)});
   const user=(await reply.json()).users?.[0];
   if(!reply.ok||!/^\+91[6-9]\d{9}$/.test(user?.phoneNumber||'')||!user.providerUserInfo?.some(item=>item.providerId==='phone')) fail('Verify your Indian phone number.',403);
   run('INSERT OR IGNORE INTO users(id,phone,name) VALUES (?,?,?)',randomUUID(),user.phoneNumber,str(data.name));
   return end(res,login(res,one('SELECT * FROM users WHERE phone=?',user.phoneNumber)));
 }
 if(post&&path==='auth/admin') {
   rate('admin:'+req.socket.remoteAddress,10,900000);
   const password=env.ADMIN_PASSWORD;
   const staff=env.STAFF_PASSWORD && equal(str(data.password,500),env.STAFF_PASSWORD);
   if((!password||password.length<14||!equal(str(data.password,500),password))&& !staff && !(demoAdmin&&data.demo===true)) fail('Invalid administrator credentials.',403);
   const id=staff?'staff':'owner';
   run('INSERT OR IGNORE INTO users(id,name,role) VALUES (?,?,?)',id,staff?'Staff':'Store owner',staff?'staff':'admin');
   return end(res,login(res,one('SELECT * FROM users WHERE id=?',id)));
 }
 if(post&&path==='auth/logout') {
   if(session) run('DELETE FROM sessions WHERE id=?',session.token);
   res.setHeader('Set-Cookie','pp_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'+(demo?'':'; Secure'));
   return end(res,{ok:true});
 }
 if(post&&path==='payments/webhook') {
   if(!env.RAZORPAY_WEBHOOK_SECRET||!equal(req.headers['x-razorpay-signature'],signature(env.RAZORPAY_WEBHOOK_SECRET,buffer))) fail('Invalid webhook.',403);
   const payment=data.payload?.payment?.entity;
   if(data.event==='payment.captured'&&payment) {
     const order=one('SELECT * FROM orders WHERE gateway=?',payment.order_id);
     if(order&&payment.amount===order.total*100&&payment.currency==='INR'&&order.status!=='Cancelled') transaction(()=>markPayment(order));
   }
   return end(res,{ok:true});
 }
 if(path==='catalogue') {
   if(!demo&&!account) fail('Sign in to shop.',401);
   const rows=all('SELECT p.*, (SELECT AVG(rating) FROM reviews WHERE poster=p.id) AS rating,(SELECT COUNT(*) FROM reviews WHERE poster=p.id) AS ratings FROM posters p WHERE published=1 ORDER BY created DESC');
   return end(res,{posters:rows.map(poster),categories:all('SELECT name FROM categories ORDER BY name').map(x=>x.name)});
 }
 if(!account) fail('Sign in to continue.',401);
 if(path==='profile') {
   if(post) {
     run('UPDATE users SET name=?,email=? WHERE id=?',str(data.name)||account.name,str(data.email,150),account.id);
     if(Array.isArray(data.addresses)) run('UPDATE profiles SET addresses=? WHERE user=?',json(data.addresses.slice(0,10).map(address=>Object.fromEntries(Object.entries(address).slice(0,12).map(([key,value])=>[key,str(value,240)])))),account.id);
   }
   const profile=one('SELECT * FROM profiles WHERE user=?',account.id);
   return end(res,Object.fromEntries(['cart','wishlist','recent','addresses'].map(key=>[key,parse(profile[key])])));
 }
 if(path==='state'&&post) {
   for(const key of ['cart','wishlist','recent']) if(Array.isArray(data[key])) {
     const list=key==='cart'?cleanItems(data.cart):data[key].slice(0,50).map(value=>str(value));
     run('UPDATE profiles SET '+key+'=? WHERE user=?',json(list),account.id);
   }
   return end(res,{ok:true});
 }
 if(path==='quote'&&post) return end(res,quote(data.items,data.coupon));
 if(path==='orders'&&post) {
   rate('order:'+account.id,15,300000);
   const address={}; for(const key of ['name','phone','email','house','street','landmark','city','district','state','pin','instructions']) address[key]=str(data.address?.[key],240);
   if(!['name','phone','house','street','city','district','state','pin'].every(key=>address[key])||!/^[6-9]\d{9}$/.test(address.phone)||!/^[1-9]\d{5}$/.test(address.pin)) fail('Complete your delivery address with a valid phone number and PIN code.');
   const isCOD=data.method==='cod'; if(isCOD&&!settings().cod) fail('Cash on delivery is unavailable.');
   const id='PP-'+randomUUID().slice(0,8).toUpperCase();
   const before=quote(data.items,data.coupon);
   if(!before.list.length||before.total<=0) fail('Your bag is empty or the payable amount is zero.');
   const payment=isCOD?null:await gateway('orders','POST',{amount:before.total*100,currency:'INR',receipt:id});
   transaction(()=>{
     const totals=quote(data.items,data.coupon);
     if(totals.total!==before.total) fail('Prices have changed. Review your bag and try again.',409);
     for(const item of totals.list) run('UPDATE posters SET stock=stock-? WHERE id=?',item.qty,item.id);
     run('INSERT INTO orders(id,user,items,address,total,status,payment,created,gateway,coupon,breakdown) VALUES (?,?,?,?,?,?,?,?,?,?,?)',id,account.id,json(totals.list),json(address),totals.total,isCOD?steps[0]:'Awaiting payment',isCOD?'Cash on delivery':'Awaiting payment',Date.now(),payment?.id||null,totals.coupon,json(totals));
     if(isCOD) run('INSERT INTO history(user,order_id,status,created) VALUES (?,?,?,?)',account.id,id,steps[0],Date.now());
     if(data.save) {
       const profile=one('SELECT addresses FROM profiles WHERE user=?',account.id);
       run('UPDATE profiles SET addresses=? WHERE user=?',json([address,...parse(profile.addresses)].slice(0,10)),account.id);
     }
   });
   return end(res,{id,payment,key:payment?env.RAZORPAY_KEY_ID:null});
 }
 if(path==='orders') return end(res,all('SELECT * FROM orders WHERE user=? ORDER BY created DESC',account.id).map(row=>({...row,items:parse(row.items),address:parse(row.address,{})})));
 if(path.startsWith('order/')) {
   const [,id,action]=path.split('/');
   const order=one('SELECT * FROM orders WHERE id=?',id);
   if(!order||(!admin&&order.user!==account.id)) fail('Order not found.',404);
   if(action==='retry'&&post&&order.status==='Awaiting payment') return end(res,{id,key:env.RAZORPAY_KEY_ID,payment:await gateway('orders/'+order.gateway)});
   if(action==='verify'&&post&&order.gateway&&order.status!=='Cancelled') {
     const pid=str(data.razorpay_payment_id);
     if(!/^pay_[A-Za-z0-9]+$/.test(pid)||!env.RAZORPAY_KEY_SECRET||!equal(data.razorpay_signature,signature(env.RAZORPAY_KEY_SECRET,order.gateway+'|'+pid))) fail('Payment could not be verified.',403);
     const payment=await gateway('payments/'+pid);
     if(payment.status!=='captured'||payment.order_id!==order.gateway||payment.amount!==order.total*100||payment.currency!=='INR') fail('Payment capture is pending.');
     transaction(()=>markPayment(order)); return end(res,{ok:true});
   }
   if(action==='cancel'&&post) {
     if(!['Order placed','Order confirmed'].includes(order.status)||order.payment==='Paid') fail('Contact support to request cancellation.');
     transaction(()=>cancel(order)); return end(res,{ok:true});
   }
   if(action==='invoice'&&order.status!=='Awaiting payment'&&order.status!=='Cancelled') {
     const s=settings(), address=parse(order.address,{});
     const body=[s.name+' | Order invoice',order.id+' | '+new Date(order.created).toISOString().slice(0,10),'Bill to: '+address.name,'Address: '+[address.house,address.street,address.city,address.state,address.pin].join(', '),'',...parse(order.items).map(x=>x.qty+' × '+x.name+' ('+x.size+', '+x.paper+', '+x.frame+') '+inr(x.qty*x.price)),'','Total '+inr(order.total),order.payment].join('\n');
     res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="'+id+'-invoice.txt"'});return res.end(body);
   }
 }
 if(path==='notifications') return end(res,all('SELECT * FROM history WHERE user=? ORDER BY created DESC LIMIT 50',account.id));
 if(path.startsWith('reviews/')) {
   const id=path.split('/')[1];
   if(!byId(id)) fail('Poster not found.',404);
   if(post) {
     if(!all("SELECT items FROM orders WHERE user=? AND status='Delivered'",account.id).some(x=>parse(x.items).some(item=>item.id===id))) fail('You can review a poster after it has been delivered.',403);
     run('INSERT OR REPLACE INTO reviews VALUES (?,?,?,?,?)',id,account.id,integer(data.rating,1,5),str(data.body,1500),Date.now());
   }
   return end(res,all('SELECT r.rating,r.body,r.created,u.name FROM reviews r JOIN users u ON u.id=r.user WHERE r.poster=? ORDER BY r.created DESC',id));
 }
 if(path==='events') {
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});res.write(': connected\n\n');
   const stream={res,admin,user:account.id}; streams.add(stream);
   const beat=setInterval(()=>res.write(': heartbeat\n\n'),20000);
   res.on('close',()=>{clearInterval(beat);streams.delete(stream);});
   return;
 }
 if(path==='tickets') {
   if(post) {
     const id='T-'+randomUUID().slice(0,8).toUpperCase(), subject=str(data.subject), body=str(data.body,2500);
     if(!subject||!body) fail('Enter a subject and message.');
     run('INSERT INTO tickets(id,user,subject,status,created) VALUES (?,?,?,?,?)',id,account.id,subject,'Open',Date.now());
     run('INSERT INTO messages(ticket,author,body,created) VALUES (?,?,?,?)',id,account.id,body,Date.now());
     notify({id,user:account.id});return end(res,{id});
   }
   return end(res,admin?all('SELECT t.*,u.name,u.phone FROM tickets t JOIN users u ON u.id=t.user ORDER BY t.created DESC'):all('SELECT * FROM tickets WHERE user=? ORDER BY created DESC',account.id));
 }
 if(path.startsWith('ticket/')) {
   const ticket=one('SELECT * FROM tickets WHERE id=?',path.split('/')[1]);
   if(!ticket||(!admin&&ticket.user!==account.id)) fail('Ticket not found.',404);
   if(post) {
     if(admin&&['Open','Pending','Resolved'].includes(data.status)) run('UPDATE tickets SET status=?,assignee=? WHERE id=?',data.status,str(data.assignee),ticket.id);
     if(str(data.body,2500)) run('INSERT INTO messages(ticket,author,body,created) VALUES (?,?,?,?)',ticket.id,account.id,str(data.body,2500),Date.now());
     notify(ticket);
   }
   return end(res,{ticket:one('SELECT * FROM tickets WHERE id=?',ticket.id),messages:all('SELECT m.body,m.created,u.name,u.role FROM messages m JOIN users u ON u.id=m.author WHERE m.ticket=? ORDER BY m.id',ticket.id)});
 }
 if(path.startsWith('admin/')) {
   if(!admin) fail('Administrator access is required.',403);
   const action=path.split('/')[1];
   if(action==='dashboard') {
     const after=Number(url.searchParams.get('after'))||0,before=Number(url.searchParams.get('before'))||Date.now()+1000;
     const orders=all('SELECT * FROM orders WHERE created BETWEEN ? AND ? ORDER BY created DESC',after,before);
     const active=orders.filter(x=>!['Awaiting payment','Cancelled'].includes(x.status));
     const sales=Object.create(null), categorySales=Object.create(null), daily={};
     const timezone=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
     for(const order of active) {
       if(order.payment==='Paid'||order.status==='Delivered') {
         const day=timezone.format(order.created);
         daily[day]=(daily[day]||0)+order.total;
       }
       for(const item of parse(order.items)) {
         sales[item.name]=(sales[item.name]||0)+item.qty;
         const category=one('SELECT category FROM posters WHERE id=?',item.id)?.category||'Other';
         categorySales[category]=(categorySales[category]||0)+item.qty;
       }
     }
     const month=timezone.format(Date.now()).slice(0,7);
     const monthlyRevenue=Object.entries(daily).filter(([day])=>day.startsWith(month)).reduce((total,[,amount])=>total+amount,0);
     return end(res,{customers:one("SELECT count(*) AS n FROM users WHERE role='customer'").n,posters:one('SELECT count(*) AS n FROM posters').n,orders:orders.length,pending:active.filter(x=>x.status!=='Delivered').length,completed:active.filter(x=>x.status==='Delivered').length,cancelled:orders.filter(x=>x.status==='Cancelled').length,revenue:active.filter(x=>x.payment==='Paid'||x.status==='Delivered').reduce((sum,x)=>sum+x.total,0),tickets:one("SELECT count(*) AS n FROM tickets WHERE status!='Resolved'").n,sales,categorySales,daily,monthlyRevenue,low:all('SELECT name,stock FROM posters WHERE stock<5'),recent:orders.slice(0,8)});
   }
   if(action==='export') {
     res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="pixel-posterz-orders.csv"'});
     return res.end(csv(all('SELECT id,total,status,payment,created,courier FROM orders ORDER BY created DESC')));
   }
   if(action==='posters') {
     if(post) {
       const id=str(data.id)||randomUUID(), current=one('SELECT * FROM posters WHERE id=?',id);
       if(data.delete) {
         if(!current) fail('Poster not found.',404);
         run('UPDATE posters SET published=0,stock=0 WHERE id=?',id);audit('Archived '+id); return end(res,{ok:true});
       }
       const name=str(data.name),category=str(data.category),image=data.image?safeImage(data.image):current?.image,price=integer(data.price,1,1000000),original=integer(data.original,price,1000000);
       if(!name||!one('SELECT name FROM categories WHERE name=?',category)||!image) fail('Enter a name, category and preview image.');
       const selected={};
       for(const key of ['sizes','papers','frames']) {
         const group=Object.entries(data.variants?.[key]||variants[key]).map(([name,value])=>[str(name,50),integer(value,0,100000)]);
         if(!group.length||group.length>20||group.some(([name])=>!name)) fail('Provide between one and twenty options per variation type.');
         selected[key]=Object.fromEntries(group);
       }
       run('INSERT INTO posters VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,original=excluded.original,image=excluded.image,description=excluded.description,stock=excluded.stock,published=excluded.published,sku=excluded.sku,variants=excluded.variants,printing=excluded.printing,tags=excluded.tags,featured=excluded.featured',id,name,category,price,original,image,str(data.description,2500),integer(data.stock,0,100000),Number(Boolean(data.published)),current?.created||Date.now(),str(data.sku)||id,json(selected),integer(data.printing||1,1,180),str(data.tags,400),Number(Boolean(data.featured)));
       audit('Saved poster '+id);return end(res,{id});
     }
     return end(res,all('SELECT * FROM posters ORDER BY created DESC').map(poster));
   }
   if(action==='categories') {
     if(post) {
       const name=str(data.name),old=str(data.old);
       if(!name&&!data.delete) fail('Enter a category name.');
       transaction(()=>{
         if(data.delete) {
           if(one('SELECT id FROM posters WHERE category=? AND published=1',old)) fail('Move published posters out of this category first.');
           run('DELETE FROM categories WHERE name=?',old);
         } else {
           run('INSERT OR IGNORE INTO categories VALUES (?)',name);
           if(old&&old!==name) {run('UPDATE posters SET category=? WHERE category=?',name,old);run('DELETE FROM categories WHERE name=?',old);}
         }
       });
       audit('Updated categories');
     }
     return end(res,all('SELECT name FROM categories ORDER BY name').map(x=>x.name));
   }
   if(action==='orders') {
     if(post) {
       const order=one('SELECT * FROM orders WHERE id=?',str(data.id));
       if(!order) fail('Order not found.',404);
       if(data.status==='Cancelled') {
         if(order.payment==='Paid') fail('Refund the payment before cancelling.');
         transaction(()=>cancel(order));
       } else if(steps.includes(data.status)&&!['Awaiting payment','Cancelled'].includes(order.status)) {
         transaction(()=>{
           run('UPDATE orders SET status=?,courier=? WHERE id=?',data.status,str(data.courier),order.id);
           if(data.status!==order.status) run('INSERT INTO history(user,order_id,status,created) VALUES (?,?,?,?)',order.user,order.id,data.status,Date.now());
         });
       } else fail('Order status cannot be updated.');
       audit('Updated order '+order.id);
     }
     return end(res,all('SELECT o.*,u.phone FROM orders o JOIN users u ON u.id=o.user ORDER BY o.created DESC').map(row=>({...row,items:parse(row.items),address:parse(row.address,{})})));
   }
   if(action==='coupons') {
     if(post) {
       const code=str(data.code,24).toUpperCase(),kind=data.kind==='percent'?'percent':'fixed';
       if(!/^[A-Z0-9_-]{3,24}$/.test(code)) fail('Use a coupon code with 3–24 letters, numbers, hyphens or underscores.');
       const expires=Date.parse(data.expires);
       if(!Number.isFinite(expires)) fail('Choose an expiry date.');
       run('INSERT OR REPLACE INTO coupons VALUES (?,?,?,?,?,?,?)',code,kind,integer(data.amount,1,kind==='percent'?100:100000),integer(data.minimum,0,1000000),expires,integer(data.maxuses,1,1000000),Number(Boolean(data.enabled)));
       audit('Saved coupon '+code);
     }
     return end(res,all('SELECT * FROM coupons ORDER BY code'));
   }
   if(action==='settings') {
     if(account.role!=='admin') fail('Owner access is required.',403);
     if(post) {
       const values={...data};
       if(data.logo) values.logo=safeImage(data.logo); else delete values.logo;
       if(data.banner) values.banner=safeImage(data.banner); else delete values.banner;
       for(const key of Object.keys(defaults)) if(values[key]!==undefined) {
         let value=values[key];
         if(key==='developerCredit') value=str(value,100);
         if(['delivery','free','tax'].includes(key)) value=integer(value,0,key==='tax'?100:100000);
         if(key==='accent'&&!/^#[0-9a-f]{6}$/i.test(value)) fail('Choose a valid accent colour.');
         if(key==='instagram'&&value&&!/^https:\/\/([a-z]+\.)?instagram\.com\//i.test(value)) fail('Use an Instagram URL.');
         run('INSERT OR REPLACE INTO settings VALUES (?,?)',key,json(typeof value==='string'?str(value,4000):value));
       }
       audit('Updated business settings');
     }
     return end(res,settings());
   }
   if(action==='activity') return end(res,all('SELECT * FROM activity ORDER BY id DESC LIMIT 100'));
 }
 fail('That action is unavailable.',404);
}
const mime={'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpeg':'image/jpeg'};
const server=createServer(async (req,res)=>{
 try {
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
   res.setHeader('X-Frame-Options','DENY');
   if(!demo) res.setHeader('Strict-Transport-Security','max-age=31536000');
   const url=new URL(req.url,'http://localhost');
   if(url.pathname.startsWith('/api/')) {
     if(req.method==='POST'&&req.headers.origin) {
       const origin=new URL(req.headers.origin).host;
       const host=req.headers['x-forwarded-host']||req.headers.host;
       if(origin!==host&&origin!==env.PUBLIC_HOST) fail('Invalid request origin.',403);
     }
     const token=req.headers.cookie?.match(/(?:^|; *)pp_session=([a-f0-9-]+)/)?.[1];
     const user=token&&one('SELECT u.*,s.id AS token FROM users u JOIN sessions s ON s.user=u.id WHERE s.id=? AND s.expires>?',token,Date.now());
     const session=user&&{...user};
     if(session) {
       const {token:sessionToken,...publicAccount}=session;
       Object.assign(session,publicAccount);
       Object.defineProperty(session,'token',{value:sessionToken,enumerable:false});
     }
     return await api(req,res,url,session);
   }
   if(req.method!=='GET'&&req.method!=='HEAD') fail('Method not allowed.',405);
   let file;
   if(url.pathname.startsWith('/media/')) {
     if(!/^\/media\/[0-9a-f-]+\.(png|jpeg|webp)$/.test(url.pathname)) fail('Image not found.',404);
     file=resolve(dir,url.pathname.slice(7));
   } else if(extname(url.pathname)) {
     if(!/^\/(assets\/[a-z0-9.-]+|app\.js|site\.css)$/i.test(url.pathname)) fail('File not found.',404);
     if(!demo&&/^\/assets\/(ember|ronin|drift|sunline)\.webp$/.test(url.pathname)) fail('Image not found.',404);
     file=resolve(root,'.'+url.pathname);
   } else file=resolve(root,'index.html');
   if(!existsSync(file)) fail('File not found.',404);
   res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':extname(file)==='.webp'?'public, max-age=86400':'no-cache'});
   res.end(req.method==='HEAD'?undefined:readFileSync(file));
 } catch(error) {
   if(!error.status) console.error(error);
   if(!res.headersSent) end(res,{error:error.status?error.message:'Something went wrong. Try again.'},error.status||500);else res.end();
 }
});
setInterval(()=>{
 const stale=all("SELECT * FROM orders WHERE status='Awaiting payment' AND created<?",Date.now()-86400000);
 if(!stale.length) return;
 Promise.allSettled(stale.map(async order=>{
   const received=await gateway('orders/'+order.gateway+'/payments');
   const current=one('SELECT * FROM orders WHERE id=?',order.id);
   if(current.status!=='Awaiting payment') return;
   transaction(()=>{
     if(received.items.some(item=>item.status==='captured'&&item.amount===order.total*100&&item.currency==='INR')) markPayment(current);
     else if(!received.items.some(item=>item.status==='authorized')) {
       // Gateway orders remain payable until reconciliation. Keep the stock reserved.
       return;
     }
   });
 }));
},3600000).unref();
server.listen(Number(env.PORT)||3000,'0.0.0.0',()=>console.log('Pixel Posterz listening on '+(env.PORT||3000)));
