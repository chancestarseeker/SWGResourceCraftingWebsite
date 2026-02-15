import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Fuse from 'fuse.js';
import type { SchematicIndex } from '../types/schematic';
import QualityBadge from '../components/QualityBadge';

interface Props {
  index: SchematicIndex[];
}

const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.7 },
    { name: 'category', weight: 0.15 },
    { name: 'profession', weight: 0.15 },
  ],
  threshold: 0.3,
  minMatchCharLength: 2,
  includeScore: true,
};

export default function SearchPage({ index }: Props) {
  const [params] = useSearchParams();
  const query = params.get('q') || '';

  const fuse = useMemo(() => new Fuse(index, fuseOptions), [index]);
  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    return fuse.search(query, { limit: 100 });
  }, [fuse, query]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">
        Search results for "<span className="text-rebel">{query}</span>"
      </h2>
      <p className="text-gray-500 mb-6">{results.length} results found</p>

      {results.length === 0 && query.length >= 2 && (
        <p className="text-gray-400">No schematics found matching your search.</p>
      )}

      <div className="space-y-2">
        {results.map(r => (
          <Link
            key={r.item.id}
            to={`/schematic/${r.item.id}`}
            className="flex items-center justify-between p-3 bg-space-800 border border-space-700
                       rounded-lg hover:border-imperial/50 transition-colors no-underline"
          >
            <div>
              <span className="font-medium text-gray-100">{r.item.name}</span>
              <span className="text-xs text-gray-600 ml-1.5">#{r.item.id}</span>
              <span className="text-sm text-gray-500 ml-3">{r.item.profession}</span>
              <span className="text-sm text-gray-600 ml-2">&middot; {r.item.category}</span>
            </div>
            <QualityBadge quality={r.item.quality} />
          </Link>
        ))}
      </div>
    </div>
  );
}
