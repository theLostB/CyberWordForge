import { z } from "zod";

type UserInfo = {
  firstName: string;
  lastName: string;
  username: string;
  nicknames: string[];
  birthDate: string;
  favoritePersons: string[];
  favoriteMovies: string[];
  favoriteColors: string[];
  useLeetSpeak: boolean;
  useSpecialChars: boolean;
  useReverse: boolean;
};

// Enhanced leetspeak map
const leetSpeakMap: Record<string, string[]> = {
  'a': ['4', '@', '/-\\', '∆'],
  'b': ['8', '6', '|3', 'ß'],
  'c': ['(', '{', '[', '©'],
  'e': ['3', '€', '£', '∑'],
  'g': ['9', '6', '&', 'С'],
  'h': ['#', '|-|', '}{', 'н'],
  'i': ['1', '!', '|', 'ï'],
  'l': ['1', '|', '£', 'Ł'],
  'o': ['0', '()', '[]', 'Ø'],
  's': ['5', '$', '§', '∫'],
  't': ['7', '+', '†', 'τ'],
  'x': ['×', '><', 'Ж', '✗'],
  'z': ['2', 'ʒ', '≥', 'ž']
};

// Common patterns and substitutions
const separators = ['', '.', '_', '-', '@', '#', '$', '!', '*', '&', '^', '~', '+'];
const commonPatterns = ['123', '1234', '12345', '321', '666', '777', '007', '999', '111', '000'];
const yearRange = Array.from({ length: 25 }, (_, i) => (2025 - i).toString());
const specialEndings = ['!', '@', '#', '$', '%', '^', '&', '*', '?', '!!', '@@', '##', '$$'];

// Markov chain for common password patterns
const commonPatternTransitions: Record<string, string[]> = {
  'a': ['b', 'n', 'r', 's', 't'],
  'e': ['r', 'n', 's', 'a'],
  'i': ['n', 'l', 't', 'o'],
  'o': ['n', 'r', 'l', 'v'],
  'n': ['g', 't', 'd', 'e'],
  's': ['t', 'h', 'e', 'o'],
  't': ['h', 'e', 'o', 'r'],
  'h': ['e', 'a', 'i', 'o'],
  'r': ['e', 'a', 'o', 'i'],
  'l': ['e', 'i', 'o', 'y']
};

// Word mangling patterns
const wordManglingRules = [
  (word: string) => word.charAt(0).toUpperCase() + word.slice(1),
  (word: string) => word.toUpperCase(),
  (word: string) => word.split('').map((c, i) => i % 2 === 0 ? c.toUpperCase() : c).join(''),
  (word: string) => word.split('').map((c, i) => i % 2 === 1 ? c.toUpperCase() : c).join(''),
];

// Common password structures
const commonPasswordStructures = [
  (word: string) => word + '123',
  (word: string) => word.charAt(0).toUpperCase() + word.slice(1) + '!',
  (word: string) => word + '@2025',
  (word: string) => word.toUpperCase() + '!@#',
  (word: string) => word + word.split('').reverse().join(''),
];

export function* generateWordlistChunks(info: UserInfo): Generator<string[]> {
  const baseWords = new Set<string>();
  const MAX_CHUNK_SIZE = 1000;
  let currentChunk: string[] = [];

  // Helper function to add a word and return a chunk if size limit reached
  function addWord(word: string): string[] | null {
    if (!word || word.length < 3 || word.length > 30) return null;
    const normalized = word.toLowerCase().trim();
    if (baseWords.has(normalized)) return null;

    baseWords.add(normalized);
    currentChunk.push(normalized);

    if (currentChunk.length >= MAX_CHUNK_SIZE) {
      const chunk = [...currentChunk];
      currentChunk = [];
      return chunk;
    }
    return null;
  }

  // Generate Markov chain variations
  function* generateMarkovVariations(word: string): Generator<string[]> {
    const chars = word.toLowerCase().split('');
    for (let i = 0; i < chars.length - 1; i++) {
      const transitions = commonPatternTransitions[chars[i]];
      if (transitions) {
        for (const nextChar of transitions) {
          const newWord = chars.map((c, idx) => idx === i + 1 ? nextChar : c).join('');
          const chunk = addWord(newWord);
          if (chunk) yield chunk;
        }
      }
    }
  }

  // Advanced word mangling
  function* generateMangledVariations(word: string): Generator<string[]> {
    for (const rule of wordManglingRules) {
      const mangled = rule(word);
      const chunk = addWord(mangled);
      if (chunk) yield chunk;

      // Add special endings to mangled versions
      if (info.useSpecialChars) {
        for (const ending of specialEndings) {
          const withEnding = mangled + ending;
          const chunk = addWord(withEnding);
          if (chunk) yield chunk;
        }
      }
    }
  }

  // Generate leetspeak variations with advanced patterns
  function* generateLeetVariations(word: string): Generator<string[]> {
    if (!info.useLeetSpeak) return;

    const chars = word.toLowerCase().split('');
    for (let i = 0; i < chars.length; i++) {
      const leetChars = leetSpeakMap[chars[i]];
      if (leetChars) {
        for (const leetChar of leetChars) {
          // Single character replacement
          const leetWord = chars.map((c, idx) => idx === i ? leetChar : c).join('');
          let chunk = addWord(leetWord);
          if (chunk) yield chunk;

          // Add common patterns to leet versions
          for (const pattern of commonPatterns) {
            chunk = addWord(leetWord + pattern);
            if (chunk) yield chunk;
          }

          // Add year variations to leet versions
          for (const year of yearRange.slice(0, 5)) { // Limit years for leet versions
            chunk = addWord(leetWord + year);
            if (chunk) yield chunk;
          }
        }
      }
    }
  }

  // Process a word with all variations
  function* processWord(word: string): Generator<string[]> {
    if (!word) return;

    // Base word
    let chunk = addWord(word);
    if (chunk) yield chunk;

    // Generate variations
    for (const structure of commonPasswordStructures) {
      chunk = addWord(structure(word));
      if (chunk) yield chunk;
    }

    // Leetspeak variations
    for (const chunk of generateLeetVariations(word)) {
      yield chunk;
    }

    // Markov chain variations
    for (const chunk of generateMarkovVariations(word)) {
      yield chunk;
    }

    // Word mangling variations
    for (const chunk of generateMangledVariations(word)) {
      yield chunk;
    }

    // Reverse word if enabled
    if (info.useReverse) {
      const reversed = word.split('').reverse().join('');
      chunk = addWord(reversed);
      if (chunk) yield chunk;

      // Apply variations to reversed word
      for (const chunk of generateMangledVariations(reversed)) {
        yield chunk;
      }
    }
  }

  // Process base information
  for (const word of [info.firstName, info.lastName, info.username]) {
    for (const chunk of processWord(word)) {
      yield chunk;
    }
  }

  // Generate combined variations
  for (const sep of separators) {
    // Combine first and last name
    for (const chunk of processWord(`${info.firstName}${sep}${info.lastName}`)) {
      yield chunk;
    }
    // Reverse combination
    if (sep) {
      for (const chunk of processWord(`${info.lastName}${sep}${info.firstName}`)) {
        yield chunk;
      }
    }
  }

  if (currentChunk.length > 0) {
    yield [...currentChunk];
    currentChunk = [];
  }

  // Process nicknames
  for (const nickname of info.nicknames) {
    for (const chunk of processWord(nickname)) {
      yield chunk;
    }

    // Combine nicknames with last name
    for (const sep of separators) {
      if (sep) {
        for (const chunk of processWord(`${nickname}${sep}${info.lastName}`)) {
          yield chunk;
        }
      }
    }
  }

  if (currentChunk.length > 0) {
    yield [...currentChunk];
    currentChunk = [];
  }

  // Process birth date
  if (info.birthDate) {
    const date = new Date(info.birthDate);
    const year = date.getFullYear().toString();
    const shortYear = year.slice(2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    const dateParts = [
      month + day,
      day + month,
      year + month + day,
      day + month + year,
      month + day + shortYear
    ];

    for (const datePart of dateParts) {
      for (const chunk of processWord(datePart)) {
        yield chunk;
      }
    }
  }

  // Process favorites with advanced combinations
  const favorites = [
    ...info.favoritePersons,
    ...info.favoriteMovies,
    ...info.favoriteColors
  ].slice(0, 10); // Limit to first 10 favorites

  for (const favorite of favorites) {
    for (const chunk of processWord(favorite)) {
      yield chunk;
    }

    // Combine favorites with name variations
    for (const sep of separators) {
      if (sep) {
        for (const chunk of processWord(`${info.firstName}${sep}${favorite}`)) {
          yield chunk;
        }
        for (const chunk of processWord(`${favorite}${sep}${info.lastName}`)) {
          yield chunk;
        }
      }
    }
  }

  if (currentChunk.length > 0) {
    yield [...currentChunk];
  }
}

export type { UserInfo };