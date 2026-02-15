export interface ResourceSlot {
  resourceClass: string;
  resourceName: string;
  quantity: number;
  slotName: string;
}

export interface ComponentSlot {
  componentId: string;
  componentType: 'schematic' | 'category' | 'item';
  componentName: string;
  quantity: number;
  optional: boolean;
  looted: boolean;
  similar: boolean;
}

export interface ExperimentStat {
  name: string;
  weights: Record<string, number>;
}

export interface ExperimentGroup {
  groupName: string;
  experiments: ExperimentStat[];
}

export interface Schematic {
  id: number;
  name: string;
  categoryId: string;
  category: string;
  description: string;
  type: string;
  profession: string;
  professionId: string;
  skillLevel: string;
  complexity: number;
  dataSize: number;
  xp: number;
  manufacture: boolean;
  crateSize: number;
  quality: string;
  resources: ResourceSlot[];
  components: ComponentSlot[];
  experimentGroups: ExperimentGroup[];
  usedIn: number[];
  requires: number[];
}

export interface SchematicIndex {
  id: number;
  name: string;
  profession: string;
  category: string;
  categoryId: string;
  quality: string;
}

export interface ProfessionCategory {
  name: string;
  count: number;
  id: string;
}

export interface ProfessionInfo {
  name: string;
  legacyNames: string[];
  count: number;
  categories: ProfessionCategory[];
}

export interface CraftingGraph {
  requires: Record<string, number[]>;
  usedIn: Record<string, number[]>;
}

export interface ResourceUsage {
  id: number;
  name: string;
  profession: string;
  quality: string;
  slot: string;
  qty: number;
}

export type ResourceIndex = Record<string, ResourceUsage[]>;
