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

const specialChars = ['!', '@', '#', '$', '%', '&', '*', '?', '.', '_'];
const commonNumbers = ['123', '1234', '12345', '123456', '321', '666', '777'];

export function generateWordlist(info: UserInfo): string[] {
  const words: Set<string> = new Set();

  // Helper function to add word and its variations
  const addWord = (word: string) => {
    if (!word) return;
    const lowercaseWord = word.toLowerCase();

    // Add base word
    words.add(lowercaseWord);
    words.add(lowercaseWord.charAt(0).toUpperCase() + lowercaseWord.slice(1));

    // Add with common numbers
    commonNumbers.forEach(num => {
      words.add(lowercaseWord + num);
      if (info.useSpecialChars) {
        specialChars.forEach(char => {
          words.add(lowercaseWord + char + num);
        });
      }
    });

    // Add leetspeak variations
    if (info.useLeetSpeak) {
      const leetVersion = convertToLeetSpeak(word);
      words.add(leetVersion);
      commonNumbers.forEach(num => {
        words.add(leetVersion + num);
      });
    }

    // Add reversed variations
    if (info.useReverse) {
      const reversed = reverseString(word);
      words.add(reversed);
      if (info.useLeetSpeak) {
        words.add(convertToLeetSpeak(reversed));
      }
    }

    // Add special character variations
    if (info.useSpecialChars) {
      specialChars.forEach(char => {
        words.add(lowercaseWord + char);
        if (info.useLeetSpeak) {
          words.add(convertToLeetSpeak(word) + char);
        }
      });
    }
  };

  // Generate combinations from name components
  addWord(info.firstName);
  addWord(info.lastName);
  addWord(info.username);
  addWord(`${info.firstName}${info.lastName}`);
  addWord(`${info.firstName}.${info.lastName}`);
  addWord(`${info.firstName}_${info.lastName}`);

  // Process nicknames
  info.nicknames.forEach(nickname => {
    addWord(nickname);
    addWord(`${nickname}${info.lastName}`);
  });

  // Process birth date combinations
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
      month + day + year,
      day + month + year,
      month + day + shortYear,
      day + month + shortYear
    ];

    // Add date combinations to existing words
    const currentWords = Array.from(words);
    currentWords.forEach(word => {
      dateCombos.forEach(date => {
        words.add(word + date);
      });
    });
  }

  // Process favorites with combinations
  const favorites = [
    ...info.favoritePersons,
    ...info.favoriteMovies,
    ...info.favoriteColors
  ];

  favorites.forEach(favorite => {
    addWord(favorite);
    addWord(`${info.firstName}${favorite}`);
    addWord(`${favorite}${info.firstName}`);
  });

  // Generate combinations between favorites
  for (let i = 0; i < favorites.length; i++) {
    for (let j = i + 1; j < favorites.length; j++) {
      addWord(`${favorites[i]}${favorites[j]}`);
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