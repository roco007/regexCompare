import { translateToJS } from './regexParser';

export interface MatchInfo {
  index: number;
  text: string;
  length: number;
  groups: (string | undefined)[];
}

export interface MatchResult {
  success: boolean;
  matches: MatchInfo[];
  executionTime: number;
  error: string | null;
  isTimeout: boolean;
}

// Inline Web Worker code as a string to avoid Next.js loader complications
const workerCode = `
  self.onmessage = function(e) {
    const { pattern, flags, testString, global } = e.data;
    try {
      const startTime = performance.now();
      const regex = new RegExp(pattern, flags);
      const matches = [];
      
      if (global) {
        let match;
        // Reset lastIndex
        regex.lastIndex = 0;
        
        // Safety counter to prevent infinite loops in worker
        let iterations = 0;
        const maxIterations = 100000;
        
        while ((match = regex.exec(testString)) !== null) {
          iterations++;
          if (iterations > maxIterations) {
            break; // Safety limit
          }
          
          matches.push({
            index: match.index,
            text: match[0],
            length: match[0].length,
            groups: match.slice(1)
          });
          
          // If match is empty, manually increment lastIndex to avoid infinite loop
          if (match[0].length === 0) {
            regex.lastIndex++;
          }
          
          if (regex.lastIndex >= testString.length && match[0].length > 0) {
            break;
          }
        }
      } else {
        const match = regex.exec(testString);
        if (match) {
          matches.push({
            index: match.index,
            text: match[0],
            length: match[0].length,
            groups: match.slice(1)
          });
        }
      }
      
      const endTime = performance.now();
      self.postMessage({
        success: true,
        matches,
        executionTime: endTime - startTime
      });
    } catch (err) {
      self.postMessage({
        success: false,
        error: err.message
      });
    }
  };
`;

let activeWorker: Worker | null = null;
let timeoutId: NodeJS.Timeout | null = null;

export function runRegexMatch(
  pattern: string,
  flags: string,
  testString: string,
  engine: 'javascript' | 'python' | 'pcre',
  onResult: (result: MatchResult) => void
) {
  // 1. Terminate any active worker and clear timeouts
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
  if (timeoutId) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }

  if (!pattern) {
    onResult({
      success: true,
      matches: [],
      executionTime: 0,
      error: null,
      isTimeout: false,
    });
    return;
  }

  // Translate pattern based on selected engine
  let jsPattern = '';
  try {
    jsPattern = translateToJS(pattern, engine);
  } catch (err: any) {
    onResult({
      success: false,
      matches: [],
      executionTime: 0,
      error: `Translation Error: ${err.message}`,
      isTimeout: false,
    });
    return;
  }

  // 2. Spawn worker
  try {
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    activeWorker = worker;

    // Determine if global flag is set
    const isGlobal = flags.includes('g');

    // 3. Set a safety timeout for catastrophic backtracking (1000ms)
    timeoutId = setTimeout(() => {
      if (activeWorker === worker) {
        worker.terminate();
        activeWorker = null;
        onResult({
          success: false,
          matches: [],
          executionTime: 1000,
          error: 'Catastrophic Backtracking Detected! The execution took too long and was terminated to protect performance.',
          isTimeout: true,
        });
      }
    }, 1000);

    worker.onmessage = (e) => {
      // Clear timeout since worker responded
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      if (activeWorker === worker) {
        activeWorker = null;
      }
      worker.terminate();
      URL.revokeObjectURL(workerUrl);

      const data = e.data;
      if (data.success) {
        onResult({
          success: true,
          matches: data.matches,
          executionTime: data.executionTime,
          error: null,
          isTimeout: false,
        });
      } else {
        onResult({
          success: false,
          matches: [],
          executionTime: 0,
          error: data.error,
          isTimeout: false,
        });
      }
    };

    worker.onerror = (err) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (activeWorker === worker) {
        activeWorker = null;
      }
      worker.terminate();
      URL.revokeObjectURL(workerUrl);

      onResult({
        success: false,
        matches: [],
        executionTime: 0,
        error: err.message || 'Worker execution error',
        isTimeout: false,
      });
    };

    // Send data to worker
    worker.postMessage({
      pattern: jsPattern,
      flags,
      testString,
      global: isGlobal,
    });

  } catch (err: any) {
    onResult({
      success: false,
      matches: [],
      executionTime: 0,
      error: `Failed to start Web Worker: ${err.message}`,
      isTimeout: false,
    });
  }
}
