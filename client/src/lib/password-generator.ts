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
};

export function generateWordlist(info: UserInfo): string[] {
  const words: Set<string> = new Set();

  // Basic info combinations
  const addWord = (word: string) => {
    if (!word) return;
    words.add(word.toLowerCase());
    
    if (info.useLeetSpeak) {
      words.add(convertToLeetSpeak(word));
    }
    
    if (info.useReverse) {
      words.add(reverseString(word));
    }
    
    if (info.useSpecialChars) {
      addSpecialCharVariations(word).forEach(w => words.add(w));
    }
  };

  // Add name combinations
  addWord(info.firstName);
  addWord(info.lastName);
  addWord(`${info.firstName}${info.lastName}`);
  addWord(`${info.firstName}.${info.lastName}`);
  
  // Add nicknames
  info.nicknames.forEach(addWord);
  
  // Add birth date combinations
  if (info.birthDate) {
    const date = new Date(info.birthDate);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    addWord(`${year}`);
    addWord(`${month}${day}`);
    addWord(`${day}${month}${year}`);
  }

  // Add favorites
  [...info.favoritePersons, ...info.favoriteMovies, ...info.favoriteColors]
    .forEach(addWord);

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

function addSpecialCharVariations(word: string): string[] {
  const specialChars = ['!', '@', '#', '$', '%', '&'];
  return specialChars.map(char => `${word}${char}`);
}
