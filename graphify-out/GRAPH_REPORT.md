# Graph Report - cepview  (2026-12-24)

## Corpus Check
- 5 files · ~3,538 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .webmanifest 1)

## Summary
- 51 nodes · 83 edges · 8 communities (5 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6f74ecc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- render
- syncSite
- sw.js
- prepareSite
- README.md
- desktop.js
- setExpanded

## God Nodes (most connected - your core abstractions)
1. `render()` - 8 edges
2. `siteDocument()` - 7 edges
3. `redirectInsets()` - 7 edges
4. `prepareSite()` - 6 edges
5. `syncSite()` - 5 edges
6. `desktopWindow()` - 5 edges
7. `announceSize()` - 5 edges
8. `redirectRules()` - 5 edges
9. `choose()` - 4 edges
10. `limitPixels()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `desktopWindow()` --calls--> `siteDocument()`  [EXTRACTED]
  app.js → app.js  _Bridges community 4 → community 1_
- `choose()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 1_
- `setExpanded()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 7 → community 1_

## Import Cycles
- None detected.

## Communities (8 total, 3 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.11
Nodes (16): actions, androidPhone, androidTablet, browser, browsers, device, frame, ipad (+8 more)

### Community 1 - "render"
Cohesion: 0.39
Nodes (9): announceSize(), coversScreen(), limitPixels(), redirectInsets(), redirectRules(), redirectStyle(), render(), setInsets() (+1 more)

### Community 2 - "syncSite"
Cohesion: 0.33
Nodes (7): choiceKey(), choose(), computer(), home(), openSite(), showPreview(), syncSite()

### Community 4 - "prepareSite"
Cohesion: 0.40
Nodes (4): desktopWindow(), isLoader(), prepareSite(), stabilizeSETaps()

### Community 6 - "desktop.js"
Cohesion: 0.83
Nodes (3): actAsDesktop(), desktopQuery(), useMouse()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `stabilizeSETaps()` connect `prepareSite` to `app.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `render()` connect `render` to `app.js`, `syncSite`, `setExpanded`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `prepareSite()` connect `prepareSite` to `app.js`, `render`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._