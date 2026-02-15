import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { ResourceIndex } from '../types/schematic';

interface Props {
  resources: ResourceIndex;
}

export default function ResourcesPage({ resources }: Props) {
  const [search, setSearch] = useState('');

  const sorted = useMemo(() => {
    return Object.entries(resources)
      .map(([name, usages]) => ({ name, count: usages.length }))
      .filter(r => !search || r.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [resources, search]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Resources</h1>
      <p className="text-gray-400 mb-6">
        {Object.keys(resources).length} resource types used across all schematics.
        Click a resource to see every schematic that uses it.
      </p>

      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Filter resources..."
        className="w-full max-w-md px-4 py-2 mb-6 bg-space-700 border border-space-600 rounded-lg
                   text-gray-100 placeholder-gray-500 focus:outline-none focus:border-imperial transition-colors"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {sorted.map(r => (
          <Link
            key={r.name}
            to={`/resource/${encodeURIComponent(r.name)}`}
            className="flex items-center justify-between p-3 bg-space-800 border border-space-700
                       rounded-lg hover:border-imperial/50 transition-colors no-underline"
          >
            <span className="font-medium text-rebel">{r.name}</span>
            <span className="text-sm text-gray-500">{r.count} schematics</span>
          </Link>
        ))}
      </div>

      {sorted.length === 0 && search && (
        <p className="text-gray-400">No resources matching "{search}"</p>
      )}
    </div>
  );
}
