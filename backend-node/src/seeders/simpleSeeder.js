import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '..', '.env') });

import { sequelize } from '../config/database.js';
import Problem from '../models/Problem.js';

const toSlug = title =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') +
  '-' + Date.now().toString().slice(-5);

const SIMPLE_PROBLEMS = [
  {
    title: 'Add Two Numbers',
    description: `Given two integers \`a\` and \`b\`, return their sum.\n\nThis is a beginner-level problem to get comfortable with input/output.`,
    inputFormat: `A single line containing two space-separated integers \`a\` and \`b\`.`,
    outputFormat: `A single integer — the sum of \`a\` and \`b\`.`,
    constraints: `-10^9 <= a, b <= 10^9`,
    examples: [
      { input: '3 5',  output: '8',  explanation: '3 + 5 = 8' },
      { input: '-2 7', output: '5',  explanation: '-2 + 7 = 5' },
      { input: '0 0',  output: '0',  explanation: '0 + 0 = 0' },
    ],
    hints: ['Simply read two numbers and print their sum.'],
    tags: ['math', 'beginner'],
    difficulty: 'Easy',
    points: 50,
    acceptanceRate: 92.5,
  },
  {
    title: 'Even or Odd',
    description: `Given an integer \`n\`, determine whether it is **even** or **odd**.\n\nPrint \`Even\` if the number is even, otherwise print \`Odd\`.`,
    inputFormat: `A single line containing an integer \`n\`.`,
    outputFormat: `Print \`Even\` or \`Odd\`.`,
    constraints: `-10^9 <= n <= 10^9`,
    examples: [
      { input: '4',  output: 'Even', explanation: '4 is divisible by 2.' },
      { input: '7',  output: 'Odd',  explanation: '7 is not divisible by 2.' },
      { input: '0',  output: 'Even', explanation: '0 is considered even.' },
    ],
    hints: ['Use the modulo operator %', 'If n % 2 == 0, the number is even.'],
    tags: ['math', 'beginner'],
    difficulty: 'Easy',
    points: 50,
    acceptanceRate: 95.1,
  },
  {
    title: 'Check Prime Number',
    description: `Given a positive integer \`n\`, determine whether it is a **prime number**.\n\nA prime number is a number greater than 1 that has no divisors other than 1 and itself.`,
    inputFormat: `A single line containing a positive integer \`n\`.`,
    outputFormat: `Print \`Prime\` if \`n\` is prime, otherwise print \`Not Prime\`.`,
    constraints: `1 <= n <= 10^6`,
    examples: [
      { input: '7',  output: 'Prime',     explanation: '7 has no divisors other than 1 and 7.' },
      { input: '12', output: 'Not Prime', explanation: '12 is divisible by 2, 3, 4, 6.' },
      { input: '2',  output: 'Prime',     explanation: '2 is the smallest prime number.' },
      { input: '1',  output: 'Not Prime', explanation: '1 is not considered a prime number.' },
    ],
    hints: [
      'Loop from 2 to √n. If any number divides n evenly, it\'s not prime.',
      'Handle edge cases: n=1 is not prime, n=2 is prime.',
      'Checking up to √n is sufficient — if n has a factor > √n, the other factor must be < √n.',
    ],
    tags: ['math', 'number-theory'],
    difficulty: 'Easy',
    points: 75,
    acceptanceRate: 78.3,
  },
  {
    title: 'Factorial of a Number',
    description: `Given a non-negative integer \`n\`, return its **factorial**.\n\nThe factorial of \`n\` (written as \`n!\`) is the product of all positive integers less than or equal to \`n\`.\n\nBy definition, \`0! = 1\`.`,
    inputFormat: `A single line containing a non-negative integer \`n\`.`,
    outputFormat: `A single integer — the factorial of \`n\`.`,
    constraints: `0 <= n <= 12`,
    examples: [
      { input: '5', output: '120',       explanation: '5! = 5 × 4 × 3 × 2 × 1 = 120' },
      { input: '0', output: '1',         explanation: '0! = 1 by definition.' },
      { input: '3', output: '6',         explanation: '3! = 3 × 2 × 1 = 6' },
    ],
    hints: [
      'Either use a loop or recursion.',
      'Remember: 0! = 1 is the base case.',
    ],
    tags: ['math', 'recursion', 'beginner'],
    difficulty: 'Easy',
    points: 75,
    acceptanceRate: 88.9,
  },
  {
    title: 'Fibonacci Number',
    description: `Given an integer \`n\`, return the \`n\`-th number in the **Fibonacci sequence**.\n\nThe Fibonacci sequence is defined as:\n- \`F(0) = 0\`\n- \`F(1) = 1\`\n- \`F(n) = F(n-1) + F(n-2)\` for \`n > 1\``,
    inputFormat: `A single line containing a non-negative integer \`n\`.`,
    outputFormat: `A single integer — the \`n\`-th Fibonacci number.`,
    constraints: `0 <= n <= 30`,
    examples: [
      { input: '0',  output: '0',  explanation: 'F(0) = 0' },
      { input: '1',  output: '1',  explanation: 'F(1) = 1' },
      { input: '6',  output: '8',  explanation: 'F(6) = 0,1,1,2,3,5,8 → 8' },
      { input: '10', output: '55', explanation: 'F(10) = 55' },
    ],
    hints: [
      'Use iteration or recursion.',
      'For large n, recursion without memoization is slow.',
      'Dynamic programming or simple iteration works best.',
    ],
    tags: ['math', 'dynamic-programming', 'recursion'],
    difficulty: 'Easy',
    points: 75,
    acceptanceRate: 84.2,
  },
  {
    title: 'Reverse a String',
    description: `Given a string \`s\`, return the string reversed.\n\nDo not use any built-in reverse functions — implement it yourself using a loop or two-pointer technique.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `A single line containing the reversed string.`,
    constraints: `1 <= s.length <= 10^5\ns consists of printable ASCII characters.`,
    examples: [
      { input: 'hello',     output: 'olleh',     explanation: 'Characters in reverse order.' },
      { input: 'abcde',     output: 'edcba',     explanation: '"a" swaps with "e", "b" with "d".' },
      { input: 'racecar',   output: 'racecar',   explanation: 'Palindrome — same reversed.' },
    ],
    hints: [
      'Use two pointers — one from start, one from end — and swap characters.',
      'Or iterate from the last character to the first and build the result.',
    ],
    tags: ['string', 'two-pointers', 'beginner'],
    difficulty: 'Easy',
    points: 75,
    acceptanceRate: 82.6,
  },
  {
    title: 'Count Vowels in a String',
    description: `Given a string \`s\`, count the number of **vowels** (a, e, i, o, u) in it. Both uppercase and lowercase vowels count.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `A single integer — the count of vowels in \`s\`.`,
    constraints: `1 <= s.length <= 10^5\ns consists of letters and spaces only.`,
    examples: [
      { input: 'hello',        output: '2', explanation: '"e" and "o" are vowels.' },
      { input: 'AEIOU',        output: '5', explanation: 'All five are uppercase vowels.' },
      { input: 'rhythm',       output: '0', explanation: 'No vowels in "rhythm".' },
      { input: 'Hello World',  output: '3', explanation: '"e", "o", "o" are vowels.' },
    ],
    hints: [
      'Convert the string to lowercase first.',
      'Check each character against the set {a, e, i, o, u}.',
    ],
    tags: ['string', 'beginner'],
    difficulty: 'Easy',
    points: 50,
    acceptanceRate: 90.4,
  },
  {
    title: 'Sum of Digits',
    description: `Given a non-negative integer \`n\`, return the **sum of its digits**.\n\nFor example, the sum of digits of 1234 is 1+2+3+4 = 10.`,
    inputFormat: `A single line containing a non-negative integer \`n\`.`,
    outputFormat: `A single integer — the sum of digits of \`n\`.`,
    constraints: `0 <= n <= 10^18`,
    examples: [
      { input: '1234',  output: '10', explanation: '1+2+3+4 = 10' },
      { input: '9999',  output: '36', explanation: '9+9+9+9 = 36' },
      { input: '0',     output: '0',  explanation: 'Single digit 0.' },
    ],
    hints: [
      'Extract each digit using n % 10, then divide n by 10.',
      'Or treat the number as a string and sum the integer value of each character.',
    ],
    tags: ['math', 'beginner'],
    difficulty: 'Easy',
    points: 50,
    acceptanceRate: 91.0,
  },
  {
    title: 'Power of Two',
    description: `Given an integer \`n\`, return \`true\` if it is a **power of two**, otherwise return \`false\`.\n\nAn integer \`n\` is a power of two if there exists an integer \`x\` such that \`n == 2^x\`.`,
    inputFormat: `A single line containing an integer \`n\`.`,
    outputFormat: `Print \`true\` if \`n\` is a power of two, otherwise \`false\`.`,
    constraints: `-2^31 <= n <= 2^31 - 1`,
    examples: [
      { input: '1',  output: 'true',  explanation: '2^0 = 1' },
      { input: '16', output: 'true',  explanation: '2^4 = 16' },
      { input: '3',  output: 'false', explanation: '3 is not a power of two.' },
      { input: '0',  output: 'false', explanation: '0 is not a power of two.' },
    ],
    hints: [
      'A power of two has exactly one bit set in binary representation.',
      'The bit trick: n > 0 && (n & (n-1)) == 0 checks if n is a power of two in O(1).',
      'Or keep dividing n by 2 until it\'s not divisible — check if result is 1.',
    ],
    tags: ['math', 'bit-manipulation'],
    difficulty: 'Easy',
    points: 75,
    acceptanceRate: 73.8,
  },
  {
    title: 'Second Largest Number',
    description: `Given an array of \`n\` integers, find the **second largest** distinct number in the array.\n\nIf no second largest exists (all elements are the same), print \`-1\`.`,
    inputFormat: `- First line: integer \`n\` (size of array)\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the second largest distinct element, or \`-1\` if it doesn't exist.`,
    constraints: `1 <= n <= 10^5\n-10^9 <= arr[i] <= 10^9`,
    examples: [
      { input: '5\n3 1 4 1 5',    output: '4',  explanation: 'Sorted distinct: 5,4,3,1. Second largest is 4.' },
      { input: '4\n10 10 10 10',  output: '-1', explanation: 'All values are the same, no second largest.' },
      { input: '3\n5 3 9',        output: '5',  explanation: 'Sorted: 9,5,3. Second largest is 5.' },
    ],
    hints: [
      'Track two variables: largest and secondLargest.',
      'Update them as you iterate through the array.',
      'Alternatively, collect distinct values and sort them.',
    ],
    tags: ['array', 'beginner', 'sorting'],
    difficulty: 'Easy',
    points: 100,
    acceptanceRate: 69.5,
  },
];

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    await sequelize.sync({ alter: true });
    console.log('✅ Models synced');

    // Make createdBy nullable (safe to run multiple times)
    try {
      await sequelize.query('ALTER TABLE "Problems" ALTER COLUMN "createdBy" DROP NOT NULL;');
    } catch (_) { /* already nullable */ }

    const existing = await Problem.count();
    console.log(`ℹ️  Current problem count: ${existing}`);

    const records = SIMPLE_PROBLEMS.map(p => ({
      ...p,
      slug: toSlug(p.title),
      isActive: true,
      testCases: p.examples.map(ex => ({ input: ex.input, output: ex.output })),
      followUp: null,
      similarQuestions: [],
      companies: ['Infosys', 'TCS', 'Wipro', 'Accenture'],
      timeLimit: 2000,
      memoryLimit: 256,
      acceptedCount: 0,
      submissionCount: 0,
      createdBy: null,
    }));

    await Problem.bulkCreate(records, { validate: true });
    console.log(`🎉 Seeded ${records.length} simple problems successfully!`);
    records.forEach((r, i) => console.log(`   ${i + 1}. ${r.title} [${r.difficulty}]`));

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

seed();
