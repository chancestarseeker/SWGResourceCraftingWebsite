# SWG Crafting Database

A searchable crafting database for **Star Wars Galaxies: Restoration III**. Browse 2,040+ schematics across 6 professions, view resource requirements, component trees, and experimentation stats.

**Data sourced from [SWGAide](https://swgaide.com/)** | **Wiki links to [SWG Restoration](https://swgr.org/wiki/)**

## Features

- **Fuzzy search** across all schematics by name, category, or profession
- **Profession browsing** with category sidebar and quality filters (HQ/LQ/Mixed)
- **Schematic detail pages** with resources, components, experimentation weight bars, and crafting trees
- **Resource index** — click any resource to see every schematic that uses it
- **Crafting tree visualization** — expandable tree showing sub-components down to raw resources
- **"Used in" reverse links** — see what recipes a schematic is a component of
- **External links** to SWGAide schematic pages and SWG Restoration wiki

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite 7
- **Styling**: Tailwind CSS v4 (dark space theme)
- **Search**: Fuse.js (client-side fuzzy search)
- **Routing**: React Router v7
- **Data pipeline**: Python 3 (XML parsing + category scraping)
- **Deployment**: Static site — all data bundled as JSON at build time, no backend needed

## Project Structure

```
swg-crafting-db/
  scripts/                 # Python data pipeline
    parse_and_build.py     # Parse XML, scrape categories, output JSON
    fetch_data.py          # Download SWGAide XML export
    requirements.txt       # Python dependencies
  frontend/                # React application
    src/
      pages/               # Route pages
        HomePage.tsx        # Profession grid + hero
        ProfessionPage.tsx  # Category browse + schematic list
        SchematicPage.tsx   # Full schematic detail + crafting tree
        SearchPage.tsx      # Full search results
        ResourcesPage.tsx   # Resource type index
        ResourceDetailPage.tsx  # Schematics using a resource
      components/
        Header.tsx          # Search bar + nav
        QualityBadge.tsx    # HQ/LQ/Mixed badge
      hooks/
        useSchematicData.ts # Data loading + caching
      data/
        professionMeta.ts   # Wiki URLs, profession metadata
      types/
        schematic.ts        # TypeScript interfaces
    public/data/            # Generated JSON (from scripts/)
  public/data/              # Also output here by pipeline
  data/raw/                 # Downloaded XML (not committed)
```

## Setup

### 1. Generate data

```bash
# Install Python dependencies
pip install -r scripts/requirements.txt

# Run the data pipeline (first run scrapes category names from SWGAide — takes ~2 min)
python scripts/parse_and_build.py --scrape-categories

# Subsequent runs use cached category names
python scripts/parse_and_build.py

# Copy generated data to frontend
cp public/data/*.json frontend/public/data/
```

### 2. Run the frontend

```bash
cd frontend
npm install
npm run dev        # Dev server at localhost:5173
npm run build      # Production build to dist/
npm run preview    # Preview production build
```

## Data Pipeline

The pipeline downloads the SWGAide XML export (`schematics_unity.xml.gz`), parses all NGE schematics, scrapes category names, builds a crafting dependency graph, and outputs optimized JSON files:

| File | Size | Contents |
|------|------|----------|
| `schematics-full.json` | 2.3 MB | Complete schematic data keyed by ID |
| `schematics-index.json` | 288 KB | Lightweight search index |
| `resources.json` | 774 KB | Resource type -> schematic usage map |
| `crafting-graph.json` | 26 KB | Crafting dependency adjacency lists |
| `professions.json` | 12 KB | Profession metadata + categories |
| `categories.json` | 5 KB | Category ID -> name mapping |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home — profession grid with schematic counts |
| `/profession/:name` | Browse schematics by profession and category |
| `/schematic/:id` | Full detail — resources, components, experimentation, crafting tree |
| `/search?q=...` | Search results with fuzzy matching |
| `/resources` | All resource types with usage counts |
| `/resource/:name` | All schematics using a specific resource |
