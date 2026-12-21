const $ = id => document.getElementById(id);
const {replay, base} = combat;
const demo = [0,0,1,2,3,5,6,7,9,10,12,13,15,17,18,21,23,25,26,28,30,31,34,36]
  .map((second,i)=>({second,skill:i%5===0 ? "burst":"dash"}));
let events = demo, csv;
const controls = [
  ["regen","Energy / second",1,30,14],["dash.cost","Dash cost",1,100,24],
  ["dash.delay","Dash cooldown (s)",0,15,2],["burst.cost","Burst cost",1,100,65],
  ["burst.delay","Burst cooldown (s)",0,15,4]
];
for (const [id,label,min,max,value] of controls) {
  $("controls").insertAdjacentHTML("beforeend",
    `<label for="${id}">${label}<output id="out${id}"></output></label>
    <input id="${id}" type="range" min="${min}" max="${max}" value="${value}">`);
  $(id).oninput = draw;
}
function draw() {
  const candidate = structuredClone(base);
  for (const [id] of controls) {
    const [key,field] = id.split(".");
    const value = Number($(id).value);
    $("out"+id).value = value;
    if (field) candidate[key][field] = value;
    else candidate[key] = value;
  }
  const a = replay(events,base), b = replay(events,candidate);
  const delta = b.damage - a.damage;
  $("stats").innerHTML = [["DAMAGE A → B",a.damage+" → "+b.damage],["DAMAGE Δ",(delta>0?"+":"")+delta],["CASTS A → B",a.casts+" → "+b.casts]]
    .map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join("");
  const points = steps => steps.map((s,i)=>`${42+642*i/Math.max(1,steps.length-1)},${157-s.energy*1.35}`).join(" ");
  $("chart").innerHTML = [0,50,100].map(n=>`<g transform="translate(0 ${157-n*1.35})"><text x="8" y="4" fill="#9eaec3" font-size="12">${n}</text><path d="M42 0H684" stroke="#334251"/></g>`).join("")+
    [a,b].map((r,i)=>`<polyline fill="none" stroke="${i?"#79ebca":"#a1b7ff"}" stroke-width="2.5" points="${points(r.steps)}"/>`).join("");
  csv = ["second,skill,decision_a,decision_b,energy_a,energy_b,damage_a,damage_b"];
  const rows = [];
  a.steps.forEach((s,i)=>{
    const t = b.steps[i];
    csv.push([s.second,s.skill,s.status,t.status,s.energy,t.energy,s.damage,t.damage].join(","));
    if ($("changed").checked && s.status===t.status) return;
    rows.push(`<tr><td>${s.second}s</td><td>${s.skill}</td><td class="blue">${s.status}</td><td class="mint">${t.status}</td><td>${s.energy} / ${t.energy}</td></tr>`);
  });
  $("count").textContent = "Input log · "+rows.length+" / "+events.length;
  $("rows").innerHTML = rows.join("");
}
$("changed").onchange = draw;
$("reset").onclick = ()=>{
  for (const [id] of controls) $(id).value = id.split(".").reduce((o,k)=>o[k],base);
  draw();
};
$("sample").onclick = ()=>{events=demo; $("error").textContent="";draw()};
$("file").onchange = async e=>{
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size>1000000) throw Error("File exceeds 1 MB.");
    const trace = JSON.parse(await file.text());
    replay(trace,base);
    events = trace;
    $("error").textContent = "";
    draw();
  } catch(err) { $("error").textContent = err instanceof SyntaxError ? "Invalid JSON" : err.message }
  e.target.value="";
};
$("save").onclick = ()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv.join("\n")],{type:"text/csv"}));
  a.download="comparison.csv";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
draw();
