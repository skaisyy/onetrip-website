// OneTrip demo app: local authentication + local data storage + editable destination photos.
const P={
 jogja:{name:"Jogja Heritage Trip",price:600000,duration:"3D2N",include:"Hotel + Transport",loc:"Jogja",img:"https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1000&q=85",desc:"Jelajahi pesona Yogyakarta melalui perjalanan budaya, landmark bersejarah, dan pengalaman lokal yang berkesan. Nikmati perjalanan nyaman dengan fasilitas pilihan."},
 bali:{name:"Bali Getaway",price:1200000,duration:"4D3N",include:"Hotel + Tiket Wisata",loc:"Bali",img:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=85",desc:"Nikmati suasana tropis Bali, pantai yang menawan, dan destinasi wisata ikonik. Cocok untuk liburan santai bersama orang tersayang."},
 bandung:{name:"Bandung Explore",price:450000,duration:"2D1N",include:"Hotel + Transport",loc:"Bandung",img:"https://images.unsplash.com/photo-1519681407780-8e6c2a5a8a1b?auto=format&fit=crop&w=1000&q=85",desc:"Temukan udara sejuk, panorama alam, dan kuliner khas Bandung dalam perjalanan singkat yang menyenangkan."}
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>"Rp "+Number(n).toLocaleString("id-ID");
let current="jogja",qty=1,cart=JSON.parse(localStorage.getItem("ot_cart")||"[]"),payment="GoPay",promo=false,orderTab="Aktif";
let currentUser=null, authMode="login", ordered=JSON.parse(localStorage.getItem("ot_orders")||"[]");
let db;
function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.remove("show"),2300)}
function readUsers(){try{return JSON.parse(localStorage.getItem("ot_users")||"[]")}catch{return []}}
function saveUsers(v){localStorage.setItem("ot_users",JSON.stringify(v))}
async function hashPassword(s){const bytes=new TextEncoder().encode(s);const digest=await crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function seedAdmin(){
 const users=readUsers();
 if(!users.some(u=>u.email==="admin@onetrip.demo")){
   users.push({name:"Admin OneTrip",email:"admin@onetrip.demo",passwordHash:await hashPassword("admin123"),role:"admin"});
   saveUsers(users);
 }
}
function openDB(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open("OneTripLocalDB",1);
 req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("photos"))d.createObjectStore("photos")};
 req.onsuccess=()=>{db=req.result;resolve(db)};req.onerror=()=>reject(req.error);
})}
function photoStore(mode="readonly"){return db.transaction("photos",mode).objectStore("photos")}
function savePhoto(id,blob){return new Promise((resolve,reject)=>{const r=photoStore("readwrite").put(blob,id);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error)})}
function getPhoto(id){return new Promise((resolve,reject)=>{const r=photoStore().get(id);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})}
async function applySavedPhotos(){
 for(const id of Object.keys(P)){
   const blob=await getPhoto(id);
   if(blob){const url=URL.createObjectURL(blob);P[id].img=url;
     $$(`[data-image-id="${id}"]`).forEach(img=>img.src=url);
   }
 }
}
function saveCart(){localStorage.setItem("ot_cart",JSON.stringify(cart))}
function saveOrders(){localStorage.setItem("ot_orders",JSON.stringify(ordered))}
function go(id){
 if(!currentUser && id!=="auth"){showAuth();return}
 if(id==="admin" && currentUser.role!=="admin"){toast("Menu ini hanya tersedia untuk admin demo.");id="profile"}
 document.body.classList.remove("logged-out");
 $$(".screen").forEach(x=>x.classList.toggle("active",x.id===id));
 $$("[data-go]").forEach(x=>x.classList.toggle("active",x.dataset.go===id));
 window.scrollTo({top:0,behavior:"smooth"});
 if(id==="cart")drawCart();if(id==="orders")drawOrders();if(id==="admin")drawAdmin();
}
function showAuth(){ document.body.classList.add("logged-out"); $$(".screen").forEach(x=>x.classList.toggle("active",x.id==="auth")); }
function setAuthMode(mode){
 authMode=mode;const register=mode==="register";
 $("#auth-title").textContent=register?"Buat Akun OneTrip":"Masuk ke OneTrip";
 $("#auth-desc").textContent=register?"Daftar untuk mulai merencanakan perjalananmu.":"Masuk untuk menyimpan rencana perjalananmu.";
 $("#name-field").classList.toggle("hidden",!register);
 $("#auth-name").required=register;
 $("#auth-password").autocomplete=register?"new-password":"current-password";
 $("#auth-submit").textContent=register?"Daftar Sekarang →":"Masuk →";
 $("#auth-switch-label").textContent=register?"Sudah punya akun?":"Belum punya akun?";
 $("#auth-switch").textContent=register?"Masuk":"Daftar";
}
function refreshProfile(){
 if(!currentUser)return;
 $("#profile-name").textContent=currentUser.name;
 $("#profile-email").textContent=currentUser.email;
 $("#profile-avatar").textContent=(currentUser.name||"U").trim().charAt(0).toUpperCase();
 const isAdmin=currentUser.role==="admin";
 $$(".admin-nav,.admin-profile").forEach(x=>x.classList.toggle("hidden",!isAdmin));
}
async function showPkg(id){
 current=id;let p=P[id];if(!p)return;
 $("#detail-img").src=p.img;$("#detail-name").textContent=p.name;$("#detail-price").textContent=fmt(p.price);$("#detail-bottom").textContent=fmt(p.price);$("#detail-desc").textContent=p.desc;
 $("#booking-img").src=p.img;$("#booking-name").textContent=p.name;$("#booking-price").textContent=fmt(p.price)+"/pax";$("#success-dest").textContent=p.loc;
 qty=1;totals();go("detail");
}
function list(q=""){
 let box=$("#pkg-list");box.innerHTML="";
 Object.entries(P).filter(([id,p])=>(p.name+" "+p.loc).toLowerCase().includes(q.toLowerCase())).forEach(([id,p])=>{
  let el=document.createElement("article");el.className="pkg-card";el.innerHTML=`<img data-image-id="${id}" src="${p.img}" alt="${p.loc}"><div class="pkg-info"><h3>${p.name}</h3><small>◷ ${p.duration} · ${p.include}</small><div class="rating">★ 4.8 <small>· 12rb ulasan</small></div><strong>${fmt(p.price)} <em>/pax</em></strong></div>`;
  el.onclick=()=>showPkg(id);box.append(el);
 });
}
function totals(){let p=P[current],sub=p.price*qty,all=sub+5000;$("#qty").textContent=qty;$("#subtotal").textContent=fmt(sub);$("#total").textContent=fmt(all);$("#pay-total").textContent=fmt(all-(promo?25000:0))}
function drawCart(){
 let box=$("#cart-items");$("#cart-count").textContent=cart.length;
 if(!cart.length){box.innerHTML='<div class="empty">▤<b>Keranjangmu masih kosong</b><p>Tambahkan layanan untuk mulai merencanakan perjalanan.</p><button class="outline" data-go="nonpackage">Jelajahi layanan</button></div>';$("#cart-cost").classList.remove("visible");return}
 box.innerHTML=cart.map((x,i)=>`<div class="cart-row"><span>${x.icon}</span><div><b>${x.name}</b><small>${fmt(x.price)}</small></div><button data-remove="${i}">×</button></div>`).join("");
 $("#cart-cost").classList.add("visible");$("#cart-total").textContent=fmt(cart.reduce((a,x)=>a+x.price,0));
 $$("[data-remove]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.remove,1);saveCart();drawCart()});
}
function drawOrders(){
 let c=$("#order-content");
 if(!ordered.length){c.innerHTML='<div class="empty">⌖<b>Belum ada pesanan</b><p>Pesananmu akan muncul di sini setelah berhasil dibuat.</p><button class="outline" data-go="packages">Cari perjalanan</button></div>';return}
 const shown=orderTab==="Aktif"?ordered:ordered.filter(o=>o.status==="Selesai");
 if(!shown.length){c.innerHTML='<div class="empty">✓<b>Belum ada perjalanan selesai</b><p>Perjalanan selesai akan tersimpan di sini.</p></div>';return}
 c.innerHTML=shown.map(o=>`<div class="cart-row"><img src="${o.img}" style="width:95px;height:80px;object-fit:cover;border-radius:10px"><div><b>${o.name}</b><small>${o.code} · ${o.date}</small><small style="color:#2e9e6b">● ${o.status.toUpperCase()}</small><b>${fmt(o.total)}</b></div></div>`).join("");
}
function drawAdmin(){
 if(currentUser?.role!=="admin")return;
 $("#admin-packages").innerHTML=Object.entries(P).map(([id,p])=>`<div class="admin-item"><img data-image-id="${id}" src="${p.img}" alt="${p.loc}"><div class="admin-copy"><b>${p.name}</b><small>${p.loc} · ${fmt(p.price)}</small><label class="outline upload-label">Pilih Foto Baru<input type="file" accept="image/*" data-upload="${id}" hidden></label></div></div>`).join("");
 applySavedPhotos();
 $$("[data-upload]").forEach(input=>input.onchange=async e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!file.type.startsWith("image/")){toast("Pilih file gambar.");return}
   if(file.size>8*1024*1024){toast("Ukuran foto maksimal 8 MB.");return}
   try{
    const img=await createImageBitmap(file);const canvas=document.createElement("canvas");
    const scale=Math.min(1,1400/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.82));
    await savePhoto(input.dataset.upload,blob);
    const url=URL.createObjectURL(blob);P[input.dataset.upload].img=url;
    $$(`[data-image-id="${input.dataset.upload}"]`).forEach(el=>el.src=url);
    if(current===input.dataset.upload){$("#detail-img").src=url;$("#booking-img").src=url}
    toast("Foto "+P[input.dataset.upload].loc+" berhasil diganti.");
   }catch(err){console.error(err);toast("Foto belum berhasil disimpan. Coba gambar lain.")}
 });
}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$$("[data-pkg]").forEach(b=>b.onclick=()=>showPkg(b.dataset.pkg));
$("#pkg-search").oninput=e=>list(e.target.value);
$("#dest-btn").onclick=()=>{let q=$("#dest-search").value.toLowerCase(),hit=Object.entries(P).find(([id,p])=>(p.name+" "+p.loc).toLowerCase().includes(q));if(hit)showPkg(hit[0]);else{go("packages");$("#pkg-search").value=$("#dest-search").value;list($("#pkg-search").value)}};
$("#dest-search").onkeydown=e=>{if(e.key==="Enter")$("#dest-btn").click()};
$$("[data-filter]").forEach(b=>b.onclick=()=>{$$("[data-filter]").forEach(x=>x.classList.remove("chosen"));b.classList.add("chosen");list(b.dataset.filter==="Internasional"?"__none__":"")});
$("#minus").onclick=()=>{qty=Math.max(1,qty-1);totals()};$("#plus").onclick=()=>{qty=Math.min(20,qty+1);totals()};
$("#continue").onclick=()=>{if(!$("#date").value){toast("Pilih tanggal keberangkatan terlebih dahulu.");$("#date").focus();return}promo=false;totals();go("payment")};
$$('input[name="pay"]').forEach(r=>r.onchange=()=>{payment=r.value;$$(".pay").forEach(x=>x.classList.toggle("selected",x.contains(r)))});
$("#promo-toggle").onclick=()=>$("#promo-entry").classList.toggle("hidden");
$("#apply").onclick=()=>{if($("#promo-code").value.trim().toUpperCase()==="TRAVEL25"){promo=true;totals();toast("Kode promo berhasil digunakan!")}else toast("Kode promo tidak valid.")};
$("#pay-now").onclick=()=>{
 const p=P[current],date=$("#date").value;
 const order={code:"OT"+Date.now().toString().slice(-8),name:p.name,loc:p.loc,date,qty,total:p.price*qty+5000-(promo?25000:0),method:payment,img:p.img,status:"Aktif",email:currentUser.email};
 ordered.unshift(order);saveOrders();go("success");
};
$("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(ordered[0]?.code||"");$("#copied").textContent="Kode berhasil disalin"}catch(e){$("#copied").textContent=ordered[0]?.code||"Kode booking"}};
$$("[data-service]").forEach(b=>b.onclick=()=>{let data={"Tiket Pesawat":["✈",350000],"Hotel":["▱",250000],"Tiket Wisata":["▧",75000],"Kuliner":["♨",50000]}[b.dataset.service];cart.push({name:b.dataset.service,icon:data[0],price:data[1]});saveCart();$("#cart-count").textContent=cart.length;toast(b.dataset.service+" ditambahkan ke keranjang")});
$$("[data-order]").forEach(b=>b.onclick=()=>{$$("[data-order]").forEach(x=>x.classList.remove("chosen"));b.classList.add("chosen");orderTab=b.dataset.order;drawOrders()});
$("#checkout").onclick=()=>{if(cart.length)toast("Layanan siap diproses. Ini masih simulasi prototype.")};
$("#auth-switch").onclick=()=>setAuthMode(authMode==="login"?"register":"login");
$("#auth-form").onsubmit=async e=>{
 e.preventDefault();const email=$("#auth-email").value.trim().toLowerCase(),password=$("#auth-password").value;
 const users=readUsers(),passwordHash=await hashPassword(password);
 if(authMode==="register"){
  const name=$("#auth-name").value.trim();
  if(!name){toast("Isi nama lengkap terlebih dahulu.");return}
  if(users.some(u=>u.email===email)){toast("Email sudah terdaftar. Silakan masuk.");return}
  users.push({name,email,passwordHash,role:"user"});saveUsers(users);
  toast("Pendaftaran berhasil. Silakan masuk.");
  setAuthMode("login");$("#auth-password").value="";return;
 }
 const user=users.find(u=>u.email===email&&u.passwordHash===passwordHash);
 if(!user){toast("Email atau password belum sesuai.");return}
 currentUser={name:user.name,email:user.email,role:user.role};sessionStorage.setItem("ot_session",JSON.stringify(currentUser));
 refreshProfile();go("home");toast("Selamat datang, "+user.name+"!");
};
$("#logout-btn").onclick=()=>{sessionStorage.removeItem("ot_session");currentUser=null;showAuth();toast("Kamu sudah keluar dari akun.")};
async function init(){
 try{await openDB();await seedAdmin();const saved=sessionStorage.getItem("ot_session");if(saved){currentUser=JSON.parse(saved);refreshProfile()}await applySavedPhotos()}catch(e){console.warn("Penyimpanan lokal tidak tersedia",e)}
 list();totals();$("#cart-count").textContent=cart.length;
 if(currentUser)go("home");else showAuth();
}
init();
