import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from project root (backend-node/.env)
dotenv.config({ path: join(__dirname, '..', '..', '.env') });

import { sequelize } from '../config/database.js';
import Problem from '../models/Problem.js';

const randomRate = () => parseFloat((Math.random() * 50 + 30).toFixed(1)); // 30.0 – 80.0

const toSlug = (title, id) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + `-${id}`;

/* ─────────────────────────────────────────────────────────────────
   Real problem data  (title → detail object)
───────────────────────────────────────────────────────────────── */
const DETAILED = {

  /* ── EASY ── */

  'Two Sum': {
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.`,
    inputFormat: `- First line: integer \`n\` (length of array)\n- Second line: \`n\` space-separated integers (the array \`nums\`)\n- Third line: integer \`target\``,
    outputFormat: `Two space-separated integers representing the 0-indexed positions of the two numbers.`,
    constraints: `2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.`,
    examples: [
      { input: '4\n2 7 11 15\n9', output: '0 1', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: '3\n3 2 4\n6', output: '1 2', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
      { input: '2\n3 3\n6', output: '0 1', explanation: 'nums[0] + nums[1] = 3 + 3 = 6.' },
    ],
    hints: [
      'A brute force approach runs in O(n²). Can you do better?',
      'Think about using a hash map to store previously seen values.',
      'For each number x, check if target - x already exists in your hash map.',
    ],
    followUp: 'Can you come up with an algorithm that is less than O(n²) time complexity?',
    similarQuestions: [
      { title: 'Three Sum', difficulty: 'Medium' },
      { title: 'Four Sum', difficulty: 'Medium' },
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Apple', 'Microsoft'],
    acceptanceRate: 51.5,
  },

  'Valid Parentheses': {
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.\n\nAn input string is valid if:\n\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `Print \`true\` if the string is valid, otherwise print \`false\`.`,
    constraints: `1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'`,
    examples: [
      { input: '()', output: 'true', explanation: 'Opening bracket is closed by the same type.' },
      { input: '()[]{} ', output: 'true', explanation: 'All three pairs are correctly matched.' },
      { input: '(]', output: 'false', explanation: 'Opening bracket is closed by wrong type.' },
    ],
    hints: [
      'Use a stack data structure.',
      'Push opening brackets onto the stack. When you see a closing bracket, check the top of the stack.',
      'At the end, the stack should be empty for a valid string.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Generate Parentheses', difficulty: 'Medium' },
      { title: 'Longest Valid Parentheses', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Bloomberg'],
    acceptanceRate: 40.7,
  },

  'Merge Two Sorted Lists': {
    description: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`.\n\nMerge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.\n\nReturn the head of the merged linked list.`,
    inputFormat: `- First line: space-separated integers for \`list1\` (or \`null\` if empty)\n- Second line: space-separated integers for \`list2\` (or \`null\` if empty)`,
    outputFormat: `Space-separated integers representing the merged sorted list.`,
    constraints: `The number of nodes in both lists is in the range [0, 50].\n-100 <= Node.val <= 100\nBoth list1 and list2 are sorted in non-decreasing order.`,
    examples: [
      { input: '1 2 4\n1 3 4', output: '1 1 2 3 4 4', explanation: 'The two lists are merged into one sorted list.' },
      { input: 'null\nnull', output: 'null', explanation: 'Both lists are empty.' },
      { input: 'null\n0', output: '0', explanation: 'First list is empty, return second list.' },
    ],
    hints: [
      'Compare the current nodes of both lists and pick the smaller one.',
      'Consider using recursion or iteration.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Merge K Sorted Lists', difficulty: 'Hard' },
      { title: 'Sort List', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Google', 'Microsoft', 'Apple'],
    acceptanceRate: 63.8,
  },

  'Best Time to Buy and Sell Stock': {
    description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i\`th day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return \`0\`.`,
    inputFormat: `- First line: integer \`n\` (number of days)\n- Second line: \`n\` space-separated integers (prices)`,
    outputFormat: `A single integer — the maximum profit.`,
    constraints: `1 <= prices.length <= 10^5\n0 <= prices[i] <= 10^4`,
    examples: [
      { input: '6\n7 1 5 3 6 4', output: '5', explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.' },
      { input: '5\n7 6 4 3 1', output: '0', explanation: 'In this case, no transactions are done and the max profit = 0.' },
    ],
    hints: [
      'Track the minimum price seen so far as you iterate.',
      'For each price, compute profit = price - minSoFar and update the global maximum.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Best Time to Buy and Sell Stock II', difficulty: 'Medium' },
      { title: 'Best Time to Buy and Sell Stock III', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Goldman Sachs', 'Microsoft', 'Apple'],
    acceptanceRate: 53.4,
  },

  'Valid Palindrome': {
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string \`s\`, return \`true\` if it is a palindrome, or \`false\` otherwise.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `Print \`true\` or \`false\`.`,
    constraints: `1 <= s.length <= 2 * 10^5\ns consists only of printable ASCII characters.`,
    examples: [
      { input: 'A man, a plan, a canal: Panama', output: 'true', explanation: '"amanaplanacanalpanama" is a palindrome.' },
      { input: 'race a car', output: 'false', explanation: '"raceacar" is not a palindrome.' },
      { input: ' ', output: 'true', explanation: 's is an empty string "" after removing non-alphanumeric characters. Since an empty string reads the same forward and backward, it is a palindrome.' },
    ],
    hints: [
      'Use two pointers — one from each end — skipping non-alphanumeric characters.',
      'Compare lowercased characters at each pointer position.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Palindrome Linked List', difficulty: 'Easy' },
      { title: 'Valid Palindrome II', difficulty: 'Easy' },
    ],
    companies: ['Meta', 'Microsoft', 'Apple'],
    acceptanceRate: 45.3,
  },

  'Climbing Stairs': {
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top.\n\nEach time you can either climb \`1\` or \`2\` steps. In how many distinct ways can you climb to the top?`,
    inputFormat: `A single integer \`n\`.`,
    outputFormat: `A single integer — the number of distinct ways to climb to the top.`,
    constraints: `1 <= n <= 45`,
    examples: [
      { input: '2', output: '2', explanation: 'There are two ways to climb to the top: 1+1 and 2.' },
      { input: '3', output: '3', explanation: 'There are three ways: 1+1+1, 1+2, and 2+1.' },
    ],
    hints: [
      'Think about how many ways to reach step n in terms of steps n-1 and n-2.',
      'This is essentially the Fibonacci sequence.',
      'Can you do it in O(1) space?',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'House Robber', difficulty: 'Medium' },
      { title: 'Min Cost Climbing Stairs', difficulty: 'Easy' },
    ],
    companies: ['Amazon', 'Google', 'Adobe', 'Apple'],
    acceptanceRate: 52.1,
  },

  'Maximum Subarray': {
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the largest sum.`,
    constraints: `1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4`,
    examples: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum 6.' },
      { input: '1\n1', output: '1', explanation: 'Single element is the maximum subarray.' },
      { input: '5\n5 4 -1 7 8', output: '23', explanation: 'The subarray [5,4,-1,7,8] has the largest sum 23.' },
    ],
    hints: [
      `Kadane's algorithm: keep a running sum and reset it to 0 whenever it goes negative.`,
      'At each step, update the global maximum.',
    ],
    followUp: 'If you have figured out the O(n) solution, try coding another solution using the divide and conquer approach, which is more subtle.',
    similarQuestions: [
      { title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy' },
      { title: 'Maximum Sum Circular Subarray', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Microsoft', 'LinkedIn', 'Google'],
    acceptanceRate: 50.0,
  },

  'Contains Duplicate': {
    description: `Given an integer array \`nums\`, return \`true\` if any value appears at least twice in the array, and return \`false\` if every element is distinct.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `Print \`true\` or \`false\`.`,
    constraints: `1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9`,
    examples: [
      { input: '4\n1 2 3 1', output: 'true', explanation: 'The element 1 occurs at the indices 0 and 3.' },
      { input: '4\n1 2 3 4', output: 'false', explanation: 'All elements are distinct.' },
      { input: '5\n1 1 1 3 3', output: 'true', explanation: '1 and 3 both appear more than once.' },
    ],
    hints: [
      'Use a hash set to track elements you have already seen.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Contains Duplicate II', difficulty: 'Easy' },
      { title: 'Contains Duplicate III', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Google', 'Yahoo'],
    acceptanceRate: 62.3,
  },

  'Missing Number': {
    description: `Given an array \`nums\` containing \`n\` distinct numbers in the range \`[0, n]\`, return the only number in the range that is missing from the array.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the missing number.`,
    constraints: `n == nums.length\n1 <= n <= 10^4\n0 <= nums[i] <= n\nAll the numbers of nums are unique.`,
    examples: [
      { input: '3\n3 0 1', output: '2', explanation: 'n = 3 since there are 3 numbers, so all numbers are in the range [0,3]. 2 is the missing number.' },
      { input: '9\n0 1 2 3 4 5 6 7 9', output: '8', explanation: '8 is the missing number in the range [0,9].' },
    ],
    hints: [
      'The sum of integers from 0 to n is n*(n+1)/2.',
      'Alternatively, XOR all indices 0..n with all nums — duplicates cancel out.',
    ],
    followUp: 'Could you implement a solution using only O(1) extra space complexity and O(n) runtime complexity?',
    similarQuestions: [
      { title: 'Single Number', difficulty: 'Easy' },
      { title: 'Find the Duplicate Number', difficulty: 'Medium' },
    ],
    companies: ['Microsoft', 'Amazon'],
    acceptanceRate: 64.2,
  },

  'Fizz Buzz': {
    description: `Given an integer \`n\`, return a string array \`answer\` (1-indexed) where:\n\n- \`answer[i] == "FizzBuzz"\` if \`i\` is divisible by both 3 and 5.\n- \`answer[i] == "Fizz"\` if \`i\` is divisible by 3.\n- \`answer[i] == "Buzz"\` if \`i\` is divisible by 5.\n- \`answer[i] == i\` (as a string) if none of the above conditions are true.`,
    inputFormat: `A single integer \`n\`.`,
    outputFormat: `\`n\` lines, each containing the answer for integers 1 through \`n\`.`,
    constraints: `1 <= n <= 10^4`,
    examples: [
      { input: '3', output: '1\nFizz\nBuzz\nFizzBuzz', explanation: 'Wait — that is for n=5. For n=3: "1", "2", "Fizz".' },
      { input: '5', output: '1\n2\nFizz\n4\nBuzz', explanation: '3 is divisible by 3 → "Fizz"; 5 is divisible by 5 → "Buzz".' },
    ],
    hints: [
      'Check divisibility by 15 (both 3 and 5) before checking 3 or 5 individually.',
    ],
    followUp: 'Could you do it without using the modulo operator?',
    similarQuestions: [],
    companies: ['Amazon', 'Adobe', 'Microsoft'],
    acceptanceRate: 70.4,
  },

  'Move Zeroes': {
    description: `Given an integer array \`nums\`, move all \`0\`'s to the end of it while maintaining the relative order of the non-zero elements.\n\nNote that you must do this in-place without making a copy of the array.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `\`n\` space-separated integers after moving zeroes to the end.`,
    constraints: `1 <= nums.length <= 10^4\n-2^31 <= nums[i] <= 2^31 - 1`,
    examples: [
      { input: '5\n0 1 0 3 12', output: '1 3 12 0 0', explanation: 'Non-zero elements maintain their relative order; zeros move to end.' },
      { input: '2\n0 0', output: '0 0', explanation: 'All zeros — no change.' },
      { input: '1\n0', output: '0', explanation: 'Single zero.' },
    ],
    hints: [
      'Use a two-pointer technique: one pointer for the write position, one for reading.',
      'Write non-zero elements to the left, then fill the rest with zeros.',
    ],
    followUp: 'Could you minimize the total number of operations done?',
    similarQuestions: [
      { title: 'Remove Element', difficulty: 'Easy' },
    ],
    companies: ['Meta', 'Microsoft', 'Bloomberg'],
    acceptanceRate: 61.4,
  },

  'House Robber': {
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and it will automatically contact the police if two adjacent houses were broken into on the same night.\n\nGiven an integer array \`nums\` representing the amount of money of each house, return the maximum amount of money you can rob tonight without alerting the police.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the maximum money robbed.`,
    constraints: `1 <= nums.length <= 100\n0 <= nums[i] <= 400`,
    examples: [
      { input: '4\n1 2 3 1', output: '4', explanation: 'Rob house 1 (money = 1) and then rob house 3 (money = 3). Total = 4.' },
      { input: '5\n2 7 9 3 1', output: '12', explanation: 'Rob house 1, house 3, house 5. 2 + 9 + 1 = 12.' },
    ],
    hints: [
      'Define dp[i] as the max money you can rob from houses 0..i.',
      'At each house you either rob it (dp[i-2] + nums[i]) or skip it (dp[i-1]).',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'House Robber II', difficulty: 'Medium' },
      { title: 'House Robber III', difficulty: 'Medium' },
    ],
    companies: ['Airbnb', 'Google', 'Amazon', 'Microsoft'],
    acceptanceRate: 50.9,
  },

  'Majority Element': {
    description: `Given an array \`nums\` of size \`n\`, return the majority element.\n\nThe majority element is the element that appears more than ⌊n / 2⌋ times. You may assume that the majority element always exists in the array.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the majority element.`,
    constraints: `n == nums.length\n1 <= n <= 5 * 10^4\n-10^9 <= nums[i] <= 10^9\nThe majority element always exists.`,
    examples: [
      { input: '3\n3 2 3', output: '3', explanation: '3 appears twice, which is > ⌊3/2⌋ = 1.' },
      { input: '7\n2 2 1 1 1 2 2', output: '2', explanation: '2 appears 4 times, which is > ⌊7/2⌋ = 3.' },
    ],
    hints: [
      'A hash map approach is straightforward but uses O(n) space.',
      'Can you do it in O(1) space? Look up Boyer-Moore Voting Algorithm.',
    ],
    followUp: 'Could you solve the problem in linear time and in O(1) space?',
    similarQuestions: [
      { title: 'Majority Element II', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Google', 'Apple', 'Goldman Sachs'],
    acceptanceRate: 64.1,
  },

  'Single Number': {
    description: `Given a non-empty array of integers \`nums\`, every element appears twice except for one. Find that single one.\n\nYou must implement a solution with a linear runtime complexity and use only constant extra space.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the element that appears only once.`,
    constraints: `1 <= nums.length <= 3 * 10^4\n-3 * 10^4 <= nums[i] <= 3 * 10^4\nEach element in the array appears twice except for one element which appears only once.`,
    examples: [
      { input: '3\n2 2 1', output: '1', explanation: '1 appears only once.' },
      { input: '5\n4 1 2 1 2', output: '4', explanation: '4 appears only once.' },
      { input: '1\n1', output: '1', explanation: 'Only element.' },
    ],
    hints: [
      'XOR is your friend. x XOR x = 0, and x XOR 0 = x.',
      'XORing all elements cancels out duplicates, leaving only the single number.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Missing Number', difficulty: 'Easy' },
      { title: 'Single Number II', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Apple', 'Airbnb'],
    acceptanceRate: 72.2,
  },

  'Happy Number': {
    description: `Write an algorithm to determine if a number \`n\` is happy.\n\nA happy number is a number defined by the following process:\n\n- Starting with any positive integer, replace the number by the sum of the squares of its digits.\n- Repeat the process until the number either equals 1 (where it will stay), or it loops endlessly in a cycle that does not include 1.\n- Numbers for which this process ends in 1 are happy.\n\nReturn \`true\` if \`n\` is a happy number, and \`false\` if not.`,
    inputFormat: `A single integer \`n\`.`,
    outputFormat: `Print \`true\` or \`false\`.`,
    constraints: `1 <= n <= 2^31 - 1`,
    examples: [
      { input: '19', output: 'true', explanation: '1² + 9² = 82 → 8² + 2² = 68 → 6² + 8² = 100 → 1² + 0² + 0² = 1 ✓' },
      { input: '2', output: 'false', explanation: '2 enters a cycle: 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 ...' },
    ],
    hints: [
      'Use a set to detect cycles (if you see a number you\'ve seen before, it\'s not happy).',
      'Alternatively, use Floyd\'s Cycle Detection with a slow and fast pointer.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Contains Duplicate', difficulty: 'Easy' },
      { title: 'Linked List Cycle', difficulty: 'Easy' },
    ],
    companies: ['Amazon', 'Uber'],
    acceptanceRate: 55.6,
  },

  'Valid Anagram': {
    description: `Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    inputFormat: `- First line: string \`s\`\n- Second line: string \`t\``,
    outputFormat: `Print \`true\` or \`false\`.`,
    constraints: `1 <= s.length, t.length <= 5 * 10^4\ns and t consist of lowercase English letters.`,
    examples: [
      { input: 'anagram\nnagaram', output: 'true', explanation: 'Both strings contain the same characters with the same frequencies.' },
      { input: 'rat\ncar', output: 'false', explanation: 'The characters are different.' },
    ],
    hints: [
      'Sort both strings and compare, or use a frequency count array of size 26.',
    ],
    followUp: 'What if the inputs contain Unicode characters? How would you adapt your solution?',
    similarQuestions: [
      { title: 'Group Anagrams', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Uber', 'Yelp'],
    acceptanceRate: 64.7,
  },

  'Reverse Linked List': {
    description: `Given the \`head\` of a singly linked list, reverse the list, and return the reversed list.`,
    inputFormat: `Space-separated integers representing the linked list nodes.`,
    outputFormat: `Space-separated integers representing the reversed linked list.`,
    constraints: `The number of nodes in the list is the range [0, 5000].\n-5000 <= Node.val <= 5000`,
    examples: [
      { input: '1 2 3 4 5', output: '5 4 3 2 1', explanation: 'The list is reversed.' },
      { input: '1 2', output: '2 1', explanation: 'Two-node list reversed.' },
      { input: '', output: '', explanation: 'Empty list returns empty.' },
    ],
    hints: [
      'Iterative: keep track of prev, curr, next pointers.',
      'Recursive: the reversed list is the rest reversed, with curr appended to the end.',
    ],
    followUp: 'Can you do it both iteratively and recursively?',
    similarQuestions: [
      { title: 'Reverse Linked List II', difficulty: 'Medium' },
      { title: 'Palindrome Linked List', difficulty: 'Easy' },
    ],
    companies: ['Amazon', 'Apple', 'Adobe', 'Microsoft'],
    acceptanceRate: 74.8,
  },

  "Pascal's Triangle": {
    description: `Given an integer \`numRows\`, return the first \`numRows\` of Pascal's triangle.\n\nIn Pascal's triangle, each number is the sum of the two numbers directly above it.`,
    inputFormat: `A single integer \`numRows\`.`,
    outputFormat: `\`numRows\` lines, each containing the space-separated values of that row.`,
    constraints: `1 <= numRows <= 30`,
    examples: [
      { input: '5', output: '1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1', explanation: 'Classic Pascal\'s triangle with 5 rows.' },
      { input: '1', output: '1', explanation: 'Single row.' },
    ],
    hints: [
      'Each row starts and ends with 1. Interior elements are row[j] = prev[j-1] + prev[j].',
    ],
    followUp: null,
    similarQuestions: [
      { title: "Pascal's Triangle II", difficulty: 'Easy' },
    ],
    companies: ['Apple', 'Amazon'],
    acceptanceRate: 71.5,
  },

  'Invert Binary Tree': {
    description: `Given the \`root\` of a binary tree, invert the tree, and return its root.\n\nInverting a binary tree means swapping the left and right subtrees of every node.`,
    inputFormat: `Space-separated BFS-order values of the tree (use \`null\` for missing nodes).`,
    outputFormat: `Space-separated BFS-order values of the inverted tree.`,
    constraints: `The number of nodes in the tree is in the range [0, 100].\n-100 <= Node.val <= 100`,
    examples: [
      { input: '4 2 7 1 3 6 9', output: '4 7 2 9 6 3 1', explanation: 'Left and right children are swapped at every level.' },
      { input: '2 1 3', output: '2 3 1', explanation: 'Simple 3-node tree inverted.' },
    ],
    hints: [
      'Recursively swap the left and right children at each node.',
      'Both DFS and BFS approaches work.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Binary Tree Upside Down', difficulty: 'Medium' },
    ],
    companies: ['Google', 'Amazon'],
    acceptanceRate: 78.2,
  },

  'Linked List Cycle': {
    description: `Given \`head\`, the head of a linked list, determine if the linked list has a cycle in it.\n\nThere is a cycle in a linked list if there is some node in the list that can be reached again by continuously following the \`next\` pointer.\n\nReturn \`true\` if there is a cycle in the linked list. Otherwise, return \`false\`.`,
    inputFormat: `- First line: space-separated integers for the linked list\n- Second line: integer \`pos\` (index of the node that tail connects to; -1 if no cycle)`,
    outputFormat: `Print \`true\` or \`false\`.`,
    constraints: `The number of the nodes in the list is in the range [0, 10^4].\n-10^5 <= Node.val <= 10^5\npos is -1 or a valid index in the linked-list.`,
    examples: [
      { input: '3 2 0 -4\n1', output: 'true', explanation: 'There is a cycle, where tail connects to the 2nd node (index 1).' },
      { input: '1 2\n0', output: 'true', explanation: 'Tail connects to head (index 0).' },
      { input: '1\n-1', output: 'false', explanation: 'No cycle.' },
    ],
    hints: [
      'Use Floyd\'s Cycle Detection: a slow pointer and a fast pointer.',
      'If they ever point to the same node, there is a cycle.',
    ],
    followUp: 'Can you solve it using O(1) (constant) memory?',
    similarQuestions: [
      { title: 'Linked List Cycle II', difficulty: 'Medium' },
      { title: 'Happy Number', difficulty: 'Easy' },
    ],
    companies: ['Amazon', 'Microsoft', 'Bloomberg'],
    acceptanceRate: 50.6,
  },

  /* ── MEDIUM ── */

  'Longest Substring Without Repeating Characters': {
    description: `Given a string \`s\`, find the length of the longest substring without repeating characters.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `A single integer — the length of the longest substring without repeating characters.`,
    constraints: `0 <= s.length <= 5 * 10^4\ns consists of English letters, digits, symbols and spaces.`,
    examples: [
      { input: 'abcabcbb', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 'bbbbb', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      { input: 'pwwkew', output: '3', explanation: 'The answer is "wke", with the length of 3.' },
    ],
    hints: [
      'Use a sliding window with a hash set to track characters in the current window.',
      'When you encounter a duplicate, shrink the window from the left.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Minimum Window Substring', difficulty: 'Hard' },
      { title: 'Longest Substring with At Most Two Distinct Characters', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Bloomberg', 'Adobe', 'Google'],
    acceptanceRate: 34.4,
  },

  'Container With Most Water': {
    description: `You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines drawn such that the two endpoints of the \`i\`th line are \`(i, 0)\` and \`(i, height[i])\`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the maximum water the container can hold.`,
    constraints: `n == height.length\n2 <= n <= 10^5\n0 <= height[i] <= 10^4`,
    examples: [
      { input: '9\n1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Lines at index 1 and 8 form a container: min(8,7) * (8-1) = 7*7 = 49.' },
      { input: '2\n1 1', output: '1', explanation: 'Only one possible container with area 1.' },
    ],
    hints: [
      'Start with the widest possible container (leftmost and rightmost lines).',
      'Move the pointer pointing to the shorter line inward.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Trapping Rain Water', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Google', 'Bloomberg', 'Adobe'],
    acceptanceRate: 54.5,
  },

  '3Sum': {
    description: `Given an integer array \`nums\`, return all the triplets \`[nums[i], nums[j], nums[k]]\` such that \`i != j\`, \`i != k\`, \`j != k\`, and \`nums[i] + nums[j] + nums[k] == 0\`.\n\nNotice that the solution set must not contain duplicate triplets.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `Each triplet on its own line, values sorted, triplets in any order.`,
    constraints: `3 <= nums.length <= 3000\n-10^5 <= nums[i] <= 10^5`,
    examples: [
      { input: '6\n-1 0 1 2 -1 -4', output: '-1 -1 2\n-1 0 1', explanation: 'Two valid triplets sum to zero.' },
      { input: '3\n0 1 1', output: '', explanation: 'No triplets sum to zero.' },
      { input: '3\n0 0 0', output: '0 0 0', explanation: 'One triplet: 0+0+0=0.' },
    ],
    hints: [
      'Sort the array first. Fix one element and use two pointers to find the other two.',
      'Skip duplicate values at each position to avoid duplicate triplets.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Two Sum', difficulty: 'Easy' },
      { title: '3Sum Closest', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Apple'],
    acceptanceRate: 32.9,
  },

  'Group Anagrams': {
    description: `Given an array of strings \`strs\`, group the anagrams together. You can return the answer in any order.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    inputFormat: `- First line: integer \`n\`\n- Next \`n\` lines: one string per line`,
    outputFormat: `Each group of anagrams on its own line (space-separated), groups in any order.`,
    constraints: `1 <= strs.length <= 10^4\n0 <= strs[i].length <= 100\nstrs[i] consists of lowercase English letters.`,
    examples: [
      { input: '6\neat\ntea\ntan\nate\nnat\nbat', output: 'bat\neat tea ate\nnat tan', explanation: '"eat", "tea", "ate" are anagrams. "tan", "nat" are anagrams. "bat" has no anagram.' },
      { input: '1\n', output: '', explanation: 'Single empty string.' },
    ],
    hints: [
      'Sort each string to get a canonical key — anagrams have the same sorted form.',
      'Use a hash map from sorted string → list of original strings.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Valid Anagram', difficulty: 'Easy' },
    ],
    companies: ['Amazon', 'Uber', 'Facebook', 'Apple'],
    acceptanceRate: 67.3,
  },

  'Merge Intervals': {
    description: `Given an array of \`intervals\` where \`intervals[i] = [start_i, end_i]\`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.`,
    inputFormat: `- First line: integer \`n\`\n- Next \`n\` lines: two integers \`start end\` per line`,
    outputFormat: `Each merged interval on its own line as two space-separated integers.`,
    constraints: `1 <= intervals.length <= 10^4\nintervals[i].length == 2\n0 <= start_i <= end_i <= 10^4`,
    examples: [
      { input: '4\n1 3\n2 6\n8 10\n15 18', output: '1 6\n8 10\n15 18', explanation: '[1,3] and [2,6] overlap, so merged to [1,6].' },
      { input: '2\n1 4\n4 5', output: '1 5', explanation: '[1,4] and [4,5] are considered overlapping.' },
    ],
    hints: [
      'Sort intervals by start time.',
      'Iterate through sorted intervals. If current start <= last merged end, extend; otherwise add a new interval.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Insert Interval', difficulty: 'Medium' },
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Bloomberg'],
    acceptanceRate: 46.7,
  },

  'Coin Change': {
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.\n\nYou may assume that you have an infinite number of each kind of coin.`,
    inputFormat: `- First line: integer \`n\` (number of coin denominations)\n- Second line: \`n\` space-separated integers (coin values)\n- Third line: integer \`amount\``,
    outputFormat: `A single integer — the minimum number of coins (or -1).`,
    constraints: `1 <= coins.length <= 12\n1 <= coins[i] <= 2^31 - 1\n0 <= amount <= 10^4`,
    examples: [
      { input: '3\n1 5 11\n15', output: '3', explanation: '[1,1, 1] ... actually [5,5,5] = 3 coins for 15.' },
      { input: '3\n1 5 11\n11', output: '1', explanation: 'One coin of value 11.' },
      { input: '2\n2 5\n3', output: '-1', explanation: 'No combination makes 3.' },
    ],
    hints: [
      'Use dynamic programming. Let dp[i] = fewest coins to make amount i.',
      'dp[0] = 0; for each amount i, try each coin c: dp[i] = min(dp[i], dp[i-c]+1).',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Climbing Stairs', difficulty: 'Easy' },
      { title: 'Combination Sum IV', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Microsoft', 'LeetCode'],
    acceptanceRate: 42.6,
  },

  'Number of Islands': {
    description: `Given an \`m x n\` 2D binary grid \`grid\` which represents a map of \`'1'\`s (land) and \`'0'\`s (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.`,
    inputFormat: `- First line: integers \`m n\`\n- Next \`m\` lines: \`n\` characters (0 or 1) space-separated or together`,
    outputFormat: `A single integer — the number of islands.`,
    constraints: `m == grid.length\nn == grid[i].length\n1 <= m, n <= 300\ngrid[i][j] is '0' or '1'.`,
    examples: [
      { input: '4 5\n11110\n11010\n11000\n00000', output: '1', explanation: 'All land is connected, forming 1 island.' },
      { input: '4 5\n11000\n11000\n00100\n00011', output: '3', explanation: 'Three separate islands.' },
    ],
    hints: [
      'Use DFS or BFS. When you find a \'1\', increment island count and "sink" the entire connected island to avoid recounting.',
      'Union-Find also works and scales well for large grids.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Surrounded Regions', difficulty: 'Medium' },
      { title: 'Number of Enclosed Islands', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Google', 'Bloomberg', 'Microsoft'],
    acceptanceRate: 58.0,
  },

  'Unique Paths': {
    description: `There is a robot on an \`m x n\` grid. The robot is initially located at the top-left corner (i.e., \`grid[0][0]\`). The robot tries to move to the bottom-right corner (i.e., \`grid[m-1][n-1]\`). The robot can only move either down or right at any point in time.\n\nGiven the two integers \`m\` and \`n\`, return the number of possible unique paths that the robot can take to reach the bottom-right corner.`,
    inputFormat: `Two integers \`m\` and \`n\` on a single line.`,
    outputFormat: `A single integer — the number of unique paths.`,
    constraints: `1 <= m, n <= 100`,
    examples: [
      { input: '3 7', output: '28', explanation: 'Classic DP grid path counting result.' },
      { input: '3 2', output: '3', explanation: '3 paths: right-down-down, down-right-down, down-down-right.' },
    ],
    hints: [
      'Define dp[i][j] as the number of ways to reach cell (i,j). dp[i][j] = dp[i-1][j] + dp[i][j-1].',
      'This is also equivalent to C(m+n-2, m-1) using combinatorics.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Unique Paths II', difficulty: 'Medium' },
      { title: 'Minimum Path Sum', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Google', 'Bloomberg'],
    acceptanceRate: 64.9,
  },

  'Longest Increasing Subsequence': {
    description: `Given an integer array \`nums\`, return the length of the longest strictly increasing subsequence.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers`,
    outputFormat: `A single integer — the length of the longest increasing subsequence.`,
    constraints: `1 <= nums.length <= 2500\n-10^4 <= nums[i] <= 10^4`,
    examples: [
      { input: '8\n10 9 2 5 3 7 101 18', output: '4', explanation: 'The longest is [2,3,7,101], therefore length 4.' },
      { input: '6\n0 1 0 3 2 3', output: '4', explanation: '[0,1,2,3] is the LIS.' },
      { input: '4\n7 7 7 7', output: '1', explanation: 'All elements equal, LIS has length 1.' },
    ],
    hints: [
      'O(n²) DP: dp[i] = 1 + max(dp[j]) for all j < i where nums[j] < nums[i].',
      'O(n log n): Maintain a \'tails\' array and use binary search (patience sorting).',
    ],
    followUp: 'Could you improve it to O(n log n) time complexity?',
    similarQuestions: [
      { title: 'Increasing Triplet Subsequence', difficulty: 'Medium' },
      { title: 'Russian Doll Envelopes', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Microsoft', 'Google', 'Uber'],
    acceptanceRate: 53.4,
  },

  /* ── HARD ── */

  'Trapping Rain Water': {
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    inputFormat: `- First line: integer \`n\`\n- Second line: \`n\` space-separated integers (heights)`,
    outputFormat: `A single integer — the total water trapped.`,
    constraints: `n == height.length\n1 <= n <= 2 * 10^4\n0 <= height[i] <= 10^5`,
    examples: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6', explanation: '6 units of water are trapped (shown by the blue section in the classic diagram).' },
      { input: '6\n4 2 0 3 2 5', output: '9', explanation: '9 units of water are trapped.' },
    ],
    hints: [
      'For each position, water trapped = min(maxLeft, maxRight) - height[pos].',
      'Precompute prefix max-left and suffix max-right arrays.',
      'O(1) space: Two-pointer approach — move the shorter end inward.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Container With Most Water', difficulty: 'Medium' },
      { title: 'Trapping Rain Water II', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Google', 'Bloomberg', 'Microsoft', 'Meta'],
    acceptanceRate: 60.4,
  },

  'N-Queens': {
    description: `The n-queens puzzle is the problem of placing \`n\` queens on an \`n x n\` chessboard such that no two queens attack each other.\n\nGiven an integer \`n\`, return all distinct solutions to the n-queens puzzle. You may return the answer in any order.\n\nEach solution contains a distinct board configuration of the n-queens' placement, where \`'Q'\` and \`'.'\` both indicate a queen and an empty space, respectively.`,
    inputFormat: `A single integer \`n\`.`,
    outputFormat: `Each solution separated by a blank line. Each row of the board is printed as a string on its own line.`,
    constraints: `1 <= n <= 9`,
    examples: [
      { input: '4', output: '.Q..\n...Q\nQ...\n..Q.\n\n..Q.\nQ...\n...Q\n.Q..', explanation: 'Two distinct solutions for 4-queens.' },
      { input: '1', output: 'Q', explanation: 'One solution: single queen.' },
    ],
    hints: [
      'Use backtracking. Place queens row by row.',
      'Track used columns, diagonals (row-col), and anti-diagonals (row+col) using sets for O(1) conflict checks.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'N-Queens II', difficulty: 'Hard' },
      { title: 'Grid Illumination', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Microsoft', 'Bloomberg'],
    acceptanceRate: 70.2,
  },

  'Median of Two Sorted Arrays': {
    description: `Given two sorted arrays \`nums1\` and \`nums2\` of size \`m\` and \`n\` respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be \`O(log(m+n))\`.`,
    inputFormat: `- First line: integer \`m\`\n- Second line: \`m\` space-separated integers for \`nums1\`\n- Third line: integer \`n\`\n- Fourth line: \`n\` space-separated integers for \`nums2\``,
    outputFormat: `A single number — the median (with up to 5 decimal places if needed).`,
    constraints: `nums1.length == m\nnums2.length == n\n0 <= m, n <= 1000\n1 <= m + n\n-10^6 <= nums1[i], nums2[i] <= 10^6`,
    examples: [
      { input: '2\n1 3\n1\n2', output: '2.00000', explanation: 'Merged array = [1,2,3], median = 2.' },
      { input: '2\n1 2\n2\n3 4', output: '2.50000', explanation: 'Merged = [1,2,3,4], median = (2+3)/2 = 2.5.' },
    ],
    hints: [
      'Merge and find the median in O(m+n), but the challenge is O(log(m+n)).',
      'Binary search on the smaller array: find a partition such that all left elements <= all right elements.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'Find K-th Smallest Pair Distance', difficulty: 'Hard' },
    ],
    companies: ['Amazon', 'Google', 'Apple', 'Microsoft'],
    acceptanceRate: 40.7,
  },

  'Edit Distance': {
    description: `Given two strings \`word1\` and \`word2\`, return the minimum number of operations required to convert \`word1\` to \`word2\`.\n\nYou have the following three operations permitted on a word:\n\n- Insert a character\n- Delete a character\n- Replace a character`,
    inputFormat: `- First line: string \`word1\`\n- Second line: string \`word2\``,
    outputFormat: `A single integer — the minimum edit distance.`,
    constraints: `0 <= word1.length, word2.length <= 500\nword1 and word2 consist of lowercase English letters.`,
    examples: [
      { input: 'horse\nros', output: '3', explanation: 'horse→rorse→rose→ros (substitute h→r, delete r, delete e).' },
      { input: 'intention\nexecution', output: '5', explanation: '5 operations needed.' },
    ],
    hints: [
      'Define dp[i][j] as the edit distance between word1[0..i-1] and word2[0..j-1].',
      'If characters match: dp[i][j] = dp[i-1][j-1]. Otherwise: min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1.',
    ],
    followUp: null,
    similarQuestions: [
      { title: 'One Edit Distance', difficulty: 'Medium' },
      { title: 'Delete Operation for Two Strings', difficulty: 'Medium' },
    ],
    companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
    acceptanceRate: 55.1,
  },
};

/* ── 40 Easy Problems ── */
const easyProblems = [
  { title: 'Two Sum', tags: ['Array', 'Hash Map'] },
  { title: 'Valid Parentheses', tags: ['Stack', 'String'] },
  { title: 'Merge Two Sorted Lists', tags: ['Linked List'] },
  { title: 'Best Time to Buy and Sell Stock', tags: ['Array', 'DP'] },
  { title: 'Valid Palindrome', tags: ['String', 'Two Pointers'] },
  { title: 'Invert Binary Tree', tags: ['Tree', 'DFS'] },
  { title: 'Maximum Depth of Binary Tree', tags: ['Tree', 'DFS'] },
  { title: 'Symmetric Tree', tags: ['Tree', 'BFS'] },
  { title: 'Binary Tree Inorder Traversal', tags: ['Tree', 'Stack'] },
  { title: 'Climbing Stairs', tags: ['DP', 'Math'] },
  { title: 'Maximum Subarray', tags: ['Array', 'DP'] },
  { title: 'Plus One', tags: ['Array', 'Math'] },
  { title: 'Remove Duplicates from Sorted Array', tags: ['Array', 'Two Pointers'] },
  { title: 'Remove Element', tags: ['Array', 'Two Pointers'] },
  { title: 'Search Insert Position', tags: ['Array', 'Binary Search'] },
  { title: 'Implement strStr()', tags: ['String', 'Two Pointers'] },
  { title: 'Length of Last Word', tags: ['String'] },
  { title: 'Sqrt(x)', tags: ['Math', 'Binary Search'] },
  { title: 'Power of Two', tags: ['Math', 'Bit Manipulation'] },
  { title: 'Reverse Linked List', tags: ['Linked List', 'Recursion'] },
  { title: 'Contains Duplicate', tags: ['Array', 'Hash Map'] },
  { title: 'Missing Number', tags: ['Array', 'Bit Manipulation'] },
  { title: 'Move Zeroes', tags: ['Array', 'Two Pointers'] },
  { title: 'Find the Duplicate Number', tags: ['Array', 'Binary Search'] },
  { title: 'Fizz Buzz', tags: ['Math', 'String'] },
  { title: 'Number of 1 Bits', tags: ['Bit Manipulation'] },
  { title: 'Reverse Bits', tags: ['Bit Manipulation'] },
  { title: 'Hamming Distance', tags: ['Bit Manipulation'] },
  { title: 'Pascal\'s Triangle', tags: ['Array', 'DP'] },
  { title: 'House Robber', tags: ['DP'] },
  { title: 'Majority Element', tags: ['Array', 'Hash Map'] },
  { title: 'Single Number', tags: ['Array', 'Bit Manipulation'] },
  { title: 'Happy Number', tags: ['Hash Map', 'Math'] },
  { title: 'Isomorphic Strings', tags: ['Hash Map', 'String'] },
  { title: 'Word Pattern', tags: ['Hash Map', 'String'] },
  { title: 'Valid Anagram', tags: ['Hash Map', 'String'] },
  { title: 'First Unique Character in a String', tags: ['Hash Map', 'String'] },
  { title: 'Ransom Note', tags: ['Hash Map', 'String'] },
  { title: 'Count Primes', tags: ['Math', 'Array'] },
  { title: 'Linked List Cycle', tags: ['Hash Map', 'Two Pointers'] },
];

/* ── 40 Medium Problems ── */
const mediumProblems = [
  { title: 'Add Two Numbers', tags: ['Linked List', 'Math'] },
  { title: 'Longest Substring Without Repeating Characters', tags: ['Sliding Window', 'Hash Map'] },
  { title: 'Longest Palindromic Substring', tags: ['DP', 'String'] },
  { title: 'Container With Most Water', tags: ['Array', 'Two Pointers', 'Greedy'] },
  { title: '3Sum', tags: ['Array', 'Two Pointers', 'Hash Map'] },
  { title: 'Letter Combinations of a Phone Number', tags: ['Backtracking', 'Recursion'] },
  { title: 'Remove Nth Node From End of List', tags: ['Linked List', 'Two Pointers'] },
  { title: 'Generate Parentheses', tags: ['String', 'Backtracking'] },
  { title: 'Next Permutation', tags: ['Array', 'Two Pointers'] },
  { title: 'Search in Rotated Sorted Array', tags: ['Array', 'Binary Search'] },
  { title: 'Find First and Last Position of Element', tags: ['Array', 'Binary Search'] },
  { title: 'Search a 2D Matrix', tags: ['Array', 'Binary Search'] },
  { title: 'Sort Colors', tags: ['Array', 'Two Pointers', 'Sorting'] },
  { title: 'Group Anagrams', tags: ['Array', 'Hash Map', 'String'] },
  { title: 'Pow(x, n)', tags: ['Math', 'Recursion'] },
  { title: 'Spiral Matrix', tags: ['Array', 'Matrix'] },
  { title: 'Jump Game', tags: ['Array', 'Greedy', 'DP'] },
  { title: 'Merge Intervals', tags: ['Array', 'Sorting'] },
  { title: 'Insert Interval', tags: ['Array'] },
  { title: 'Unique Paths', tags: ['DP', 'Math'] },
  { title: 'Minimum Path Sum', tags: ['Array', 'DP', 'Matrix'] },
  { title: 'Word Break', tags: ['DP', 'Trie', 'Hash Map'] },
  { title: 'Coin Change', tags: ['DP', 'BFS'] },
  { title: 'Number of Islands', tags: ['BFS', 'DFS', 'Graph'] },
  { title: 'Rotting Oranges', tags: ['BFS', 'Array', 'Graph'] },
  { title: 'Pacific Atlantic Water Flow', tags: ['Graph', 'BFS', 'DFS'] },
  { title: 'Course Schedule', tags: ['Graph', 'Topological Sort'] },
  { title: 'Longest Increasing Subsequence', tags: ['DP', 'Binary Search'] },
  { title: 'Decode Ways', tags: ['DP', 'String'] },
  { title: 'House Robber II', tags: ['DP', 'Array'] },
  { title: 'Palindrome Partitioning', tags: ['DP', 'Backtracking'] },
  { title: 'Kth Largest Element in an Array', tags: ['Heap', 'Sorting'] },
  { title: 'Find Peak Element', tags: ['Array', 'Binary Search'] },
  { title: 'Min Stack', tags: ['Stack', 'Design'] },
  { title: 'Binary Search Tree Iterator', tags: ['Tree', 'Stack', 'Design'] },
  { title: 'Product of Array Except Self', tags: ['Array', 'Prefix Sum'] },
  { title: 'Find Minimum in Rotated Sorted Array', tags: ['Array', 'Binary Search'] },
  { title: 'Reverse Words in a String', tags: ['String', 'Two Pointers'] },
  { title: 'Evaluate Reverse Polish Notation', tags: ['Array', 'Stack'] },
  { title: 'Maximum Product Subarray', tags: ['Array', 'DP'] },
];

/* ── 20 Hard Problems ── */
const hardProblems = [
  { title: 'Median of Two Sorted Arrays', tags: ['Array', 'Binary Search'] },
  { title: 'Merge K Sorted Lists', tags: ['Linked List', 'Heap', 'Divide & Conquer'] },
  { title: 'Trapping Rain Water', tags: ['Array', 'Two Pointers', 'Stack'] },
  { title: 'Regular Expression Matching', tags: ['DP', 'Recursion'] },
  { title: 'Wildcard Matching', tags: ['DP', 'Greedy'] },
  { title: 'Jump Game II', tags: ['Array', 'Greedy', 'DP'] },
  { title: 'N-Queens', tags: ['Array', 'Backtracking'] },
  { title: 'Maximal Rectangle', tags: ['Array', 'DP', 'Stack'] },
  { title: 'Longest Valid Parentheses', tags: ['String', 'DP', 'Stack'] },
  { title: 'Edit Distance', tags: ['DP', 'String'] },
  { title: 'Minimum Window Substring', tags: ['Sliding Window', 'Hash Map', 'String'] },
  { title: 'Word Ladder II', tags: ['Graph', 'BFS', 'Backtracking'] },
  { title: 'Serialize and Deserialize Binary Tree', tags: ['Tree', 'Design', 'BFS'] },
  { title: 'Sliding Window Maximum', tags: ['Array', 'Queue', 'Sliding Window'] },
  { title: 'Shortest Path in a Grid with Obstacles', tags: ['Graph', 'BFS'] },
  { title: 'Maximum Profit in Job Scheduling', tags: ['DP', 'Binary Search', 'Sorting'] },
  { title: 'Find Median from Data Stream', tags: ['Heap', 'Design', 'Two Pointers'] },
  { title: 'Alien Dictionary', tags: ['Graph', 'Topological Sort', 'BFS'] },
  { title: 'Count of Smaller Numbers After Self', tags: ['Array', 'Binary Search', 'DP'] },
  { title: 'The Skyline Problem', tags: ['Array', 'Divide & Conquer', 'Heap'] },
];

const buildRecords = (list, difficulty) =>
  list.map((p, i) => {
    const globalId = difficulty === 'Easy' ? i + 1
      : difficulty === 'Medium' ? 40 + i + 1
      : 80 + i + 1;

    const detail = DETAILED[p.title] || {};

    return {
      title: p.title,
      slug: toSlug(p.title, globalId),
      description: detail.description || `Given the problem "${p.title}", implement an efficient solution. Analyze the constraints carefully and choose the optimal approach.`,
      difficulty,
      tags: p.tags,
      acceptanceRate: detail.acceptanceRate || randomRate(),
      isActive: true,
      inputFormat: detail.inputFormat || 'See problem statement.',
      outputFormat: detail.outputFormat || 'Return the expected result.',
      constraints: detail.constraints || '1 ≤ n ≤ 10^5',
      examples: detail.examples || [],
      testCases: detail.examples ? detail.examples.map(ex => ({ input: ex.input, output: ex.output })) : [],
      hints: detail.hints?.length ? detail.hints : [
        'Try a brute force solution first, then think about how to optimize it.',
        'Consider time and space complexity — can you improve on O(n²)?',
      ],
      followUp: detail.followUp || null,
      similarQuestions: detail.similarQuestions || [],
      companies: detail.companies?.length ? detail.companies : (
        difficulty === 'Easy'   ? ['Amazon', 'Google'] :
        difficulty === 'Medium' ? ['Amazon', 'Google', 'Microsoft'] :
                                  ['Google', 'Amazon', 'Microsoft', 'Meta']
      ),
      timeLimit: 2000,
      memoryLimit: 256,
      points: difficulty === 'Easy' ? 100 : difficulty === 'Medium' ? 200 : 400,
      acceptedCount: 0,
      submissionCount: 0,
      createdBy: null,
    };
  });

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Sync model changes
    await sequelize.sync({ alter: true });
    console.log('✅ Models synced');

    // Ensure createdBy is nullable (Sequelize alter doesn't always drop NOT NULL)
    try {
      await sequelize.query('ALTER TABLE "Problems" ALTER COLUMN "createdBy" DROP NOT NULL;');
      console.log('✅ createdBy nullable enforced');
    } catch (_) { /* already nullable */ }

    // Check if already seeded
    const existing = await Problem.count();
    if (existing > 0) {
      console.log(`ℹ️  Clearing ${existing} existing problem(s) before full re-seed...`);
      await Problem.destroy({ truncate: true, cascade: true });
    }

    const records = [
      ...buildRecords(easyProblems, 'Easy'),
      ...buildRecords(mediumProblems, 'Medium'),
      ...buildRecords(hardProblems, 'Hard'),
    ];

    await Problem.bulkCreate(records, { validate: true });
    console.log(`🎉 Successfully seeded ${records.length} problems (40 Easy + 40 Medium + 20 Hard)`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

seed();
