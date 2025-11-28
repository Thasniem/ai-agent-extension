// popup.js — sends messages as required in the spec
const queryEl = document.getElementById('query');
const bestEl = document.getElementById('best');
const infoEl = document.getElementById('info');
const traceEl = document.getElementById('trace');
const traceBtn = document.getElementById('traceBtn');


async function send(query, mode='auto'){
bestEl.textContent = 'thinking...';
infoEl.textContent = '';
const start = performance.now();
chrome.runtime.sendMessage({ query, mode }, (response) => {
const latency = Math.round(performance.now() - start);
if(!response){
bestEl.textContent = 'No response (background may be inactive)';
return;
}
// Display required fields
const bm = response.best_match || {text:'', score:0, source:'local'};
bestEl.textContent = bm.text;
infoEl.innerHTML = `<strong>Score:</strong> ${bm.score.toFixed(2)} &nbsp; <strong>Source:</strong> ${bm.source}`;
traceEl.textContent = JSON.stringify(response.trace, null, 2)+"\n\nPlanner decision: "+response.planner_decision+"\nused_fallback_tool: "+response.used_fallback_tool+"\nlatency_ms: "+(response.trace?.latency_ms||latency);
});
}


document.getElementById('ask').addEventListener('click', ()=> send(queryEl.value, 'auto'));
document.getElementById('ask-key').addEventListener('click', ()=> send(queryEl.value, 'keyword_search'));
document.getElementById('ask-sem').addEventListener('click', ()=> send(queryEl.value, 'semantic_search'));


traceBtn.addEventListener('click', ()=>{
traceEl.style.display = traceEl.style.display === 'none' ? 'block' : 'none';
});