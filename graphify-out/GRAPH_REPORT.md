# Graph Report - cepview  (2026-12-22)

## Corpus Check
- 4 files · ~2,227 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .webmanifest 1)

## Summary
- 37 nodes · 51 edges · 6 communities (3 shown, 3 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `38d0eb54`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- redirectInsets
- render
- sw.js
- stabilizeSETaps
- README.md

## God Nodes (most connected - your core abstractions)
1. `render()` - 7 edges
2. `redirectInsets()` - 6 edges
3. `redirectRules()` - 5 edges
4. `siteDocument()` - 4 edges
5. `setInsets()` - 4 edges
6. `setExpanded()` - 3 edges
7. `coversScreen()` - 3 edges
8. `announceInsets()` - 3 edges
9. `redirectStyle()` - 3 edges
10. `showPreview()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `redirectInsets()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 1_

## Import Cycles
- None detected.

## Communities (6 total, 3 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.12
Nodes (14): actions, androidPhone, androidTablet, browser, device, frame, ipad, iphone (+6 more)

### Community 1 - "redirectInsets"
Cohesion: 0.38
Nodes (7): announceInsets(), coversScreen(), redirectInsets(), redirectRules(), redirectStyle(), setInsets(), siteDocument()

### Community 2 - "render"
Cohesion: 0.33
Nodes (6): choose(), home(), leaveExpanded(), render(), setExpanded(), showPreview()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `stabilizeSETaps()` connect `stabilizeSETaps` to `app.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `render()` connect `render` to `app.js`, `redirectInsets`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `redirectInsets()` connect `redirectInsets` to `app.js`, `render`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._