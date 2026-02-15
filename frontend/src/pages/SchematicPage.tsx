import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Schematic, SchematicIndex, ProfessionInfo, CraftingGraph } from '../types/schematic';
import QualityBadge from '../components/QualityBadge';
import { PROFESSION_META, DEFAULT_PROFESSION_META, swgaideSchematicUrl, wikiSearchUrl } from '../data/professionMeta';

interface DataProp {
  index: SchematicIndex[];
  professions: Record<string, ProfessionInfo>;
  graph: CraftingGraph;
  full: Record<string, Schematic>;
  fullLoaded: boolean;
  loadFull: () => Promise<void>;
  getSchematic: (id: number | string) => Schematic | undefined;
}

interface Props {
  data: DataProp;
}

export default function SchematicPage({ data }: Props) {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(!data.fullLoaded);

  useEffect(() => {
    if (!data.fullLoaded) {
      data.loadFull().then(() => setLoading(false));
    }
  }, [data]);

  if (loading) {
    return <div className="text-gray-400 animate-pulse">Loading schematic details...</div>;
  }

  const schematic = data.getSchematic(id!);
  if (!schematic) {
    return <div className="text-gray-400">Schematic not found: {id}</div>;
  }

  const totalResources = schematic.resources.reduce((s, r) => s + r.quantity, 0);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-4">
        <Link to="/">Home</Link>
        <span className="mx-2">/</span>
        <Link to={`/profession/${encodeURIComponent(schematic.profession)}`}>{schematic.profession}</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-300">{schematic.name}</span>
      </div>

      {/* Header */}
      <div className="bg-space-800 border border-space-700 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {schematic.name}
              <span className="text-lg text-gray-600 font-normal ml-2">#{schematic.id}</span>
            </h1>
            {schematic.description && (
              <p className="text-gray-400 mb-3 max-w-2xl">{schematic.description}</p>
            )}
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="text-gray-400">
                <span className="text-gray-500">Profession:</span>{' '}
                <Link to={`/profession/${encodeURIComponent(schematic.profession)}`}>
                  {schematic.profession}
                </Link>
              </span>
              <span className="text-gray-400">
                <span className="text-gray-500">Skill Level:</span> {schematic.skillLevel}
              </span>
              <span className="text-gray-400">
                <span className="text-gray-500">Complexity:</span> {schematic.complexity}
              </span>
              {schematic.xp > 0 && (
                <span className="text-gray-400">
                  <span className="text-gray-500">XP:</span> {schematic.xp}
                </span>
              )}
              <span className="text-gray-400">
                <span className="text-gray-500">Type:</span> {schematic.type}
              </span>
            </div>
          </div>
          <QualityBadge quality={schematic.quality} />
        </div>

        {/* External links */}
        <div className="flex gap-2 mt-4 flex-wrap">
          <a
            href={swgaideSchematicUrl(schematic.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 bg-space-700 border border-space-600 rounded-lg
                       text-gray-400 hover:text-rebel hover:border-rebel/50 transition-colors no-underline"
          >
            View on SWGAide
          </a>
          <a
            href={wikiSearchUrl(schematic.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 bg-space-700 border border-space-600 rounded-lg
                       text-gray-400 hover:text-rebel hover:border-rebel/50 transition-colors no-underline"
          >
            Search Wiki
          </a>
          {(() => {
            const meta = PROFESSION_META[schematic.profession] || DEFAULT_PROFESSION_META;
            return meta.wikiPages.slice(0, 2).map(page => (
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
            ));
          })()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resources */}
        {schematic.resources.length > 0 && (
          <div className="bg-space-800 border border-space-700 rounded-xl p-5">
            <h2 className="text-lg font-bold mb-3">
              Resources <span className="text-gray-500 font-normal text-sm">({totalResources} total)</span>
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-space-700">
                  <th className="text-left py-2">Slot</th>
                  <th className="text-left py-2">Resource</th>
                  <th className="text-right py-2">Qty</th>
                </tr>
              </thead>
              <tbody>
                {schematic.resources.map((r, i) => (
                  <tr key={i} className="border-b border-space-700/50">
                    <td className="py-2 text-gray-400">{r.slotName}</td>
                    <td className="py-2">
                      <Link
                        to={`/resource/${encodeURIComponent(r.resourceName)}`}
                        className="text-rebel hover:text-amber-400 transition-colors"
                      >
                        {r.resourceName}
                      </Link>
                      <span className="text-gray-600 ml-1">({r.resourceClass})</span>
                    </td>
                    <td className="py-2 text-right font-mono">{r.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Components */}
        {schematic.components.length > 0 && (
          <div className="bg-space-800 border border-space-700 rounded-xl p-5">
            <h2 className="text-lg font-bold mb-3">Components</h2>
            <div className="space-y-3">
              {schematic.components.map((c, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-space-700/50 rounded-lg">
                  <div>
                    {c.componentType === 'schematic' ? (
                      <Link
                        to={`/schematic/${c.componentId}`}
                        className="font-medium"
                      >
                        {data.getSchematic(c.componentId)?.name || c.componentName}
                        <span className="text-xs text-gray-600 font-normal ml-1.5">#{c.componentId}</span>
                      </Link>
                    ) : (
                      <span className="font-medium text-gray-200">{c.componentName}</span>
                    )}
                    <div className="text-xs text-gray-500 mt-0.5">
                      {c.componentType === 'category' && 'Any from category'}
                      {c.componentType === 'item' && 'Looted item'}
                      {c.optional && ' (optional)'}
                    </div>
                  </div>
                  <span className="text-gray-400 font-mono">x{c.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experimentation */}
        {schematic.experimentGroups.length > 0 && (
          <div className="bg-space-800 border border-space-700 rounded-xl p-5">
            <h2 className="text-lg font-bold mb-3">Experimentation</h2>
            <div className="space-y-4">
              {schematic.experimentGroups.map((g, i) => (
                <div key={i}>
                  <h4 className="text-sm font-medium text-gray-300 mb-2">{g.groupName}</h4>
                  {g.experiments.map((exp, j) => (
                    <div key={j} className="mb-2">
                      <div className="text-sm text-gray-400 mb-1">{exp.name}</div>
                      <div className="flex gap-1 h-5">
                        {Object.entries(exp.weights).map(([stat, weight]) => (
                          <div
                            key={stat}
                            className="bg-imperial/30 text-imperial text-xs flex items-center justify-center rounded"
                            style={{ width: `${weight}%` }}
                            title={`${stat}: ${weight}%`}
                          >
                            {weight >= 20 && `${stat} ${weight}%`}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Crafting Tree */}
        {(schematic.requires.length > 0 || schematic.usedIn.length > 0) && (
          <div className="bg-space-800 border border-space-700 rounded-xl p-5">
            <h2 className="text-lg font-bold mb-3">Crafting Tree</h2>

            {schematic.usedIn.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Used in:</h4>
                <div className="flex flex-wrap gap-2">
                  {schematic.usedIn.map(uid => {
                    const used = data.getSchematic(uid);
                    return used ? (
                      <Link
                        key={uid}
                        to={`/schematic/${uid}`}
                        className="text-sm px-3 py-1 bg-space-700 rounded-full hover:bg-space-600
                                   transition-colors no-underline text-imperial"
                      >
                        {used.name} <span className="text-gray-600 text-xs">#{uid}</span>
                      </Link>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            {schematic.requires.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Requires:</h4>
                <CraftingTreeView
                  schematicId={schematic.id}
                  getSchematic={data.getSchematic}
                  depth={0}
                  maxDepth={4}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Production info */}
      <div className="bg-space-800 border border-space-700 rounded-xl p-5 mt-6">
        <h2 className="text-lg font-bold mb-3">Production</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Manufactured:</span>
            <span className="ml-2">{schematic.manufacture ? 'Yes' : 'No'}</span>
          </div>
          <div>
            <span className="text-gray-500">Uses:</span>
            <span className="ml-2">{schematic.dataSize}</span>
          </div>
          <div>
            <span className="text-gray-500">Crate Size:</span>
            <span className="ml-2">{schematic.crateSize || 'N/A'}</span>
          </div>
          <div>
            <span className="text-gray-500">Category:</span>
            <span className="ml-2">{schematic.category}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Crafting tree recursive component
function CraftingTreeView({
  schematicId,
  getSchematic,
  depth,
  maxDepth,
}: {
  schematicId: number;
  getSchematic: (id: number | string) => Schematic | undefined;
  depth: number;
  maxDepth: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const schematic = getSchematic(schematicId);
  if (!schematic) return null;

  const componentSchematics = schematic.components
    .filter(c => c.componentType === 'schematic')
    .map(c => ({ ...c, schematic: getSchematic(c.componentId) }))
    .filter(c => c.schematic);

  const hasChildren = componentSchematics.length > 0 && depth < maxDepth;

  return (
    <div className={depth > 0 ? 'ml-4 pl-4 border-l border-space-600' : ''}>
      {depth > 0 && (
        <div className="flex items-center gap-2 py-1">
          {hasChildren && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-gray-500 hover:text-gray-300 text-xs w-4"
            >
              {expanded ? '▼' : '▶'}
            </button>
          )}
          {!hasChildren && <span className="w-4" />}
          <Link to={`/schematic/${schematicId}`} className="text-sm">
            {schematic.name} <span className="text-gray-600 text-xs">#{schematicId}</span>
          </Link>
          {schematic.resources.length > 0 && (
            <span className="text-xs text-gray-600">
              ({schematic.resources.reduce((s, r) => s + r.quantity, 0)} resources)
            </span>
          )}
        </div>
      )}
      {expanded && hasChildren && (
        <div>
          {componentSchematics.map((c, i) => (
            <div key={i} className="flex items-start gap-1">
              <span className="text-gray-600 text-xs mt-1.5 shrink-0">x{c.quantity}</span>
              <CraftingTreeView
                schematicId={Number(c.componentId)}
                getSchematic={getSchematic}
                depth={depth + 1}
                maxDepth={maxDepth}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
