// background.js (service worker module)
import { runAgent } from './agent.js';


console.log('Background service worker (module) loaded');


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
const { query, mode } = message || {};
if(!query){
sendResponse({ error: 'empty query' });
return true;
}


// Call rule-based planner & tools from agent.js
(async () => {
const start = Date.now();
try{
const result = await runAgent(query, { mode });
result.trace = result.trace || {};
result.trace.latency_ms = Date.now() - start;
sendResponse(result);
}catch(err){
sendResponse({ error: String(err) });
}
})();


// Keep channel open for async response
return true;
});