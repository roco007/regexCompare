export interface RegexNode {
  type:
    | 'literal'
    | 'char-class'
    | 'char-range'
    | 'group'
    | 'quantifier'
    | 'anchor'
    | 'lookaround'
    | 'alternation'
    | 'escape'
    | 'error';
  raw: string;
  start: number;
  end: number;
  explanation: string;
  children?: RegexNode[];
  error?: string;
  // Specific properties
  quantifier?: {
    min: number;
    max: number; // -1 for infinity
    lazy: boolean;
    raw: string;
  };
  groupType?: 'capturing' | 'non-capturing' | 'named';
  groupName?: string;
  groupNumber?: number;
  lookaroundType?: 'positive-ahead' | 'negative-ahead' | 'positive-behind' | 'negative-behind';
  isNegated?: boolean; // For character classes
}

export interface ParseResult {
  ast: RegexNode[];
  error: string | null;
  isValid: boolean;
}

export function parseRegex(pattern: string): ParseResult {
  if (!pattern) {
    return { ast: [], error: null, isValid: true };
  }

  let pos = 0;
  const len = pattern.length;
  let groupCounter = 0;

  function peek(): string {
    return pos < len ? pattern[pos] : '';
  }

  function next(): string {
    return pos < len ? pattern[pos++] : '';
  }

  function matchStr(str: string): boolean {
    if (pattern.slice(pos, pos + str.length) === str) {
      pos += str.length;
      return true;
    }
    return false;
  }

  function parseExpression(): RegexNode[] {
    const branches: RegexNode[][] = [];
    let currentBranch: RegexNode[] = [];

    while (pos < len) {
      const char = peek();
      if (char === ')') {
        break;
      }
      if (char === '|') {
        next(); // Consume '|'
        branches.push(currentBranch);
        currentBranch = [];
      } else {
        const node = parseTerm();
        if (node) {
          currentBranch.push(node);
        }
      }
    }
    branches.push(currentBranch);

    if (branches.length === 1) {
      return branches[0];
    }

    // Wrap branches in an alternation node
    const start = branches[0][0]?.start ?? pos;
    const end = pos;
    const raw = pattern.slice(start, end);

    return [
      {
        type: 'alternation',
        raw,
        start,
        end,
        explanation: 'Matches any of the alternative patterns separated by |',
        children: branches.map((branch, idx) => ({
          type: 'group',
          raw: pattern.slice(branch[0]?.start ?? pos, branch[branch.length - 1]?.end ?? pos),
          start: branch[0]?.start ?? pos,
          end: branch[branch.length - 1]?.end ?? pos,
          explanation: `Alternative branch #${idx + 1}`,
          children: branch,
        })),
      },
    ];
  }

  function parseTerm(): RegexNode | null {
    if (pos >= len) return null;

    const start = pos;
    let node = parseBase();
    if (!node) return null;

    // Parse trailing quantifiers
    while (pos < len) {
      const char = peek();
      if (char === '*' || char === '+' || char === '?') {
        const quantChar = next();
        let lazy = false;
        if (peek() === '?') {
          next(); // Consume '?' for lazy matching
          lazy = true;
        }

        const rawQuant = pattern.slice(node.start, pos);
        let min = 0;
        let max = 0;
        let explanation = '';

        if (quantChar === '*') {
          min = 0;
          max = -1;
          explanation = `Matches the preceding item 0 or more times${lazy ? ' (lazy, matching as few as possible)' : ' (greedy, matching as many as possible)'}`;
        } else if (quantChar === '+') {
          min = 1;
          max = -1;
          explanation = `Matches the preceding item 1 or more times${lazy ? ' (lazy, matching as few as possible)' : ' (greedy, matching as many as possible)'}`;
        } else if (quantChar === '?') {
          min = 0;
          max = 1;
          explanation = `Matches the preceding item 0 or 1 time (optional)${lazy ? ' (lazy)' : ''}`;
        }

        node = {
          type: 'quantifier',
          raw: rawQuant,
          start: node.start,
          end: pos,
          explanation,
          children: [node],
          quantifier: {
            min,
            max,
            lazy,
            raw: pattern.slice(node.end, pos),
          },
        };
      } else if (char === '{') {
        const startQuantPos = pos;
        next(); // Consume '{'
        const match = pattern.slice(pos).match(/^(\d+)(,)?(\d+)?\}/);
        if (match) {
          const minVal = parseInt(match[1], 10);
          const hasComma = !!match[2];
          const maxVal = match[3] ? parseInt(match[3], 10) : (hasComma ? -1 : minVal);

          pos += match[0].length; // Move pos past '}'

          let lazy = false;
          if (peek() === '?') {
            next(); // Consume '?'
            lazy = true;
          }

          const rawQuant = pattern.slice(node.start, pos);
          let explanation = '';
          if (maxVal === minVal) {
            explanation = `Matches the preceding item exactly ${minVal} times`;
          } else if (maxVal === -1) {
            explanation = `Matches the preceding item ${minVal} or more times`;
          } else {
            explanation = `Matches the preceding item between ${minVal} and ${maxVal} times`;
          }
          if (lazy) {
            explanation += ' (lazy)';
          }

          node = {
            type: 'quantifier',
            raw: rawQuant,
            start: node.start,
            end: pos,
            explanation,
            children: [node],
            quantifier: {
              min: minVal,
              max: maxVal,
              lazy,
              raw: pattern.slice(node.end, pos),
            },
          };
        } else {
          // Revert since it's just a literal '{'
          pos = startQuantPos;
          break;
        }
      } else {
        break;
      }
    }

    return node;
  }

  function parseBase(): RegexNode | null {
    const start = pos;
    const char = next();

    if (char === '^') {
      return {
        type: 'anchor',
        raw: '^',
        start,
        end: pos,
        explanation: 'Asserts the start of the string (or start of line in multiline mode)',
      };
    }
    if (char === '$') {
      return {
        type: 'anchor',
        raw: '$',
        start,
        end: pos,
        explanation: 'Asserts the end of the string (or end of line in multiline mode)',
      };
    }
    if (char === '.') {
      return {
        type: 'escape',
        raw: '.',
        start,
        end: pos,
        explanation: 'Matches any single character except line terminators (newline)',
      };
    }

    if (char === '\\') {
      if (pos >= len) {
        return {
          type: 'error',
          raw: '\\',
          start,
          end: pos,
          explanation: 'Dangling escape character at end of pattern',
          error: 'Dangling backslash escape at end of pattern',
        };
      }
      const escChar = next();
      const raw = '\\' + escChar;

      // Special characters explanations
      let explanation = `Matches character '${escChar}' literally`;
      if (escChar === 'd') explanation = 'Matches any digit character (0-9)';
      else if (escChar === 'D') explanation = 'Matches any non-digit character (anything except 0-9)';
      else if (escChar === 'w') explanation = 'Matches any word character (alphanumeric + underscore: a-z, A-Z, 0-9, _)';
      else if (escChar === 'W') explanation = 'Matches any non-word character (anything except letters, numbers, and underscore)';
      else if (escChar === 's') explanation = 'Matches any whitespace character (space, tab, form feed, newline, carriage return)';
      else if (escChar === 'S') explanation = 'Matches any non-whitespace character';
      else if (escChar === 'b') explanation = 'Asserts a word boundary position (between a word character and a non-word character)';
      else if (escChar === 'B') explanation = 'Asserts a non-word boundary position';
      else if (escChar === 'n') explanation = 'Matches a newline character';
      else if (escChar === 'r') explanation = 'Matches a carriage return character';
      else if (escChar === 't') explanation = 'Matches a tab character';
      else if (escChar === 'f') explanation = 'Matches a form feed character';
      else if (escChar === '0') explanation = 'Matches a null character';
      else if (escChar.match(/[1-9]/)) {
        explanation = `Backreference to capturing group #${escChar}`;
      }

      return {
        type: 'escape',
        raw,
        start,
        end: pos,
        explanation,
      };
    }

    if (char === '[') {
      const isNegated = peek() === '^';
      if (isNegated) next(); // Consume '^'

      const children: RegexNode[] = [];
      let closed = false;

      while (pos < len) {
        if (peek() === ']') {
          next(); // Consume ']'
          closed = true;
          break;
        }

        // Parse range or literal in class
        const startNodePos = pos;
        let itemNode = parseCharClassItem();
        if (itemNode) {
          if (peek() === '-' && pos + 1 < len && pattern[pos + 1] !== ']') {
            next(); // Consume '-'
            const endNode = parseCharClassItem();
            if (endNode) {
              const rawRange = pattern.slice(startNodePos, pos);
              children.push({
                type: 'char-range',
                raw: rawRange,
                start: startNodePos,
                end: pos,
                explanation: `Matches any character in the range '${itemNode.raw}' to '${endNode.raw}'`,
                children: [itemNode, endNode],
              });
            } else {
              children.push(itemNode);
              // Add the trailing dash as literal
              children.push({
                type: 'literal',
                raw: '-',
                start: pos - 1,
                end: pos,
                explanation: "Matches the character '-' literally",
              });
            }
          } else {
            children.push(itemNode);
          }
        }
      }

      const rawClass = pattern.slice(start, pos);
      if (!closed) {
        return {
          type: 'error',
          raw: rawClass,
          start,
          end: pos,
          explanation: 'Unclosed character class',
          error: 'Unclosed character class. Make sure to add a closing bracket \']\'',
        };
      }

      return {
        type: 'char-class',
        raw: rawClass,
        start,
        end: pos,
        isNegated,
        explanation: `${isNegated ? 'Negated character class' : 'Character class'}. Matches any character ${isNegated ? 'NOT' : ''} in the brackets.`,
        children,
      };
    }

    if (char === '(') {
      let groupType: 'capturing' | 'non-capturing' | 'named' = 'capturing';
      let lookaroundType: 'positive-ahead' | 'negative-ahead' | 'positive-behind' | 'negative-behind' | undefined = undefined;
      let groupName = '';
      let isLookaround = false;

      if (peek() === '?') {
        next(); // Consume '?'
        if (peek() === ':') {
          next(); // Consume ':'
          groupType = 'non-capturing';
        } else if (peek() === '=') {
          next(); // Consume '='
          isLookaround = true;
          lookaroundType = 'positive-ahead';
        } else if (peek() === '!') {
          next(); // Consume '!'
          isLookaround = true;
          lookaroundType = 'negative-ahead';
        } else if (matchStr('<=')) {
          isLookaround = true;
          lookaroundType = 'positive-behind';
        } else if (matchStr('<!')) {
          isLookaround = true;
          lookaroundType = 'negative-behind';
        } else if (peek() === '<') {
          next(); // Consume '<'
          // Named capture group like (?<name>...) or Python (?P<name>...)
          const pyMatch = pattern.slice(pos).match(/^P?([a-zA-Z0-9_]+)>/);
          if (pyMatch) {
            groupType = 'named';
            groupName = pyMatch[1];
            pos += pyMatch[0].length;
          } else {
            groupType = 'non-capturing'; // Fallback
          }
        }
      }

      let groupNumber = 0;
      if (groupType === 'capturing' || groupType === 'named') {
        groupCounter++;
        groupNumber = groupCounter;
      }

      const innerNodes = parseExpression();

      let closed = false;
      if (peek() === ')') {
        next(); // Consume ')'
        closed = true;
      }

      const rawGroup = pattern.slice(start, pos);
      if (!closed) {
        return {
          type: 'error',
          raw: rawGroup,
          start,
          end: pos,
          explanation: 'Unclosed capturing group',
          error: 'Unclosed capturing group. Make sure to add a closing parenthesis \')\'',
        };
      }

      let explanation = '';
      if (isLookaround) {
        if (lookaroundType === 'positive-ahead') {
          explanation = 'Positive Lookahead. Asserts that the pattern matches the current position without advancing the match pointer.';
        } else if (lookaroundType === 'negative-ahead') {
          explanation = 'Negative Lookahead. Asserts that the pattern does NOT match the current position.';
        } else if (lookaroundType === 'positive-behind') {
          explanation = 'Positive Lookbehind. Asserts that the pattern matches immediately preceding the current position.';
        } else if (lookaroundType === 'negative-behind') {
          explanation = 'Negative Lookbehind. Asserts that the pattern does NOT match immediately preceding the current position.';
        }
        return {
          type: 'lookaround',
          raw: rawGroup,
          start,
          end: pos,
          lookaroundType,
          explanation,
          children: innerNodes,
        };
      } else {
        if (groupType === 'capturing') {
          explanation = `Capturing Group #${groupNumber}. Groups tokens together and captures the match.`;
        } else if (groupType === 'named') {
          explanation = `Named Capturing Group '${groupName}' (#${groupNumber}). Groups tokens together and captures the match with a name.`;
        } else {
          explanation = 'Non-capturing Group. Groups tokens together for quantification or alternation without capturing the match.';
        }
        return {
          type: 'group',
          raw: rawGroup,
          start,
          end: pos,
          groupType,
          groupName,
          groupNumber,
          explanation,
          children: innerNodes,
        };
      }
    }

    // Alternation pipe character at a bad place, or dangling brackets
    if (char === ')' || char === ']' || char === '}') {
      return {
        type: 'error',
        raw: char,
        start,
        end: pos,
        explanation: `Unexpected closing character '${char}'`,
        error: `Unexpected closing character '${char}' without an open companion`,
      };
    }

    // Default literal
    return {
      type: 'literal',
      raw: char,
      start,
      end: pos,
      explanation: `Matches the character '${char}' literally (case-sensitive)`,
    };
  }

  function parseCharClassItem(): RegexNode | null {
    if (pos >= len) return null;
    const start = pos;
    const char = next();

    if (char === '\\') {
      if (pos >= len) {
        return {
          type: 'literal',
          raw: '\\',
          start,
          end: pos,
          explanation: "Matches character '\\' literally",
        };
      }
      const escChar = next();
      const raw = '\\' + escChar;
      let explanation = `Matches character '${escChar}' literally`;
      if (escChar === 'd') explanation = 'Matches any digit character (0-9)';
      else if (escChar === 'D') explanation = 'Matches any non-digit character';
      else if (escChar === 'w') explanation = 'Matches any word character';
      else if (escChar === 'W') explanation = 'Matches any non-word character';
      else if (escChar === 's') explanation = 'Matches any whitespace character';
      else if (escChar === 'S') explanation = 'Matches any non-whitespace character';
      else if (escChar === 'n') explanation = 'Matches a newline character';
      else if (escChar === 'r') explanation = 'Matches a carriage return character';
      else if (escChar === 't') explanation = 'Matches a tab character';

      return {
        type: 'escape',
        raw,
        start,
        end: pos,
        explanation,
      };
    }

    return {
      type: 'literal',
      raw: char,
      start,
      end: pos,
      explanation: `Matches character '${char}' literally`,
    };
  }

  // Run the full parse
  try {
    const ast = parseExpression();
    
    // Check if there are any error nodes in the AST
    let firstErrorMsg: string | null = null;
    const checkErrors = (nodes: RegexNode[]) => {
      for (const node of nodes) {
        if (node.type === 'error' && node.error) {
          firstErrorMsg = node.error;
          return;
        }
        if (node.children) {
          checkErrors(node.children);
        }
      }
    };
    checkErrors(ast);

    if (firstErrorMsg) {
      return { ast, error: firstErrorMsg, isValid: false };
    }

    // Double check with built-in RegExp engine (only for Javascript check)
    // We try compile it. If it fails, we catch the syntax error to provide it.
    try {
      new RegExp(pattern);
    } catch (e: any) {
      return { ast, error: e.message || 'Invalid regular expression syntax', isValid: false };
    }

    return { ast, error: null, isValid: true };
  } catch (e: any) {
    return {
      ast: [],
      error: e.message || 'Fatal error parsing regular expression',
      isValid: false,
    };
  }
}

/**
 * Helper that translates Python/PCRE regex syntax to JS regex syntax.
 * - Named groups: (?P<name>...) -> (?<name>...)
 * - Named backreference: (?P=name) -> \k<name>
 * - Possessive quantifiers (like *+, ++, ?+): we convert them to atomic groups if supported,
 *   or simply emulate them as greedy to avoid crash, warning the user.
 */
export function translateToJS(pattern: string, engine: 'javascript' | 'python' | 'pcre'): string {
  if (!pattern) return '';
  if (engine === 'javascript') return pattern;

  let translated = pattern;

  if (engine === 'python') {
    // 1. Convert (?P<name>...) to (?<name>...)
    translated = translated.replace(/\(\?P<([a-zA-Z0-9_]+)>/g, '(?<$1>');
    // 2. Convert (?P=name) backreference to \k<name>
    translated = translated.replace(/\(\?P=([a-zA-Z0-9_]+)\)/g, '\\k<$1>');
  }

  if (engine === 'pcre') {
    // Convert possessive quantifiers to simple greedy counterparts and log a note (since JS doesn't support them natively)
    // e.g., .*+ -> .*
    translated = translated.replace(/(\*|\+|\?|\{\d+(?:,\d+)?\})\+/g, '$1');
  }

  return translated;
}
