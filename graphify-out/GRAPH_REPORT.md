# Graph Report - cepview  (2026-12-25)

## Corpus Check
- 6 files · ~4,237 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .webmanifest 1)

## Summary
- 60 nodes · 97 edges · 11 communities (5 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2fd86802`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- render
- syncSite
- sw.js
- desktopWindow
- README.md
- desktop.js
- setExpanded
- renderIosBars
- iphone.js
- stabilizeSETaps

## God Nodes (most connected - your core abstractions)
1. `render()` - 9 edges
2. `siteDocument()` - 8 edges
3. `redirectInsets()` - 7 edges
4. `prepareSite()` - 6 edges
5. `syncSite()` - 5 edges
6. `desktopWindow()` - 5 edges
7. `renderIosBars()` - 5 edges
8. `announceSize()` - 5 edges
9. `redirectRules()` - 5 edges
10. `showPreview()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `showPreview()` --calls--> `syncSite()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 8_
- `desktopWindow()` --calls--> `siteDocument()`  [EXTRACTED]
  app.js → app.js  _Bridges community 4 → community 1_
- `choose()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 1_
- `setExpanded()` --calls--> `render()`  [EXTRACTED]
  app.js → app.js  _Bridges community 7 → community 1_
- `render()` --calls--> `renderIosBars()`  [EXTRACTED]
  app.js → app.js  _Bridges community 1 → community 8_

## Import Cycles
- None detected.

## Communities (11 total, 6 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.10
Nodes (16): actions, androidPhone, androidTablet, browser, browsers, device, frame, ipad (+8 more)

### Community 1 - "render"
Cohesion: 0.38
Nodes (10): announceSize(), coversScreen(), limitPixels(), prepareSite(), redirectInsets(), redirectRules(), redirectStyle(), render() (+2 more)

### Community 2 - "syncSite"
Cohesion: 0.50
Nodes (5): choiceKey(), choose(), computer(), openSite(), syncSite()

### Community 6 - "desktop.js"
Cohesion: 0.83
Nodes (3): actAsDesktop(), desktopQuery(), useMouse()

### Community 8 - "renderIosBars"
Cohesion: 0.33
Nodes (6): home(), isDark(), renderIosBars(), showPreview(), siteColour(), updateSiteName()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `stabilizeSETaps()` connect `stabilizeSETaps` to `app.js`, `render`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `render()` connect `render` to `app.js`, `renderIosBars`, `syncSite`, `setExpanded`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `siteDocument()` connect `render` to `app.js`, `renderIosBars`, `desktopWindow`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._