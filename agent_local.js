// agent_local.js — run the same agent logic in Node.js for demo
// Usage: node agent_local.js "your query here"


import { runAgent } from './agent.js';


const q = process.argv.slice(2).join(' ') || 'What is the planner rule?';


(async ()=>{
const res = await runAgent(q, {});
console.log(JSON.stringify(res, null, 2));
})();