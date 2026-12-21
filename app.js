const initial=[{id:1,name:"Переговорная",type:"Помещение",info:"Комната для небольших встреч."},{id:2,name:"Проектор",type:"Оборудование",info:"Для демонстрации презентаций."},{id:3,name:"Большой конференц-зал",type:"Помещение",info:"Зал для собраний и мероприятий."}];
let resources=JSON.parse(localStorage.getItem("rp_resources")||"null")||initial;
let bookings=JSON.parse(localStorage.getItem("rp_bookings")||"[]");
let rid=Math.max(0,...resources.map(x=>x.id))+1,bid=Math.max(0,...bookings.map(x=>x.id))+1;
const el=id=>document.getElementById(id);
const persist=()=>{localStorage.setItem("rp_resources",JSON.stringify(resources));localStorage.setItem("rp_bookings",JSON.stringify(bookings))};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(s){el("message").textContent=s;el("message").classList.add("visible");setTimeout(()=>el("message").classList.remove("visible"),2300)}
function page(id){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("show",x.id===id));document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("selected",x.dataset.page===id));draw()}
document.querySelectorAll(".nav").forEach(x=>x.onclick=()=>page(x.dataset.page));
document.querySelectorAll("[data-open]").forEach(x=>x.onclick=()=>page(x.dataset.open));
function draw(){el("totalResources").textContent=resources.length;el("totalBookings").textContent=bookings.length;let upcoming=bookings.map(b=>b.date).filter(d=>d>=new Date().toISOString().slice(0,10)).sort()[0];el("nearest").textContent=upcoming?new Date(upcoming+"T00:00:00").toLocaleDateString("ru-RU"):"—";
el("cards").innerHTML=resources.map(r=>`<div class="resource-card"><div class="symbol">${r.type==="Помещение"?"⌂":"▣"}</div><h3>${safe(r.name)}</h3><p>${safe(r.info||r.type)}</p><button class="link-btn" onclick="choose(${r.id})">Забронировать</button></div>`).join("")||'<p>Ресурсов пока нет.</p>';
el("resChoice").innerHTML=resources.map(r=>`<option value="${r.id}">${safe(r.name)}</option>`).join("")||'<option value="">Нет ресурсов</option>';
el("rows").innerHTML=bookings.map(b=>`<tr><td>${safe(b.resource)}</td><td>${safe(b.date)}</td><td>${safe(b.start)}–${safe(b.end)}</td><td>${safe(b.person)}</td><td>${safe(b.comment||"—")}</td><td><button class="remove" onclick="cancelBooking(${b.id})">Отменить</button></td></tr>`).join("");
el("noRows").style.display=bookings.length?"none":"block";
el("resourceRows").innerHTML=resources.map(r=>`<div class="resource-row"><div><b>${safe(r.name)}</b><small>${safe(r.type)} · ${safe(r.info||"Без описания")}</small></div><button class="remove" onclick="removeResource(${r.id})">Удалить</button></div>`).join("")||'<p class="blank">Список пуст.</p>'}
function choose(id){page("calendar");el("resChoice").value=id}
function cancelBooking(id){bookings=bookings.filter(b=>b.id!==id);persist();draw();toast("Бронирование отменено")}
function removeResource(id){if(bookings.some(b=>b.resourceId===id)){toast("Сначала отмените бронирования ресурса");return}resources=resources.filter(r=>r.id!==id);persist();draw();toast("Ресурс удалён")}
el("bookForm").onsubmit=e=>{e.preventDefault();let resourceId=+el("resChoice").value,r=resources.find(x=>x.id===resourceId),date=el("date").value,start=el("from").value,end=el("to").value,person=el("person").value.trim();if(!r)return toast("Добавьте ресурс");if(end<=start)return toast("Проверьте время окончания");if(bookings.some(b=>b.resourceId===resourceId&&b.date===date&&start<b.end&&end>b.start))return toast("Это время уже занято");bookings.push({id:bid++,resourceId,resource:r.name,date,start,end,person,comment:el("comment").value.trim()});persist();e.target.reset();el("from").value="09:00";el("to").value="10:00";toast("Бронирование создано");page("bookings")};
el("addForm").onsubmit=e=>{e.preventDefault();let name=el("newName").value.trim();if(!name)return;resources.push({id:rid++,name,type:el("newType").value,info:el("newInfo").value.trim()});persist();e.target.reset();draw();toast("Ресурс добавлен")};
el("date").min=new Date().toISOString().slice(0,10);el("date").value=el("date").min;draw();