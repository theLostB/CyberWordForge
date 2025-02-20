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

// Enhanced leetspeak map with more substitutions
const leetSpeakMap: Record<string, string[]> = {
  'a': ['4', '@', '∆', '/\\'],
  'b': ['8', '6', '13', '|3'],
  'c': ['(', '{', '[', '<'],
  'e': ['3', '€', '£'],
  'g': ['9', '6', '&'],
  'i': ['1', '!', '|'],
  'l': ['1', '|', '£'],
  'o': ['0', '()', '[]', '{}'],
  's': ['5', '$', '§'],
  't': ['7', '+', '†'],
  'z': ['2', '≥']
};

const separators = ['', '.', '_', '-', '@', '#', '$', '!', '*', '&'];
const commonNumbers = ['123', '1234', '12345', '123456', '321', '666', '777', '007', '999', '111'];
const yearRange = Array.from({ length: 25 }, (_, i) => (2025 - i).toString());
const keyboardPatterns = ['qwerty', 'asdf', '1234', '!@#$', 'zxcv'];

// Common phrases and slang
const commonPhrases = ['TheBest', '4Life', 'King', 'Queen', 'Pro', 'Elite', 'Master', 'Hacker'];

// Foreign translations of common words (love, best, cool)
const foreignWords = ['amor', 'liebe', 'amour', 'mejor', 'beste', 'meilleur', 'cool', 'kool'];

export function generateWordlist(info: UserInfo): string[] {
  const words: Set<string> = new Set();

  // Helper function to clean and normalize words
  const normalizeWord = (word: string): string => {
    return word.toLowerCase().replace(/\s+/g, '');
  };

  // Helper function to generate all possible substrings
  const generateSubstrings = (word: string): string[] => {
    const substrings: string[] = [];
    const normalized = normalizeWord(word);
    for (let i = 0; i < normalized.length; i++) {
      for (let j = i + 3; j <= normalized.length; j++) {
        substrings.push(normalized.slice(i, j));
      }
    }
    return substrings;
  };

  // Helper function for leetspeak variations
  const generateLeetSpeak = (word: string): string[] => {
    const variations: string[] = [word];
    const chars = word.toLowerCase().split('');

    // Generate all possible leetspeak combinations
    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const leetChars = leetSpeakMap[char];
      if (leetChars) {
        const current = [...variations];
        current.forEach(variant => {
          leetChars.forEach(leetChar => {
            variations.push(
              variant.slice(0, i) + leetChar + variant.slice(i + 1)
            );
          });
        });
      }
    }
    return variations;
  };

  // Helper function to generate case variations
  const generateCaseVariations = (word: string): string[] => {
    const variations: string[] = [];
    const chars = word.split('');

    // Original
    variations.push(word);
    // All caps
    variations.push(word.toUpperCase());
    // First letter cap
    variations.push(word.charAt(0).toUpperCase() + word.slice(1));
    // Alternating case
    variations.push(
      chars.map((char, i) => i % 2 === 0 ? char.toUpperCase() : char.toLowerCase()).join('')
    );

    return variations;
  };

  // Function to add a word with all its variations
  const addWordWithVariations = (word: string) => {
    if (!word || word.length < 3) return;
    const normalized = normalizeWord(word);

    // Base variations
    const caseVariations = generateCaseVariations(normalized);
    caseVariations.forEach(variation => words.add(variation));

    // Leetspeak variations
    if (info.useLeetSpeak) {
      caseVariations.forEach(variation => {
        generateLeetSpeak(variation).forEach(leetVariation => {
          words.add(leetVariation);
          // Add numbers to leetspeak variations
          commonNumbers.forEach(num => words.add(leetVariation + num));
          yearRange.forEach(year => words.add(leetVariation + year));
        });
      });
    }

    // Reverse variations
    if (info.useReverse) {
      const reversed = normalized.split('').reverse().join('');
      words.add(reversed);
      generateCaseVariations(reversed).forEach(variation => words.add(variation));
    }

    // Add numbers and years
    commonNumbers.forEach(num => {
      words.add(normalized + num);
      words.add(num + normalized);
    });
    yearRange.forEach(year => words.add(normalized + year));

    // Add common phrases
    commonPhrases.forEach(phrase => {
      words.add(normalized + phrase);
      words.add(phrase + normalized);
    });

    // Word repetitions
    words.add(normalized + normalized);
    separators.forEach(sep => {
      if (sep) words.add(normalized + sep + normalized);
    });

    // Generate substrings
    generateSubstrings(normalized).forEach(substring => {
      if (substring.length >= 3) {
        words.add(substring);
        if (info.useLeetSpeak) {
          generateLeetSpeak(substring).forEach(leetVar => words.add(leetVar));
        }
      }
    });
  };

  // Function to combine two words with variations
  const combineWords = (word1: string, word2: string) => {
    if (!word1 || !word2) return;
    const norm1 = normalizeWord(word1);
    const norm2 = normalizeWord(word2);

    separators.forEach(sep => {
      const combined = `${norm1}${sep}${norm2}`;
      words.add(combined);

      if (info.useLeetSpeak) {
        generateLeetSpeak(combined).forEach(leetVar => words.add(leetVar));
      }

      // Add numbers and years to combinations
      commonNumbers.forEach(num => {
        words.add(combined + num);
        words.add(num + combined);
      });
      yearRange.forEach(year => words.add(combined + year));
    });
  };

  // Process base information
  addWordWithVariations(info.firstName);
  addWordWithVariations(info.lastName);
  addWordWithVariations(info.username);

  // Process username parts
  const usernameParts = info.username.split(/[._\-]/);
  usernameParts.forEach(part => {
    if (part.length >= 3) {
      addWordWithVariations(part);
    }
  });

  // Combine names
  combineWords(info.firstName, info.lastName);
  combineWords(info.lastName, info.firstName);

  // Process nicknames and combine with other words
  info.nicknames.forEach(nickname => {
    addWordWithVariations(nickname);
    combineWords(nickname, info.lastName);
    combineWords(info.firstName, nickname);
  });

  // Process birth date
  if (info.birthDate) {
    const date = new Date(info.birthDate);
    const year = date.getFullYear().toString();
    const shortYear = year.slice(2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    const dateCombos = [
      year,
      shortYear,
      month + day,
      day + month,
      year + month + day,
      day + month + year,
      month + day + year,
      month + day + shortYear,
      day + month + shortYear
    ];

    // Add date combinations to words
    const baseWords = Array.from(words);
    baseWords.forEach(word => {
      dateCombos.forEach(date => {
        words.add(word + date);
        separators.forEach(sep => {
          if (sep) words.add(word + sep + date);
        });
      });
    });
  }

  // Process favorite persons (two-person combos)
  info.favoritePersons.forEach(person1 => {
    addWordWithVariations(person1);
    combineWords(info.firstName, person1);

    info.favoritePersons.forEach(person2 => {
      if (person1 !== person2) {
        combineWords(person1, person2);
      }
    });
  });

  // Process favorites (movies and colors)
  [...info.favoriteMovies, ...info.favoriteColors].forEach(favorite => {
    addWordWithVariations(favorite);
    combineWords(info.firstName, favorite);
    combineWords(favorite, info.lastName);
  });

  // Add keyboard patterns
  keyboardPatterns.forEach(pattern => {
    words.add(pattern);
    commonNumbers.forEach(num => words.add(pattern + num));
  });

  // Add foreign word variations
  foreignWords.forEach(word => {
    addWordWithVariations(word);
    combineWords(info.firstName, word);
    combineWords(word, info.lastName);
  });

  return Array.from(words);
}

// Clean up the exports
export type { UserInfo };