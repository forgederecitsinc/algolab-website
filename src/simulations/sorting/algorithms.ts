import type { AlgorithmMeta, SortAlgorithmId, SortPreset, SortStep } from './types';

export const ALGORITHM_META: Record<SortAlgorithmId, AlgorithmMeta> = {
  bubble: {
    id: 'bubble',
    name: 'Bubble Sort',
    shortName: 'Bubble',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    summary:
      'Repeatedly steps through the list, compares adjacent elements, and swaps them if they are out of order. Larger values "bubble" to the end on each pass.',
    pseudocode: [
      'for i = 0 to n - 2:',
      '  swapped = false',
      '  for j = 0 to n - i - 2:',
      '    if arr[j] > arr[j + 1]:',
      '      swap(arr[j], arr[j + 1])',
      '      swapped = true',
      '  if not swapped: break',
    ],
  },
  merge: {
    id: 'merge',
    name: 'Merge Sort',
    shortName: 'Merge',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    summary:
      'Divides the array in half recursively until subarrays have size 1, then merges sorted halves back together in linear time.',
    pseudocode: [
      'mergeSort(arr, left, right):',
      '  if left >= right: return',
      '  mid = floor((left + right) / 2)',
      '  mergeSort(arr, left, mid)',
      '  mergeSort(arr, mid + 1, right)',
      '  merge(arr, left, mid, right)',
      '  write merged values back to arr',
    ],
  },
  quick: {
    id: 'quick',
    name: 'Quick Sort',
    shortName: 'Quick',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    summary:
      'Picks a pivot element and partitions the array so smaller values sit to the left and larger values to the right, then recursively sorts each side.',
    pseudocode: [
      'quickSort(arr, low, high):',
      '  if low >= high: return',
      '  pivot = arr[high]; i = low',
      '  for j = low to high - 1:',
      '    if arr[j] <= pivot:',
      '      swap(arr[i], arr[j]); i++',
      '  swap(arr[i], arr[high]) // place pivot',
    ],
  },
  heap: {
    id: 'heap',
    name: 'Heap Sort',
    shortName: 'Heap',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: false,
    summary:
      'Builds a max-heap in place, then repeatedly extracts the largest element from the root to the end of the array and restores the heap property.',
    pseudocode: [
      'buildMaxHeap(arr, n)',
      'for end = n - 1 down to 1:',
      '  swap(arr[0], arr[end])',
      '  siftDown(arr, 0, end):',
      '    largest = max(root, left, right)',
      '    if largest != root:',
      '      swap(arr[root], arr[largest])',
    ],
  },
};

export function generatePresetArray(preset: SortPreset, size: number): number[] {
  const clamped = Math.max(6, Math.min(60, size));

  if (preset === 'reversed') {
    return Array.from({ length: clamped }, (_, i) =>
      Math.round(((clamped - i) / clamped) * 90) + 8
    );
  }

  if (preset === 'nearly-sorted') {
    const arr = Array.from({ length: clamped }, (_, i) =>
      Math.round(((i + 1) / clamped) * 90) + 8
    );
    const swapCount = Math.max(1, Math.floor(clamped / 6));
    for (let s = 0; s < swapCount; s++) {
      const idx = Math.floor(Math.random() * (clamped - 1));
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
    }
    return arr;
  }

  if (preset === 'few-unique') {
    const buckets = [18, 36, 54, 72, 92];
    return Array.from({ length: clamped }, () => {
      return buckets[Math.floor(Math.random() * buckets.length)];
    });
  }

  // 'random'
  return Array.from({ length: clamped }, () => Math.floor(Math.random() * 88) + 10);
}

export function generateSortSteps(algorithm: SortAlgorithmId, initial: number[]): SortStep[] {
  switch (algorithm) {
    case 'bubble':
      return recordBubbleSort(initial);
    case 'merge':
      return recordMergeSort(initial);
    case 'quick':
      return recordQuickSort(initial);
    case 'heap':
      return recordHeapSort(initial);
  }
}

function recordBubbleSort(initial: number[]): SortStep[] {
  const arr = [...initial];
  const n = arr.length;
  const sorted = new Set<number>();
  let comparisons = 0;
  let swaps = 0;
  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      activeLine: 0,
      comparisons: 0,
      swaps: 0,
      note: 'Initial array ready for Bubble Sort.',
    },
  ];

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: [...sorted],
        activeLine: 3,
        comparisons,
        swaps,
        note: `Compare arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: [...sorted],
          activeLine: 4,
          comparisons,
          swaps,
          note: `Swap ${arr[j + 1]} and ${arr[j]} so the larger value moves right.`,
        });
      }
    }
    sorted.add(n - i - 1);
    if (!swapped) {
      for (let k = 0; k < n; k++) sorted.add(k);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [...sorted],
        activeLine: 6,
        comparisons,
        swaps,
        note: 'No swaps in this pass — array is already sorted! Early exit.',
      });
      return steps;
    }
  }

  for (let k = 0; k < n; k++) sorted.add(k);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [...sorted],
    activeLine: 0,
    comparisons,
    swaps,
    note: `Bubble Sort complete in ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}

function recordMergeSort(initial: number[]): SortStep[] {
  const arr = [...initial];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;
  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      activeLine: 0,
      comparisons: 0,
      swaps: 0,
      note: 'Initial array ready for Merge Sort.',
    },
  ];

  function mergeSort(left: number, right: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);

    steps.push({
      array: [...arr],
      comparing: [left, right],
      swapping: [],
      sorted: [],
      activeLine: 2,
      comparisons,
      swaps,
      note: `Split range [${left}..${right}] at midpoint ${mid}.`,
    });

    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  function merge(left: number, mid: number, right: number) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;
    const isFinalMerge = left === 0 && right === n - 1;

    while (i < leftArr.length && j < rightArr.length) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [left + i, mid + 1 + j],
        swapping: [],
        sorted: [],
        activeLine: 5,
        comparisons,
        swaps,
        note: `Compare ${leftArr[i]} (left half) with ${rightArr[j]} (right half).`,
      });

      if (leftArr[i] <= rightArr[j]) {
        arr[k] = leftArr[i];
        i++;
      } else {
        arr[k] = rightArr[j];
        j++;
      }
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        activeLine: 6,
        comparisons,
        swaps,
        note: `Write ${arr[k]} into position ${k}.`,
      });
      k++;
    }

    while (i < leftArr.length) {
      arr[k] = leftArr[i];
      i++;
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        activeLine: 6,
        comparisons,
        swaps,
        note: `Copy remaining ${arr[k]} into position ${k}.`,
      });
      k++;
    }

    while (j < rightArr.length) {
      arr[k] = rightArr[j];
      j++;
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        activeLine: 6,
        comparisons,
        swaps,
        note: `Copy remaining ${arr[k]} into position ${k}.`,
      });
      k++;
    }
  }

  mergeSort(0, n - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    activeLine: 0,
    comparisons,
    swaps,
    note: `Merge Sort complete in ${comparisons} comparisons and ${swaps} array writes.`,
  });

  return steps;
}

function recordQuickSort(initial: number[]): SortStep[] {
  const arr = [...initial];
  const n = arr.length;
  const sorted = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      activeLine: 0,
      comparisons: 0,
      swaps: 0,
      note: 'Initial array ready for Quick Sort.',
    },
  ];

  function quickSort(low: number, high: number) {
    if (low > high) return;
    if (low === high) {
      sorted.add(low);
      return;
    }

    const pivotIndex = partition(low, high);
    sorted.add(pivotIndex);
    quickSort(low, pivotIndex - 1);
    quickSort(pivotIndex + 1, high);
  }

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    let i = low;

    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      pivot: high,
      sorted: [...sorted],
      activeLine: 2,
      comparisons,
      swaps,
      note: `Choose pivot arr[${high}] = ${pivot} for range [${low}..${high}].`,
    });

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        swapping: [],
        pivot: high,
        sorted: [...sorted],
        activeLine: 4,
        comparisons,
        swaps,
        note: `Compare arr[${j}] (${arr[j]}) against pivot ${pivot}.`,
      });

      if (arr[j] <= pivot) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          steps.push({
            array: [...arr],
            comparing: [],
            swapping: [i, j],
            pivot: high,
            sorted: [...sorted],
            activeLine: 5,
            comparisons,
            swaps,
            note: `Swap arr[${i}] and arr[${j}] to move ${arr[i]} into the <= pivot partition.`,
          });
        }
        i++;
      }
    }

    if (i !== high) {
      [arr[i], arr[high]] = [arr[high], arr[i]];
      swaps++;
    }
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [i, high],
      pivot: i,
      sorted: [...sorted, i],
      activeLine: 6,
      comparisons,
      swaps,
      note: `Place pivot ${pivot} at its final sorted index ${i}.`,
    });

    return i;
  }

  quickSort(0, n - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    activeLine: 0,
    comparisons,
    swaps,
    note: `Quick Sort complete in ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}

function recordHeapSort(initial: number[]): SortStep[] {
  const arr = [...initial];
  const n = arr.length;
  const sorted = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      activeLine: 0,
      comparisons: 0,
      swaps: 0,
      note: 'Initial array ready for Heap Sort.',
    },
  ];

  function siftDown(root: number, heapSize: number) {
    let current = root;
    while (true) {
      let largest = current;
      const left = 2 * current + 1;
      const right = 2 * current + 2;

      if (left < heapSize) {
        comparisons++;
        steps.push({
          array: [...arr],
          comparing: [largest, left],
          swapping: [],
          sorted: [...sorted],
          activeLine: 4,
          comparisons,
          swaps,
          note: `Compare parent arr[${largest}] (${arr[largest]}) with left child arr[${left}] (${arr[left]}).`,
        });
        if (arr[left] > arr[largest]) {
          largest = left;
        }
      }

      if (right < heapSize) {
        comparisons++;
        steps.push({
          array: [...arr],
          comparing: [largest, right],
          swapping: [],
          sorted: [...sorted],
          activeLine: 4,
          comparisons,
          swaps,
          note: `Compare current max arr[${largest}] (${arr[largest]}) with right child arr[${right}] (${arr[right]}).`,
        });
        if (arr[right] > arr[largest]) {
          largest = right;
        }
      }

      if (largest === current) break;

      [arr[current], arr[largest]] = [arr[largest], arr[current]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [current, largest],
        sorted: [...sorted],
        activeLine: 6,
        comparisons,
        swaps,
        note: `Swap arr[${current}] and arr[${largest}] to restore max-heap order.`,
      });
      current = largest;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(i, n);
  }

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sorted.add(end);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [0, end],
      sorted: [...sorted],
      activeLine: 2,
      comparisons,
      swaps,
      note: `Extract max ${arr[end]} from heap root to sorted position ${end}.`,
    });
    siftDown(0, end);
  }

  sorted.add(0);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    activeLine: 0,
    comparisons,
    swaps,
    note: `Heap Sort complete in ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}
