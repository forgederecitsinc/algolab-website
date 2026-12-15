export type SortAlgorithmId = 'bubble' | 'merge' | 'quick' | 'heap';

export type SortPreset = 'random' | 'nearly-sorted' | 'reversed' | 'few-unique';

export interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  pivot?: number;
  sorted: number[];
  activeLine: number;
  comparisons: number;
  swaps: number;
  note: string;
}

export interface AlgorithmMeta {
  id: SortAlgorithmId;
  name: string;
  shortName: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean;
  summary: string;
  pseudocode: string[];
}
