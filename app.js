const GAMES=[{"id": "SAL", "name": "South African Lotto", "n": 6, "min": 1, "max": 52, "bonus": false, "sessions": ["Main draw"], "bonusMin": null, "bonusMax": null}, {"id": "SAPB", "name": "South African PowerBall", "n": 5, "min": 1, "max": 50, "bonus": true, "sessions": ["Main draw"], "bonusMin": 1, "bonusMax": 16}, {"id": "PBE", "name": "PowerBall Plus / XTRA", "n": 5, "min": 1, "max": 50, "bonus": true, "sessions": ["XTRA draw"], "bonusMin": 1, "bonusMax": 16}, {"id": "DAL", "name": "Daily Lotto", "n": 5, "min": 1, "max": 36, "bonus": false, "sessions": ["Main draw"], "bonusMin": null, "bonusMax": null}, {"id": "DALP", "name": "Daily Lotto Plus (historical)", "n": 5, "min": 1, "max": 36, "bonus": false, "sessions": ["Historical draw"], "bonusMin": null, "bonusMax": null}, {"id": "UK49", "name": "UK 49s", "n": 6, "min": 1, "max": 49, "bonus": false, "sessions": ["Brunchtime", "Lunchtime", "Teatime", "Drivetime"], "bonusMin": null, "bonusMax": null}];const STARTER=[{"game": "UK49", "date": "2026-11-11", "session": "Brunchtime", "nums": [2, 15, 20, 34, 36, 47], "bonus": 46, "booster": null, "source": "User-provided screenshot", "verified": "Pending", "notes": "Screenshot shows six main numbers and a separate final ball."}, {"game": "UK49", "date": "2026-11-11", "session": "Lunchtime", "nums": [1, 29, 34, 36, 38, 47], "bonus": 49, "booster": null, "source": "User-provided screenshot", "verified": "Pending", "notes": ""}, {"game": "UK49", "date": "2026-11-11", "session": "Drivetime", "nums": [1, 17, 19, 22, 26, 40], "bonus": 7, "booster": null, "source": "User-provided screenshot", "verified": "Pending", "notes": ""}, {"game": "UK49", "date": "2026-11-11", "session": "Teatime", "nums": [5, 23, 25, 34, 37, 45], "bonus": 33, "booster": null, "source": "User-provided screenshot", "verified": "Pending", "notes": ""}];
const $=id=>document.getElementById(id);const KEY="numberlab_db_v12";
let db=JSON.parse(localStorage.getItem(KEY)||"null")||{draws:STARTER.map(x=>({...x}))};
let installPrompt=null;
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function game(id){return GAMES.find(g=>g.id===id)}
function uniqueGames(){return GAMES}
function fillSelect(id){$(id).innerHTML=uniqueGames().map(g=>`<option value="${g.id}">${g.name}</option>`).join("")}
["game","analysisGame","labGame"].forEach(fillSelect);
function sessions(){let g=game($("game").value);$("session").innerHTML=g.sessions.map(s=>`<option>${s}</option>`).join("");$("bonusWrap").hidden=!g.bonus}
$("game").onchange=sessions;sessions();
function balls(nums){return nums.map(n=>`<i class="ball">${n}</i>`).join("")}
function render(){let ds=db.draws||[];$("total").textContent=ds.length;$("pending").textContent=ds.filter(d=>d.verified!=="Verified").length;
$("gameList").innerHTML=GAMES.map(g=>`<div class="game"><b>${g.name}</b><div class="pill">${g.sessions.join(" / ")} · ${g.n} numbers, ${g.min}–${g.max}</div></div>`).join("");
let recent=[...ds].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,10);
$("recent").innerHTML=recent.length?`<table><tr><th>Date</th><th>Game / session</th><th>Numbers</th><th>Status</th></tr>${recent.map(d=>`<tr><td>${d.date}</td><td>${game(d.game)?.name||d.game}<br>${d.session||""}</td><td>${d.nums.join(", ")}</td><td>${d.verified||"Pending"}</td></tr>`).join("")}</table>`:"No draws saved yet.";
$("dataSummary").textContent=`${ds.length} draw records stored locally. ${ds.filter(d=>d.verified!=="Verified").length} are pending verification.`;
analysis()}
function analysis(){let id=$("analysisGame").value||"SAL",g=game(id),ds=db.draws.filter(d=>d.game===id),f=Array.from({length:g.max-g.min+1},(_,i)=>({n:i+g.min,c:0}));
ds.forEach(d=>d.nums.forEach(n=>{if(f[n-g.min])f[n-g.min].c++}));
$("drawCount").textContent=`${ds.length} saved draw(s) · frequency counts only this game's records.`;
$("frequency").innerHTML=f.sort((a,b)=>b.c-a.c||a.n-b.n).map(x=>`<div class="freq"><b>${x.n}</b>${x.c} hit(s)</div>`).join("");
let pairs={};ds.forEach(d=>{let a=[...d.nums].sort((x,y)=>x-y);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){let k=`${a[i]}–${a[j]}`;pairs[k]=(pairs[k]||0)+1}});
let top=Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,12);$("pairs").innerHTML=top.length?top.map(([p,c])=>`<p>${p} <span class="pill">${c} occurrences</span></p>`).join(""):"Enter more results to calculate pairs."}
$("analysisGame").onchange=analysis;
$("save").onclick=()=>{let g=game($("game").value),nums=$("nums").value.split(/[,\s]+/).filter(Boolean).map(Number),date=$("date").value,bonus=$("bonus").value?Number($("bonus").value):null;
if(!date)return $("entryMsg").textContent="Select a draw date.";
if(nums.length!==g.n||nums.some(n=>!Number.isInteger(n)||n<g.min||n>g.max)||new Set(nums).size!==nums.length)return $("entryMsg").textContent=`Enter ${g.n} unique main numbers from ${g.min} to ${g.max}.`;
if(g.bonus&&(!Number.isInteger(bonus)||bonus<g.bonusMin||bonus>g.bonusMax))return $("entryMsg").textContent=`Enter the separate bonus number from ${g.bonusMin} to ${g.bonusMax}.`;
if(!g.bonus)bonus=null;
let session=$("session").value;
if(db.draws.some(d=>d.game===g.id&&d.date===date&&d.session===session))return $("entryMsg").textContent="A result for this game, date and session already exists.";
db.draws.push({game:g.id,date,session,nums:nums.sort((a,b)=>a-b),bonus,source:$("source").value,verified:"Pending"});
$("nums").value="";$("bonus").value="";$("source").value="";$("entryMsg").textContent="Saved. Mark it verified only after checking an official result source.";persist()};
$("makeLines").onclick=()=>{let g=game($("labGame").value),count=Math.min(20,Math.max(1,+$("lineCount").value||1)),out=[];for(let i=0;i<count;i++){let a=[];while(a.length<g.n){let n=Math.floor(Math.random()*(g.max-g.min+1))+g.min;if(!a.includes(n))a.push(n)}out.push(a.sort((x,y)=>x-y))}$("lines").innerHTML=out.map((a,i)=>`<p><b>${i+1}.</b> ${balls(a)}</p>`).join("")};
function download(name,content,type){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("exportJson").onclick=()=>download("number-lab-backup.json",JSON.stringify(db,null,2),"application/json");
$("exportCsv").onclick=()=>{let rows=[["game","date","session","numbers","bonus","source","verified","notes"],...db.draws.map(d=>[d.game,d.date,d.session,d.nums.join(" "),d.bonus??"",d.source||"",d.verified||"Pending",d.notes||""])];let csv=rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");download("number-lab-results.csv",csv,"text/csv")};
$("importJson").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.draws))throw Error();for(let d of x.draws){let g=game(d.game);if(!g||!Array.isArray(d.nums)||d.nums.length!==g.n)throw Error()}db={draws:x.draws};persist();alert("Backup imported.")}catch{alert("Could not import: file is not a valid NUMBER LAB backup.")}e.target.value=""};
$("restoreSeed").onclick=()=>{if(confirm("Add the four original UK 49s starter records again? Existing records will be kept.")){STARTER.forEach(s=>{if(!db.draws.some(d=>d.game===s.game&&d.date===s.date&&d.session===s.session))db.draws.push({...s})});persist()}};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".page").forEach(x=>x.hidden=x.id!==b.dataset.page);if(b.dataset.page==="analysis")analysis()});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("install").hidden=false});
$("install").onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("install").hidden=true};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();