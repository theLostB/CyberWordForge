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

// Enhanced leetspeak map based on common substitutions
const leetSpeakMap: Record<string, string[]> = {
  'a': ['4', '@', '/-\\', '∆', 'α', '/\\', '^', 'ä', 'å', 'λ'],
  'b': ['8', '6', '|3', 'ß', '13', '|b', 'ь', '฿', 'в', 'þ'],
  'c': ['(', '{', '[', '©', '<', '¢', '€', '₵', 'ς', 'с'],
  'd': ['|)', 'đ', 'ð', '|]', 'ð', 'ď', 'δ', 'Ð', 'ḋ', 'ð'],
  'e': ['3', '€', '£', '∑', 'ε', '[-', 'ē', 'ė', 'ę', 'è'],
  'f': ['|=', 'ƒ', 'ph', '|#', '/=', 'ḟ', 'ƒ', 'ſ', 'ƒ', 'ḟ'],
  'g': ['9', '6', '&', 'С', 'γ', 'ğ', 'ģ', 'ġ', 'ǥ', 'ḡ'],
  'h': ['#', '|-|', '}{', 'н', 'μ', '[-]', ']-[', 'ħ', 'ĥ', 'ḫ'],
  'i': ['1', '!', '|', 'ï', 'î', 'į', 'ı', 'ɨ', 'ї', 'ί'],
  'j': ['_|', 'ʝ', '_/', ']', 'ʲ', 'ĵ', 'ǰ', 'ɉ', 'ĵ', 'ɉ'],
  'k': ['|<', 'κ', '|{', '|‹', 'ķ', 'ǩ', 'ḱ', 'ḳ', 'ķ', 'ĸ'],
  'l': ['1', '|', '£', 'Ł', '|_', '˩', 'ļ', 'ḷ', 'ƚ', 'ł'],
  'm': ['|v|', 'м', '^^', '|▾|', '|Y|', 'ᶆ', 'ṃ', 'ɱ', 'ḿ', 'ṁ'],
  'n': ['|\|', 'η', 'ñ', '/\/', '|\\|', 'ń', 'ņ', 'ṅ', 'ṇ', 'ṉ'],
  'o': ['0', '()', '[]', 'Ø', 'θ', '¤', 'ō', 'ö', 'ø', 'ơ'],
  'p': ['|°', 'þ', '|>', '|*', '|o', 'ρ', 'ṗ', 'ƥ', 'ṕ', 'ῤ'],
  'q': ['9', '¶', '(,)', '0_', 'φ', 'ʠ', 'қ', 'ɋ', 'ԛ', 'ợ'],
  'r': ['®', 'я', '|2', '|^', '|?', 'ŕ', 'ŗ', 'ṙ', 'ṛ', 'ȑ'],
  's': ['5', '$', '§', '∫', 'š', 'ş', 'ś', 'ṣ', 'ṡ', 'ș'],
  't': ['7', '+', '†', 'τ', '†', '┼', 'ţ', 'ť', 'ṭ', 'ț'],
  'u': ['|_|', 'µ', 'υ', 'µ', 'ų', 'ū', 'ů', 'ű', 'ṳ', 'ừ'],
  'v': ['\\/', '√', 'V', '\\\\//\\\\', 'ν', 'ṿ', 'ᶌ', 'ṽ', 'ⱱ', 'ῠ'],
  'w': ['\\/\\/', 'ω', 'ш', '₩', 'ẃ', 'ẅ', 'ẇ', 'ẉ', 'ŵ', 'ẘ'],
  'x': ['×', '><', 'Ж', '✗', '𝒙', 'ẋ', 'ẍ', 'ᶍ', 'ẋ', 'ẍ'],
  'y': ['¥', 'γ', '`/', '¥', 'ч', 'ỳ', 'ỵ', 'ỹ', 'ȳ', 'ẏ'],
  'z': ['2', 'ʒ', '≥', 'ž', '乙', 'ź', 'ż', 'ẓ', 'ẕ', 'ƶ']
};

// Keyboard patterns for common password structures
const keyboardPatterns = [
  'qwerty', 'asdfgh', '123456', '654321', 'zxcvbn',
  '1qaz', '2wsx', '3edc', '4rfv', '5tgb', '6yhn',
  '7ujm', '8ik,', '9ol.', '0p;/',
];

// Advanced separators (NO spaces)
const separators = [
  '', '.', '_', '-', '@', '#', '$', '!', '*', '&', '^', '~', '+',
  ':', ';', '=', '<', '>', '|', '\\', '/', '.'
];

// Common password patterns from research
const commonPatterns = [
  '123', '1234', '12345', '321', '666', '777', '007', '999', '111', '000',
  '69', '13', '88', '99', '00', '01', '02', '03', '04', '05',
  'abc', 'xyz', 'qwe', 'asd', 'zxc',
];

// Advanced year patterns
const currentYear = new Date().getFullYear();
const yearPatterns = [
  ...Array.from({ length: 50 }, (_, i) => (currentYear - i).toString()),
  ...Array.from({ length: 50 }, (_, i) => (currentYear - i).toString().slice(2)),
  ...Array.from({ length: 10 }, (_, i) => `20${i.toString().padStart(2, '0')}`),
  ...Array.from({ length: 10 }, (_, i) => `19${(90 + i).toString()}`),
];

// Special endings based on password complexity requirements
const specialEndings = [
  '!', '@', '#', '$', '%', '^', '&', '*', '?',
  '!!', '@@', '##', '$$', '!@#', '@#$', '#$%',
  '123!', '456@', '789#', '000$',
  '!2023', '@2024', '#2025',
];

// Password policy patterns
const policyPatterns = [
  (w: string) => w + '!1',
  (w: string) => w.charAt(0).toUpperCase() + w.slice(1) + '123',
  (w: string) => w + '@' + new Date().getFullYear(),
  (w: string) => w.toUpperCase() + '!@#',
  (w: string) => w + w.split('').reverse().join(''),
  (w: string) => w.charAt(0).toUpperCase() + w.slice(1) + '@123',
  (w: string) => w + '123!@#',
];

// Advanced name mutations
const nameMutations = [
  (name: string) => name.toLowerCase(),
  (name: string) => name.toUpperCase(),
  (name: string) => name.charAt(0).toUpperCase() + name.slice(1).toLowerCase(),
  (name: string) => name.split('').map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join(''),
  (name: string) => name.split('').map((c, i) => i % 2 ? c.toLowerCase() : c.toUpperCase()).join(''),
  (name: string) => name.split('').join('.'),
  (name: string) => name.split('').join('_'),
];

// Date format variations (without spaces)
function* generateDateVariations(date: string): Generator<string> {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear().toString();
  const shortYear = year.slice(2);

  const variations = [
    `${day}${month}${year}`,
    `${day}${month}${shortYear}`,
    `${month}${day}${year}`,
    `${month}${day}${shortYear}`,
    `${day}-${month}-${year}`,
    `${month}-${day}-${year}`,
    `${day}${month}`,
    `${month}${day}`,
    `${day}${shortYear}`,
    `${month}${shortYear}`,
  ];

  yield* variations;
}

// Helper function to sanitize input (remove spaces)
function sanitizeInput(word: string): string {
  return word.replace(/\s+/g, '');
}

export function* generateWordlistChunks(info: UserInfo): Generator<string[]> {
  const baseWords = new Set<string>();
  const MAX_CHUNK_SIZE = 1000;
  let currentChunk: string[] = [];

  // Helper function to add a word and return a chunk if size limit reached
  function addWord(word: string): string[] | null {
    if (!word || word.length < 3 || word.length > 30) return null;
    const normalized = sanitizeInput(word.toLowerCase().trim());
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

  // Generate keyboard pattern variations
  function* generateKeyboardVariations(word: string): Generator<string[]> {
    for (const pattern of keyboardPatterns) {
      const combined = word + pattern;
      const chunk = addWord(combined);
      if (chunk) yield chunk;

      if (info.useSpecialChars) {
        for (const ending of specialEndings) {
          const withEnding = combined + ending;
          const chunk = addWord(withEnding);
          if (chunk) yield chunk;
        }
      }
    }
  }

  // Generate leetspeak variations
  function* generateLeetVariations(word: string): Generator<string[]> {
    if (!info.useLeetSpeak) return;

    const chars = word.toLowerCase().split('');
    for (let i = 0; i < chars.length; i++) {
      const leetChars = leetSpeakMap[chars[i]];
      if (leetChars) {
        for (const leetChar of leetChars) {
          const leetWord = chars.map((c, idx) => idx === i ? leetChar : c).join('');
          let chunk = addWord(leetWord);
          if (chunk) yield chunk;

          // Add common patterns to leet versions
          for (const pattern of commonPatterns) {
            chunk = addWord(leetWord + pattern);
            if (chunk) yield chunk;
          }

          // Add year variations to leet versions
          for (const year of yearPatterns.slice(0, 10)) {
            chunk = addWord(leetWord + year);
            if (chunk) yield chunk;
          }
        }
      }
    }
  }

  // Process a word with all variations
  function* processWord(word: string): Generator<string[]> {
    word = sanitizeInput(word);
    if (!word) return;

    // Base mutations
    for (const mutation of nameMutations) {
      const mutated = mutation(word);
      let chunk = addWord(mutated);
      if (chunk) yield chunk;

      // Policy patterns
      for (const pattern of policyPatterns) {
        chunk = addWord(pattern(mutated));
        if (chunk) yield chunk;
      }
    }

    // Keyboard patterns
    for (const chunk of generateKeyboardVariations(word)) {
      yield chunk;
    }

    // Leetspeak variations
    for (const chunk of generateLeetVariations(word)) {
      yield chunk;
    }

    // Date combinations if birthdate provided
    if (info.birthDate) {
      for (const dateVar of generateDateVariations(info.birthDate)) {
        const combined = word + dateVar;
        const chunk = addWord(combined);
        if (chunk) yield chunk;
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
    for (const chunk of processWord(`${info.firstName}${sep}${info.lastName}`)) {
      yield chunk;
    }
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

    for (const sep of separators) {
      if (sep) {
        for (const chunk of processWord(`${nickname}${sep}${info.lastName}`)) {
          yield chunk;
        }
      }
    }
  }

  // Process favorites with advanced combinations
  const favorites = [
    ...info.favoritePersons,
    ...info.favoriteMovies,
    ...info.favoriteColors
  ].slice(0, 10);

  for (const favorite of favorites) {
    for (const chunk of processWord(favorite)) {
      yield chunk;
    }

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