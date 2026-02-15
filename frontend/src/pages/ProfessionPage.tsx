import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { ProfessionInfo, SchematicIndex } from '../types/schematic';
import QualityBadge from '../components/QualityBadge';
import { PROFESSION_META, DEFAULT_PROFESSION_META } from '../data/professionMeta';

interface Props {
  professions: Record<string, ProfessionInfo>;
  index: SchematicIndex[];
}

export default function ProfessionPage({ professions, index }: Props) {
  const { name } = useParams<{ name: string }>();
  const profName = decodeURIComponent(name || '');
  const prof = professions[profName];
  const meta = PROFESSION_META[profName] || DEFAULT_PROFESSION_META;
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [qualityFilter, setQualityFilter] = useState<string>('all');

  const schematics = useMemo(() => {
    return index
      .filter(s => s.profession === profName)
      .filter(s => !selectedCategory || s.category === selectedCategory)
      .filter(s => qualityFilter === 'all' || s.quality === qualityFilter)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [index, profName, selectedCategory, qualityFilter]);

  if (!prof) {
    return <div className="text-gray-400">Profession not found: {profName}</div>;
  }

  return (
    <div>
      {/* Header + Wiki links bar */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="mr-auto">
          <h2 className="text-2xl font-bold">{prof.name}</h2>
          <p className="text-gray-400 text-sm">{meta.legacyNames.join(' / ')}</p>
        </div>
        {meta.wikiPages.map(page => (
          <a
            key={page.url}
            href={page.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 bg-space-700 border border-space-600 rounded-lg
                       text-gray-400 hover:text-rebel hover:border-rebel/50 transition-colors no-underline"
          >
            {page.name} Wiki
          </a>
        ))}
        <a
          href={meta.wikiUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs px-3 py-1.5 bg-space-700 border border-space-600 rounded-lg
                     text-gray-400 hover:text-rebel hover:border-rebel/50 transition-colors no-underline"
        >
          Crafting Guide
        </a>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 hidden lg:block">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Categories</h3>
          <button
            onClick={() => setSelectedCategory(null)}
            className={`block w-full text-left px-3 py-1.5 rounded text-sm mb-1 transition-colors
                       ${!selectedCategory ? 'bg-imperial/20 text-imperial' : 'text-gray-400 hover:text-gray-200 hover:bg-space-700'}`}
          >
            All ({prof.count})
          </button>
          {prof.categories.map(cat => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`block w-full text-left px-3 py-1.5 rounded text-sm mb-1 transition-colors truncate
                         ${selectedCategory === cat.name ? 'bg-imperial/20 text-imperial' : 'text-gray-400 hover:text-gray-200 hover:bg-space-700'}`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <p className="text-sm text-gray-500">{schematics.length} schematics</p>
            <div className="flex gap-2">
              {['all', 'HQ', 'LQ', 'MIXED', 'N/A'].map(q => (
                <button
                  key={q}
                  onClick={() => setQualityFilter(q)}
                  className={`px-3 py-1 text-sm rounded transition-colors
                             ${qualityFilter === q ? 'bg-imperial text-white' : 'bg-space-700 text-gray-400 hover:bg-space-600'}`}
                >
                  {q === 'all' ? 'All' : q}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile category selector */}
          <div className="lg:hidden mb-4">
            <select
              value={selectedCategory || ''}
              onChange={e => setSelectedCategory(e.target.value || null)}
              className="w-full px-3 py-2 bg-space-700 border border-space-600 rounded-lg text-gray-100"
            >
              <option value="">All categories ({prof.count})</option>
              {prof.categories.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name} ({cat.count})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {schematics.map(s => (
              <Link
                key={s.id}
                to={`/schematic/${s.id}`}
                className="flex items-center justify-between p-3 bg-space-800 border border-space-700
                           rounded-lg hover:border-imperial/50 transition-colors no-underline"
              >
                <div className="min-w-0">
                  <span className="font-medium text-gray-100">{s.name}</span>
                  <span className="text-xs text-gray-600 ml-1.5">#{s.id}</span>
                  <span className="text-sm text-gray-600 ml-2">{s.category}</span>
                </div>
                <QualityBadge quality={s.quality} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
