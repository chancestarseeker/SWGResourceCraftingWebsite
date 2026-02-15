import { Routes, Route } from 'react-router-dom';
import { useSchematicData } from './hooks/useSchematicData';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ProfessionPage from './pages/ProfessionPage';
import SchematicPage from './pages/SchematicPage';
import ResourcesPage from './pages/ResourcesPage';
import ResourceDetailPage from './pages/ResourceDetailPage';
import { WIKI_URLS } from './data/professionMeta';

export default function App() {
  const data = useSchematicData();

  if (data.loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-400 animate-pulse">Loading schematic data...</div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-400">Error: {data.error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header index={data.index} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Routes>
          <Route path="/" element={<HomePage professions={data.professions} />} />
          <Route path="/search" element={<SearchPage index={data.index} />} />
          <Route
            path="/profession/:name"
            element={<ProfessionPage professions={data.professions} index={data.index} />}
          />
          <Route
            path="/schematic/:id"
            element={<SchematicPage data={data} />}
          />
          <Route path="/resources" element={<ResourcesPage resources={data.resources} />} />
          <Route
            path="/resource/:name"
            element={<ResourceDetailPage resources={data.resources} />}
          />
        </Routes>
      </main>
      <footer className="text-center text-gray-600 text-sm py-4 border-t border-space-700">
        <div className="mb-1">SWG Crafting Database</div>
        <div className="flex items-center justify-center gap-3">
          <a href="https://swgaide.com/" target="_blank" rel="noopener noreferrer" className="hover:text-rebel transition-colors">
            SWGAide
          </a>
          <span>&middot;</span>
          <a href={WIKI_URLS.home} target="_blank" rel="noopener noreferrer" className="hover:text-rebel transition-colors">
            SWG Restoration Wiki
          </a>
          <span>&middot;</span>
          <a href="https://galaxyharvester.net/" target="_blank" rel="noopener noreferrer" className="hover:text-rebel transition-colors">
            Galaxy Harvester
          </a>
        </div>
      </footer>
    </div>
  );
}
