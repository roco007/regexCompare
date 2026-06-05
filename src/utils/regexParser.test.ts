import { parseRegex, translateToJS } from './regexParser';

interface TestCase {
  name: string;
  pattern: string;
  expectedValid: boolean;
  verify?: (ast: any[]) => boolean;
}

const testCases: TestCase[] = [
  {
    name: 'Simple Literal',
    pattern: 'abc',
    expectedValid: true,
    verify: (ast) => ast.length === 3 && ast.every((n) => n.type === 'literal'),
  },
  {
    name: 'Anchors',
    pattern: '^abc$',
    expectedValid: true,
    verify: (ast) => ast[0].type === 'anchor' && ast[ast.length - 1].type === 'anchor',
  },
  {
    name: 'Character Class',
    pattern: '[a-z0-9]',
    expectedValid: true,
    verify: (ast) =>
      ast[0].type === 'char-class' &&
      ast[0].children?.length === 2 &&
      ast[0].children[0].type === 'char-range' &&
      ast[0].children[1].type === 'char-range',
  },
  {
    name: 'Quantifier',
    pattern: 'a{3,5}?',
    expectedValid: true,
    verify: (ast) =>
      ast[0].type === 'quantifier' &&
      ast[0].quantifier?.min === 3 &&
      ast[0].quantifier?.max === 5 &&
      ast[0].quantifier?.lazy === true,
  },
  {
    name: 'Capturing Group',
    pattern: '(hello)',
    expectedValid: true,
    verify: (ast) =>
      ast[0].type === 'group' &&
      ast[0].groupType === 'capturing' &&
      ast[0].groupNumber === 1 &&
      ast[0].children?.map((c) => c.raw).join('') === 'hello',
  },
  {
    name: 'Positive Lookahead',
    pattern: 'a(?=b)',
    expectedValid: true,
    verify: (ast) =>
      ast[1].type === 'lookaround' &&
      ast[1].lookaroundType === 'positive-ahead',
  },
  {
    name: 'Alternation',
    pattern: 'cat|dog',
    expectedValid: true,
    verify: (ast) =>
      ast[0].type === 'alternation' &&
      ast[0].children?.length === 2 &&
      ast[0].children[0].explanation.includes('Alternative branch #1'),
  },
  {
    name: 'Syntax Error: Unclosed Class',
    pattern: '[a-z',
    expectedValid: false,
    verify: (ast) => ast[0].type === 'error' && ast[0].error !== undefined,
  },
  {
    name: 'Syntax Error: Unclosed Group',
    pattern: '(abc',
    expectedValid: false,
    verify: (ast) => ast[0].type === 'error' && ast[0].error !== undefined,
  },
];

function runTests() {
  console.log('🧪 Starting Regex Parser Unit Tests...\n');
  let passed = 0;
  let failed = 0;

  testCases.forEach((tc, idx) => {
    try {
      const result = parseRegex(tc.pattern);
      const isValid = result.isValid;

      if (isValid !== tc.expectedValid) {
        console.error(`❌ Test #${idx + 1} Failed: "${tc.name}"`);
        console.error(`   Pattern: /${tc.pattern}/`);
        console.error(`   Expected validity: ${tc.expectedValid}, Got: ${isValid}`);
        console.error(`   Error message: ${result.error}`);
        failed++;
        return;
      }

      if (tc.verify && !tc.verify(result.ast)) {
        console.error(`❌ Test #${idx + 1} Failed: "${tc.name}" (AST Verification failed)`);
        console.error(`   Pattern: /${tc.pattern}/`);
        console.error(`   AST:`, JSON.stringify(result.ast, null, 2));
        failed++;
        return;
      }

      console.log(`✅ Test #${idx + 1} Passed: "${tc.name}"`);
      passed++;
    } catch (err: any) {
      console.error(`💥 Test #${idx + 1} Exception: "${tc.name}"`);
      console.error(err);
      failed++;
    }
  });

  // Test Engine Translations
  console.log('\n🧪 Testing Engine Translations...\n');
  try {
    const pythonPattern = '(?P<username>[a-z]+)';
    const translatedPython = translateToJS(pythonPattern, 'python');
    if (translatedPython === '(?<username>[a-z]+)') {
      console.log('✅ Python named group translation passed');
      passed++;
    } else {
      console.error(`❌ Python named group translation failed. Got: ${translatedPython}`);
      failed++;
    }

    const pcrePattern = '.*+';
    const translatedPcre = translateToJS(pcrePattern, 'pcre');
    if (translatedPcre === '.*') {
      console.log('✅ PCRE possessive quantifier translation passed');
      passed++;
    } else {
      console.error(`❌ PCRE possessive quantifier translation failed. Got: ${translatedPcre}`);
      failed++;
    }
  } catch (err) {
    console.error('💥 Translation testing exception');
    console.error(err);
    failed++;
  }

  console.log(`\n🎉 Test Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('\n🌟 All tests completed successfully!');
  }
}

runTests();
