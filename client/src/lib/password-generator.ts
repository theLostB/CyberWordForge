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
  'a': ['4', '@'],
  'b': ['8', '6'],
  'e': ['3'],
  'g': ['9'],
  'i': ['1', '!'],
  'l': ['1'],
  'o': ['0'],
  's': ['5', '$'],
  't': ['7'],
  'z': ['2']
};

const separators = ['', '.', '_', '-', '@', '#', '$'];
const commonNumbers = ['123', '1234', '12345', '321', '666'];
const yearRange = Array.from({ length: 10 }, (_, i) => (2025 - i).toString());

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

  // Process a basic word with its variations
  function* processWord(word: string): Generator<string[]> {
    if (!word) return;
    let chunk = addWord(word);
    if (chunk) yield chunk;

    // Leetspeak variations
    if (info.useLeetSpeak) {
      const chars = word.toLowerCase().split('');
      for (let i = 0; i < chars.length; i++) {
        const leetChars = leetSpeakMap[chars[i]];
        if (leetChars) {
          for (const leetChar of leetChars) {
            const leetWord = chars.map((c, idx) => idx === i ? leetChar : c).join('');
            chunk = addWord(leetWord);
            if (chunk) yield chunk;
          }
        }
      }
    }

    // Reverse word
    if (info.useReverse) {
      const reversed = word.split('').reverse().join('');
      chunk = addWord(reversed);
      if (chunk) yield chunk;
    }

    // Add numbers and years
    for (const num of commonNumbers) {
      chunk = addWord(word + num);
      if (chunk) yield chunk;
    }

    for (const year of yearRange) {
      chunk = addWord(word + year);
      if (chunk) yield chunk;
    }
  }

  // Process name combinations
  for (const word of [info.firstName, info.lastName, info.username]) {
    for (const chunk of processWord(word)) {
      yield chunk;
    }
  }

  // Process combined names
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

  // Process favorites
  const favorites = [
    ...info.favoritePersons,
    ...info.favoriteMovies,
    ...info.favoriteColors
  ].slice(0, 10); // Limit to first 10 favorites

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

// Clean up the exports
export type { UserInfo };