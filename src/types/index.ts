// Типы данных для приложения

export interface Group {
  id: string;
  name: string;
}

export interface Card {
  id: string;
  groupId: string;
  frontLang: string; // например "ru", "en", "cs"
  backLang: string;
  frontText: string; // слово, показываемое пользователю
  backText: string;  // правильный ответ
}

export interface AppData {
  groups: Group[];
  cards: Card[];
}

