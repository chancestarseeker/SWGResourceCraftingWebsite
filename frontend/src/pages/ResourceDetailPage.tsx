import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { ResourceIndex } from '../types/schematic';
import QualityBadge from '../components/QualityBadge';

interface Props {
  resources: ResourceIndex;
}

export default function ResourceDetailPage({ resources }: Props) {
  const { name } = useParams<{ name: string }>();
  const resourceName = decodeURIComponent(name || '');
  const usages = resources[resourceName];
  const [profFilter, setProfFilter] = useState<string>('all');

  const professions = useMemo(() => {
    if (!usages) return [];
    const set = new Set(usages.map(u => u.profession));
    return [...set].sort();
  }, [usages]);

  const filtered = useMemo(() => {
    if (!usages) return [];
    return profFilter === 'all'
      ? usages
      : usages.filter(u => u.profession === profFilter);
  }, [usages, profFilter]);

  if (!usages) {
    return <div className="text-gray-400">Resource not found: {resourceName}</div>;
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-4">
        <Link to="/">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/resources">Resources</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-300">{resourceName}</span>
      </div>

      <h1 className="text-3xl font-bold mb-2">{resourceName}</h1>
      <p className="text-gray-400 mb-6">
        Used in {usages.length} schematics across {professions.length} profession{professions.length !== 1 ? 's' : ''}.
      </p>

      {/* Profession filter */}
      {professions.length > 1 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setProfFilter('all')}
            className={`px-3 py-1 text-sm rounded transition-colors
                       ${profFilter === 'all' ? 'bg-imperial text-white' : 'bg-space-700 text-gray-400 hover:bg-space-600'}`}
          >
            All ({usages.length})
          </button>
          {professions.map(p => {
            const count = usages.filter(u => u.profession === p).length;
            return (
              <button
                key={p}
                onClick={() => setProfFilter(p)}
                className={`px-3 py-1 text-sm rounded transition-colors
                           ${profFilter === p ? 'bg-imperial text-white' : 'bg-space-700 text-gray-400 hover:bg-space-600'}`}
              >
                {p} ({count})
              </button>
            );
          })}
        </div>
      )}

      <p className="text-sm text-gray-500 mb-3">{filtered.length} schematics</p>

      <div className="space-y-2">
        {filtered.map((u, i) => (
          <Link
            key={`${u.id}-${i}`}
            to={`/schematic/${u.id}`}
            className="flex items-center justify-between p-3 bg-space-800 border border-space-700
                       rounded-lg hover:border-imperial/50 transition-colors no-underline"
          >
            <div className="min-w-0">
              <span className="font-medium text-gray-100">{u.name}</span>
              <span className="text-xs text-gray-600 ml-1.5">#{u.id}</span>
              <span className="text-sm text-gray-500 ml-3">{u.profession}</span>
              <span className="text-sm text-gray-600 ml-2">
                &middot; {u.slot} (x{u.qty})
              </span>
            </div>
            <QualityBadge quality={u.quality} />
          </Link>
        ))}
      </div>
    </div>
  );
}
