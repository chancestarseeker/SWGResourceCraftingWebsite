import { useState, useEffect, useCallback } from 'react';
import type { Schematic, SchematicIndex, ProfessionInfo, CraftingGraph, ResourceIndex } from '../types/schematic';

interface DataState {
  index: SchematicIndex[];
  professions: Record<string, ProfessionInfo>;
  graph: CraftingGraph;
  resources: ResourceIndex;
  fullLoaded: boolean;
  full: Record<string, Schematic>;
  loading: boolean;
  error: string | null;
}

const initialState: DataState = {
  index: [],
  professions: {},
  graph: { requires: {}, usedIn: {} },
  resources: {},
  fullLoaded: false,
  full: {},
  loading: true,
  error: null,
};

let cachedData: DataState | null = null;

export function useSchematicData() {
  const [data, setData] = useState<DataState>(cachedData ?? initialState);

  useEffect(() => {
    if (cachedData) return;

    async function load() {
      try {
        const [indexRes, profRes, graphRes, resRes] = await Promise.all([
          fetch('/data/schematics-index.json'),
          fetch('/data/professions.json'),
          fetch('/data/crafting-graph.json'),
          fetch('/data/resources.json'),
        ]);

        const [index, professions, graph, resources] = await Promise.all([
          indexRes.json() as Promise<SchematicIndex[]>,
          profRes.json() as Promise<Record<string, ProfessionInfo>>,
          graphRes.json() as Promise<CraftingGraph>,
          resRes.json() as Promise<ResourceIndex>,
        ]);

        const state: DataState = {
          index,
          professions,
          graph,
          resources,
          fullLoaded: false,
          full: {},
          loading: false,
          error: null,
        };
        cachedData = state;
        setData(state);
      } catch (e) {
        setData(prev => ({ ...prev, loading: false, error: String(e) }));
      }
    }

    load();
  }, []);

  const loadFull = useCallback(async () => {
    if (cachedData?.fullLoaded) {
      setData(cachedData);
      return;
    }

    try {
      const res = await fetch('/data/schematics-full.json');
      const full = await res.json() as Record<string, Schematic>;
      const state: DataState = {
        ...cachedData!,
        full,
        fullLoaded: true,
      };
      cachedData = state;
      setData(state);
    } catch (e) {
      setData(prev => ({ ...prev, error: String(e) }));
    }
  }, []);

  const getSchematic = useCallback((id: number | string): Schematic | undefined => {
    return data.full[String(id)];
  }, [data.full]);

  return { ...data, loadFull, getSchematic };
}
