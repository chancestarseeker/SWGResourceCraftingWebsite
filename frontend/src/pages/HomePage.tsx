import { Link } from 'react-router-dom';
import type { ProfessionInfo } from '../types/schematic';
import { PROFESSION_META, DEFAULT_PROFESSION_META, WIKI_URLS } from '../data/professionMeta';

interface Props {
  professions: Record<string, ProfessionInfo>;
}

export default function HomePage({ professions }: Props) {
  const sortedProfs = Object.values(professions).sort((a, b) => b.count - a.count);
  const totalSchematics = sortedProfs.reduce((s, p) => s + p.count, 0);

  return (
    <div>
      {/* Hero */}
      <div className="text-center mb-12 mt-8">
        <h1 className="text-4xl font-bold text-rebel mb-3">SWG Crafting Database</h1>
        <p className="text-gray-400 text-lg mb-4">
          Browse {totalSchematics.toLocaleString()} schematics
          across {sortedProfs.length} professions
        </p>
        <div className="flex justify-center gap-3 text-sm">
          <a
            href={WIKI_URLS.crafting}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-700 border border-space-600 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            Crafting Guide
          </a>
          <a
            href={WIKI_URLS.craftingResources}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-700 border border-space-600 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            Resource Guide
          </a>
          <a
            href="https://swgaide.com/schematics/?server=162"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-700 border border-space-600 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            SWGAide
          </a>
        </div>
      </div>

      {/* Profession Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedProfs.map(prof => {
          const meta = PROFESSION_META[prof.name] || DEFAULT_PROFESSION_META;
          return (
            <Link
              key={prof.name}
              to={`/profession/${encodeURIComponent(prof.name)}`}
              className="block rounded-xl overflow-hidden hover:scale-[1.02] transition-transform no-underline group relative"
              style={{
                borderWidth: 1,
                borderStyle: 'solid',
                borderColor: meta.color.border,
              }}
            >
              <div className="h-28" style={{ background: meta.color.gradient }} />

              <div className="p-5 -mt-8 relative z-10">
                <h3 className="text-lg font-bold text-gray-100 group-hover:text-rebel transition-colors">
                  {prof.name}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {meta.legacyNames.join(' / ')}
                </p>
                {meta.description && (
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                    {meta.description}
                  </p>
                )}
                <div className="flex items-center justify-between mt-3">
                  <span className="text-2xl font-bold text-gray-200">{prof.count}</span>
                  <div className="flex gap-2">
                    {meta.wikiPages.slice(0, 2).map(page => (
                      <a
                        key={page.url}
                        href={page.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="text-xs px-2 py-0.5 bg-space-700/80 rounded text-gray-400 hover:text-rebel
                                   transition-colors no-underline"
                      >
                        {page.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* External Resources */}
      <div className="mt-12 text-center">
        <h2 className="text-lg font-bold text-gray-400 mb-4">External Resources</h2>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          <a
            href={WIKI_URLS.home}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-800 border border-space-700 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            SWG Restoration Wiki
          </a>
          <a
            href="https://swgaide.com/schematics/?server=162"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-800 border border-space-700 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            SWGAide Schematics
          </a>
          <a
            href="https://galaxyharvester.net/schematics.py/home"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-space-800 border border-space-700 rounded-lg
                       hover:border-rebel/50 transition-colors"
          >
            Galaxy Harvester
          </a>
        </div>
      </div>
    </div>
  );
}
