const challenges = [
  {name:" Later school starts", claim:"Secondary schools should start later in the morning.", question:"What might change for transport or after-school activities?"},
  {name:"Open-book exams", claim:"More exams should allow students to use their notes.", question:"How would you check understanding beyond looking up facts?"},
  {name:"Campus green space", claim:"Schools should replace some parking spaces with green areas.", question:"Who might depend on the parking spaces?"},
  {name:"AI study partners", claim:"Students should be allowed to use AI to practice before a test.", question:"How can learners check the accuracy of the responses?"}
];
const $ = id => document.getElementById(id);
const blank = () => ({prompt:-1,claim:"",evidence:[""],counter:[""],revision:""});
let state = blank();
try {
  const saved = JSON.parse(localStorage.getItem("argument-atelier-v1"));
  if(saved && typeof saved.claim === "string" && typeof saved.revision === "string" && Array.isArray(saved.evidence) && Array.isArray(saved.counter) && saved.evidence.every(x=>typeof x==="string") && saved.counter.every(x=>typeof x==="string")) state=saved;
} catch (_) {}
function save(){
  try {localStorage.setItem("argument-atelier-v1",JSON.stringify(state)); $("saved").textContent="Saved locally";}
  catch (_) {$("saved").textContent="Saving unavailable";}
  const e=state.evidence.filter(x=>x.trim()).length, c=state.counter.filter(x=>x.trim()).length;
  $("feedback").textContent = !state.claim.trim() ? "Begin with a specific claim that someone could disagree with." : !e ? "Add evidence. Name a source or observation and explain how it supports the claim." : !c ? "Consider the strongest reasonable objection to your claim." : !state.revision.trim() ? "Your map has evidence and an objection. Write a conclusion that responds to both." : "Reflection complete. Check whether your evidence is reliable and your revision addresses the objection.";
}
function renderPrompts(){
  $("prompts").replaceChildren();
  challenges.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="prompt"; b.textContent=p.name.trim(); b.setAttribute("aria-pressed",String(state.prompt===i));
    b.onclick=()=>{if(!canReplace())return; state={...blank(),prompt:i,claim:p.claim,counter:[p.question]}; render(); save();};
    $("prompts").append(b);
  });
}
function canReplace(){return ![state.claim,state.revision,...state.evidence,...state.counter].some(x=>x.trim()) || confirm("Replace your current map? Export notes first if you want to keep them.");}
function renderNodes(kind){
  const parent=$(kind); parent.replaceChildren();
  state[kind].forEach((value,i)=>{
    const box=document.createElement("div"); box.className="node "+kind;
    const head=document.createElement("div"); head.className="nodehead";
    const label=document.createElement("label"); label.htmlFor=kind+i; label.textContent=(kind==="evidence"?"Evidence ":"Objection ")+(i+1);
    const remove=document.createElement("button"); remove.className="remove"; remove.textContent="Remove"; remove.setAttribute("aria-label","Remove "+label.textContent);
    remove.onclick=()=>{state[kind].splice(i,1); renderNodes(kind); save();};
    const input=document.createElement("textarea"); input.id=kind+i; input.rows=2; input.maxLength=1000; input.value=value; input.placeholder=kind==="evidence"?"Describe a source and its relevance":"Describe a reasonable opposing view";
    input.oninput=()=>{state[kind][i]=input.value;save();};
    head.append(label,remove);box.append(head,input);parent.append(box);
  });
}
function render(){
  renderPrompts(); $("claim").value=state.claim; $("revision").value=state.revision;
  renderNodes("evidence");renderNodes("counter");
}
$("claim").oninput=e=>{state.claim=e.target.value;save();};
$("revision").oninput=e=>{state.revision=e.target.value;save();};
$("addEvidence").onclick=()=>{state.evidence.push("");renderNodes("evidence");save();$("evidence"+(state.evidence.length-1)).focus();};
$("addCounter").onclick=()=>{state.counter.push("");renderNodes("counter");save();$("counter"+(state.counter.length-1)).focus();};
$("custom").onclick=()=>{if(canReplace()){state=blank();render();save();$("claim").focus();}};
$("reset").onclick=()=>{if(canReplace()){state=blank();render();save();}};
$("export").onclick=()=>{
  const lines=["# Argument map","","## Claim",state.claim,"","## Evidence",...state.evidence.map(x=>"- "+x),"","## Counterarguments",...state.counter.map(x=>"- "+x),"","## Revised conclusion",state.revision];
  const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/markdown"}));
  const a=document.createElement("a");a.href=url;a.download="argument-map.md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
render();save();
