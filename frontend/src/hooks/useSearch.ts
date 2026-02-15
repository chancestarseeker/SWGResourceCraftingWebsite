import { useMemo, useState, useCallback } from 'react';
import Fuse from 'fuse.js';
import type { SchematicIndex } from '../types/schematic';

const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.7 },
    { name: 'category', weight: 0.15 },
    { name: 'profession', weight: 0.15 },
  ],
  threshold: 0.3,
  minMatchCharLength: 2,
  includeScore: true,
  includeMatches: true,
};

export function useSearch(index: SchematicIndex[]) {
  const [query, setQuery] = useState('');

  const fuse = useMemo(() => new Fuse(index, fuseOptions), [index]);

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    return fuse.search(query, { limit: 50 });
  }, [fuse, query]);

  const search = useCallback((q: string) => {
    setQuery(q);
  }, []);

  return { query, results, search };
}
