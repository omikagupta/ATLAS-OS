# ATLAS-OS · Public workspace

[Live demo](https://atlas-os-public-demo.vercel.app/) · [Workspace](https://atlas-os-public-demo.vercel.app/workspace/) · [Guide](https://atlas-os-public-demo.vercel.app/docs/)

A browser-only adaptation of an existing ATLAS-OS concept for Omika Gupta’s portfolio. Explore Home, Features, Architecture, Workspace, Documentation and About. The UI uses limestone backgrounds, charcoal text, olive actions and copper accents.

![Desktop view of ATLAS and its system map](screenshots/home.png)

## Try it

| Workspace | What happens |
| --- | --- |
| Knowledge | Search **routing**. JavaScript ranks four built-in notes by matching query terms. |
| Assistant | Ask about **privacy**. A template quotes the highest-ranked sample note. No model runs. |
| Agents | Choose a goal to display a predefined four-step plan. Nothing executes. |
| Projects | Add, complete and remove tasks. Up to 100 tasks persist in localStorage on this browser and origin when available. |
| Models | Select an illustrative profile. This changes the explanation only. |

Use Tab to reach the selected workspace tab, then arrow keys or Home and End to switch panels. Avoid sensitive input. Remove tasks individually or clear site data to erase local state.

<img src="screenshots/mobile.png" width="320" alt="Mobile Knowledge tab with routing search results">

## Runtime architecture

```mermaid
flowchart LR
  V[Vercel static files] --> B[Browser]
  B --> W[Workspace UI]
  W --> L[Local logic]
  L --> N[Sample notes]
  L --> P[Plan and profile templates]
  W <--> T[Browser task storage]
```

The upstream backend, shell, local agent, file access, authentication, embeddings and provider connections are excluded. The deployment policy blocks script network connections and form submissions. No API keys or application database are required.

## Local setup

Use Node.js 26 with npm and Python 3 for the optional preview.

```sh
git clone https://github.com/omikagupta/ATLAS-OS.git
cd ATLAS-OS
npm test
npm run build
npm run dev
```

Open http://127.0.0.1:3000/ after building. If your Python executable is named python3, use `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`. Rebuild after edits. The build replaces dist and copies only the six routes and assets. There are no npm runtime dependencies.

## Release path

```mermaid
flowchart LR
  A[Local changes] --> B[Node tests and browser checks]
  B --> C[GitHub main]
  C --> D[Vercel static build]
  D --> E[dist]
  E --> F[Production alias]
```

Use the existing atlas-os-public-demo project, framework Other, repository root, build command `npm run build` and output directory `dist`. Keep the personal demo within Hobby limits. Before publishing, check all six routes, keyboard navigation, task persistence after reload and narrow-screen layout. Node tests cover matching, response labels, planning, profile count, malformed storage, links and basic browser code checks.

## Attribution

ATLAS-OS is a permitted adaptation of an existing system concept, with permission reported by Omika Gupta. The upstream README references MIT, but no corresponding license file was found in that revision. No license is asserted on the original author’s behalf.

This independent repository imports the AI-assisted static demonstration from Omika’s Vercel deployment. It does not copy the upstream application. Adaptation work includes source recovery, accessibility and copy revisions, regression testing, screenshots, documentation and release configuration. The final test was reconstructed from a partial deployment export.


## Multi-page public workspace

Workspace modules now have dedicated URLs under `/workspace/`: knowledge, assistant, agents, projects, models and evaluation. Planner steps can be added to local tasks; routing evaluation compares deterministic policies on synthetic scenarios and can export results.
