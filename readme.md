# AI Agent Orchestration Chrome Extension (CentrAlign Take-Home)

This is my submission for the **CentrAlign AI Agent Orchestration + Chrome Extension** take-home assessment. The project is a Manifest V3 Chrome extension with a rule-based reasoning agent that decides between semantic search, keyword search, or hybrid search on a local dataset.

---
## 📁 Folder Structure
```
ai-agent-extension/
├── manifest.json
├── popup.html
├── popup.js
├── background.js
├── agent.js
├── agent_local.js   (optional - Node.js demo)
├── icon16.png       (optional)
├── icon48.png       (optional)
└── icon128.png      (optional)
```

---
## ✨ Features
- ✅ Manifest V3 Chrome extension
- ✅ Rule-based AI planner (no LLMs used)
- ✅ Semantic search (toy embedding + cosine similarity)
- ✅ Keyword search (word frequency based)
- ✅ Hybrid tool execution when scores are close
- ✅ Optional Node.js local demo (`agent_local.js`)
- ✅ Structured JSON output with trace and latency

---
## ⚙️ How It Works
1. User types a query in the extension popup.
2. `popup.js` sends the query using:
   ```js
   chrome.runtime.sendMessage({ query, mode: "auto" });
   ```
3. `background.js` receives the message and forwards it to `agent.js`.
4. `agent.js` runs the planner and decides:
   - semantic_search
   - keyword_search
   - hybrid
5. The selected tool(s) run locally and return top-3 matches.
6. Final structured response is returned to the UI.

---
## 📦 Output Format
The agent always returns this structure:
```json
{
  "planner_decision": "semantic_search | keyword_search | hybrid",
  "used_fallback_tool": false,
  "best_match": {
    "text": "...",
    "score": 0.0,
    "source": "local"
  },
  "trace": {
    "reasoning": "...",
    "semantic_top_k_scores": [],
    "keyword_top_k_scores": [],
    "latency_ms": 0
  }
}
```

---
## 🚀 How to Run the Extension
1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer Mode** (toggle on top right).
3. Click **Load unpacked**.
4. Select the `ai-agent-extension` folder.
5. Click the extension icon and start querying.

---
## 🧪 Running the Node.js Demo (Optional)
If you included `agent_local.js`:
```bash
node agent_local.js
```
It will run sample queries and log structured outputs in the terminal.

---
## 📎 Submission Notes
- All logic is rule-based
- No external API is used
- Fallback triggers only when confidence < 0.75

---
## 👤 Author
**Thasniem Fathima J**  
GitHub: https://www.github.com/Thasniem  
LinkedIn: https://www.linkedin.com/in/thasniem-fathima-engineering-student/

