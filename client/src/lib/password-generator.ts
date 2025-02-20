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

const leetSpeakMap: Record<string, string> = {
  'a': '4',
  'e': '3',
  'i': '1',
  'o': '0',
  's': '5',
  't': '7',
  'l': '1',
  'b': '8',
  'g': '9',
  'z': '2'
};

const joiners = ['', '.', '_', '-', '@', '#', '$'];
const commonNumbers = ['123', '1234', '12345', '123456', '321', '666', '777'];
const yearNumbers = ['2024', '2023', '2022', '2021', '2020'];

export function generateWordlist(info: UserInfo): string[] {
  const words: Set<string> = new Set();

  // Helper function to clean and normalize words
  const normalizeWord = (word: string): string => {
    return word.toLowerCase().replace(/\s+/g, '');
  };

  // Helper function to extract username parts
  const extractUsernameParts = (username: string): string[] => {
    const parts = username
      .split(/[._-]/)
      .filter(part => part.length > 2)
      .map(part => normalizeWord(part));
    return [...new Set(parts)];
  };

  // Helper function to add word variations
  const addWordVariations = (word: string) => {
    if (!word || word.length < 3) return;
    const normalized = normalizeWord(word);

    // Base variations
    words.add(normalized);
    words.add(normalized.charAt(0).toUpperCase() + normalized.slice(1));

    // Leetspeak variations
    if (info.useLeetSpeak) {
      const leetVersion = convertToLeetSpeak(normalized);
      words.add(leetVersion);

      // Add number suffix to leet version
      commonNumbers.forEach(num => words.add(leetVersion + num));
      yearNumbers.forEach(year => words.add(leetVersion + year));
    }

    // Reverse variations
    if (info.useReverse) {
      const reversed = reverseString(normalized);
      words.add(reversed);
      if (info.useLeetSpeak) {
        words.add(convertToLeetSpeak(reversed));
      }
    }

    // Add numbers
    commonNumbers.forEach(num => words.add(normalized + num));
    yearNumbers.forEach(year => words.add(normalized + year));
  };

  // Helper function to combine words
  const combineWords = (word1: string, word2: string) => {
    if (!word1 || !word2) return;
    const norm1 = normalizeWord(word1);
    const norm2 = normalizeWord(word2);

    joiners.forEach(joiner => {
      const combined = `${norm1}${joiner}${norm2}`;
      words.add(combined);
      if (info.useLeetSpeak) {
        words.add(convertToLeetSpeak(combined));
      }

      commonNumbers.forEach(num => words.add(combined + num));
      yearNumbers.forEach(year => words.add(combined + year));
    });
  };

  // Process username
  const usernameParts = extractUsernameParts(info.username);
  usernameParts.forEach(part => {
    addWordVariations(part);
    // Combine with numbers
    commonNumbers.forEach(num => {
      words.add(part + num);
      if (info.useLeetSpeak) {
        words.add(convertToLeetSpeak(part) + num);
      }
    });
  });

  // Process names
  addWordVariations(info.firstName);
  addWordVariations(info.lastName);

  // Combine first and last names
  combineWords(info.firstName, info.lastName);

  // Process nicknames
  info.nicknames.forEach(nickname => {
    addWordVariations(nickname);
    combineWords(nickname, info.lastName);
  });

  // Process birth date
  if (info.birthDate) {
    const date = new Date(info.birthDate);
    const year = date.getFullYear().toString();
    const shortYear = year.slice(2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    const dateParts = [
      year,
      shortYear,
      month + day,
      day + month,
      month + day + year,
      day + month + year,
      month + day + shortYear,
      day + month + shortYear
    ];

    // Add date combinations to existing words
    const baseWords = Array.from(words);
    baseWords.forEach(word => {
      dateParts.forEach(date => {
        words.add(word + date);
        joiners.forEach(joiner => {
          if (joiner) words.add(word + joiner + date);
        });
      });
    });
  }

  // Process favorites
  const favorites = [
    ...info.favoritePersons,
    ...info.favoriteMovies,
    ...info.favoriteColors
  ].map(normalizeWord);

  favorites.forEach(favorite => {
    addWordVariations(favorite);
    // Combine with first name
    combineWords(info.firstName, favorite);
    // Combine with username parts
    usernameParts.forEach(part => combineWords(part, favorite));
  });

  // Generate combinations between favorites
  for (let i = 0; i < favorites.length; i++) {
    for (let j = i + 1; j < favorites.length; j++) {
      combineWords(favorites[i], favorites[j]);
    }
  }

  return Array.from(words);
}

function convertToLeetSpeak(word: string): string {
  return word.toLowerCase().split('').map(char => 
    leetSpeakMap[char] || char
  ).join('');
}

function reverseString(word: string): string {
  return word.split('').reverse().join('');
}