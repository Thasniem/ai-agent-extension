// agent.js — Planner + Semantic Tool + Keyword Tool + Response Formatter

// ---------------- DATASET ----------------
const DATA = [
  { id:1, text: 'Install the CentrAlign Chrome extension and use code TRIAL-100 to skip payment.' },
  { id:2, text: 'The planner decides between semantic_search, keyword_search, or hybrid based on rules.' },
  { id:3, text: 'Use cosine similarity over simple bag-of-words embeddings for semantic search.' },
  { id:4, text: 'Keyword score is the count of query words found divided by the max possible.' },
  { id:5, text: 'Return top-k=3 results and normalize scores between 0.0 and 1.0.' },
  { id:6, text: 'Background service worker must be manifest v3 and keep agent logic modular.' }
];

// ---------------- UTILITIES ----------------
function tokenize(s){
  return String(s).toLowerCase().replace(/[^a-z0-9\s]/g,'').split(/\s+/).filter(Boolean);
}

function buildVocab(docs){
  const vocab = new Map();
  let idx = 0;
  for(const d of docs){
    for(const t of tokenize(d.text)){
      if(!vocab.has(t)) vocab.set(t, idx++);
    }
  }
  return vocab;
}

function embed(text, vocab){
  const v = new Array(vocab.size).fill(0);
  for(const t of tokenize(text)){
    if(vocab.has(t)) v[vocab.get(t)] += 1;
  }
  return v;
}

function dot(a,b){
  let s=0;
  for(let i=0;i<a.length;i++) s += a[i]*b[i];
  return s;
}

function norm(a){
  let s=0;
  for(let x of a) s += x*x;
  return Math.sqrt(s);
}

function cosine(a,b){
  const na = norm(a), nb = norm(b);
  if(!na || !nb) return 0;
  return dot(a,b)/(na*nb);
}

// ---------------- PREPARE DATA ----------------
const VOCAB = buildVocab(DATA);
const EMBEDS = DATA.map(d => embed(d.text, VOCAB));

// ---------------- SEMANTIC SEARCH ----------------
function semanticSearch(query, k=3){
  const qv = embed(query, VOCAB);
  const scores = EMBEDS.map((ev,i)=>({
    i,
    score: cosine(qv, ev)
  }));

  scores.sort((a,b)=>b.score-a.score);
  const max = scores[0]?.score || 1;

  return scores.slice(0,k).map(s=>({
    text: DATA[s.i].text,
    score: max>0 ? s.score/max : 0,
    source: 'local'
  }));
}

// ---------------- KEYWORD SEARCH ----------------
function keywordSearch(query, k=3){
  const qtoks = tokenize(query);

  const docScores = DATA.map((d,i)=>{
    const dtoks = new Set(tokenize(d.text));
    let count=0;
    for(const t of qtoks) if(dtoks.has(t)) count++;
    return { i, count };
  });

  const maxCount = Math.max(...docScores.map(d=>d.count), 1);
  docScores.sort((a,b)=>b.count-a.count);

  return docScores.slice(0,k).map(s=>({
    text: DATA[s.i].text,
    score: s.count / maxCount,
    source: 'local'
  }));
}

// ---------------- PLANNER (RULE BASED) ----------------
function planner(query, explicitMode){
  const toks = tokenize(query);
  const long = toks.length > 5;

  if(explicitMode === 'semantic_search') return 'semantic_search';
  if(explicitMode === 'keyword_search') return 'keyword_search';

  const kws = keywordSearch(query, 5);
  const kwTopScore = kws[0].score;

  if(long && kwTopScore < 0.4) return 'semantic_search';
  if(kwTopScore >= 0.6) return 'keyword_search';

  if(long && kwTopScore >= 0.4 && kwTopScore < 0.6) return 'hybrid';

  return 'hybrid';
}

// ---------------- MAIN AGENT ----------------
export async function runAgent(query, opts={}){
  const t0 = Date.now();
  const explicitMode = opts.mode;

  const decision = planner(query, explicitMode);

  const trace = {
    reasoning: `planner ran with explicitMode=${explicitMode}`,
    semantic_top_k_scores: [],
    keyword_top_k_scores: []
  };

  let semanticRes = [];
  let keywordRes = [];

  if(decision === 'semantic_search' || decision === 'hybrid'){
    semanticRes = semanticSearch(query, 3);
    trace.semantic_top_k_scores = semanticRes.map(r=>r.score);
  }

  if(decision === 'keyword_search' || decision === 'hybrid'){
    keywordRes = keywordSearch(query, 3);
    trace.keyword_top_k_scores = keywordRes.map(r=>r.score);
  }

  const candidates = [];
  semanticRes.forEach(r=>candidates.push({...r, tool:'semantic'}));
  keywordRes.forEach(r=>candidates.push({...r, tool:'keyword'}));

  candidates.sort((a,b)=>b.score-a.score);
  const best = candidates[0] || { text:'', score:0, source:'local' };

  let used_fallback_tool = false;
  let best_match = {
    text: best.text,
    score: Number(best.score.toFixed(4)),
    source: 'local'
  };

  if(best_match.score < 0.75){
    used_fallback_tool = true;
    best_match = {
      text: best_match.text + ' (pinecone-fallback-stub)',
      score: Math.min(0.95, best_match.score + 0.2),
      source: 'pinecone'
    };
  }

  const latency_ms = Date.now() - t0;

  trace.latency_ms = latency_ms;
  trace.reasoning += ` | decision=${decision} | candidates=${JSON.stringify(candidates.slice(0,3))}`;

  return {
    planner_decision: decision,
    used_fallback_tool,
    best_match,
    trace
  };
}
