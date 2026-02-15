import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import type { SchematicIndex } from '../types/schematic';
import QualityBadge from './QualityBadge';
import { WIKI_URLS } from '../data/professionMeta';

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

export default function Header({ index }: Props) {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [fuse] = useState(() => new Fuse(index, fuseOptions));
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const results = query.length >= 2 ? fuse.search(query, { limit: 8 }) : [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowDropdown(false);
    }
  }

  return (
    <header className="bg-space-800 border-b border-space-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0 no-underline">
          <span className="text-xl font-bold text-rebel hover:text-amber-400 transition-colors">
            SWG Crafting DB
          </span>
        </Link>

        <div className="relative flex-1 max-w-xl" ref={dropdownRef}>
          <form onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search schematics..."
              className="w-full px-4 py-2 bg-space-700 border border-space-600 rounded-lg
                         text-gray-100 placeholder-gray-500 focus:outline-none focus:border-imperial
                         transition-colors"
            />
          </form>

          {showDropdown && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-space-800 border border-space-600
                            rounded-lg shadow-xl overflow-hidden z-50">
              {results.map(r => (
                <Link
                  key={r.item.id}
                  to={`/schematic/${r.item.id}`}
                  className="flex items-center justify-between px-4 py-2 hover:bg-space-700
                             no-underline text-gray-200"
                  onClick={() => { setShowDropdown(false); setQuery(''); }}
                >
                  <div>
                    <span className="font-medium">{r.item.name}</span>
                    <span className="text-gray-600 text-xs ml-1.5">#{r.item.id}</span>
                    <span className="text-gray-500 text-sm ml-2">{r.item.profession}</span>
                  </div>
                  <QualityBadge quality={r.item.quality} />
                </Link>
              ))}
              <Link
                to={`/search?q=${encodeURIComponent(query)}`}
                className="block px-4 py-2 text-sm text-imperial hover:bg-space-700 border-t border-space-700
                           no-underline"
                onClick={() => setShowDropdown(false)}
              >
                View all results for "{query}"
              </Link>
            </div>
          )}
        </div>

        <Link
          to="/resources"
          className="text-sm text-gray-400 hover:text-rebel transition-colors shrink-0 hidden md:inline no-underline"
        >
          Resources
        </Link>
        <a
          href={WIKI_URLS.crafting}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-gray-400 hover:text-rebel transition-colors shrink-0 hidden md:inline"
        >
          Wiki
        </a>
      </div>
    </header>
  );
}
