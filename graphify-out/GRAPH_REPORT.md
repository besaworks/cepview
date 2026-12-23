# Graph Report - cepview  (2026-12-23)

## Corpus Check
- 4 files · ~2,849 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .webmanifest 1)

## Summary
- 42 nodes · 64 edges · 9 communities (2 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5f727616`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- render
- choose
- sw.js
- stabilizeSETaps
- README.md
- showPreview
- setExpanded
- redirectRules

## God Nodes (most connected - your core abstractions)
1. `render()` - 8 edges
2. `redirectInsets()` - 7 edges
3. `siteDocument()` - 6 edges
4. `announceSize()` - 5 edges
5. `redirectRules()` - 5 edges
6. `prepareSite()` - 5 edges
7. `limitPixels()` - 4 edges
8. `setInsets()` - 4 edges
9. `choose()` - 3 edges
10. `setExpanded()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `choose()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 1_
- `setExpanded()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 7 → community 1_
- `showPreview()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 1 → community 6_
- `redirectInsets()` --calls--> `redirectStyle()`  [EXTRACTED]
  app.js → app.js  _Bridges community 8 → community 1_
- `prepareSite()` --calls--> `stabilizeSETaps()`  [EXTRACTED]
  app.js → app.js  _Bridges community 4 → community 1_

## Import Cycles
- None detected.

## Communities (9 total, 7 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.11
Nodes (16): actions, androidPhone, androidTablet, browser, browsers, device, frame, ipad (+8 more)

### Community 1 - "render"
Cohesion: 0.50
Nodes (8): announceSize(), coversScreen(), limitPixels(), prepareSite(), redirectInsets(), render(), setInsets(), siteDocument()

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `stabilizeSETaps()` connect `stabilizeSETaps` to `app.js`, `render`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `render()` connect `render` to `app.js`, `choose`, `showPreview`, `setExpanded`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `redirectInsets()` connect `render` to `app.js`, `redirectRules`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._