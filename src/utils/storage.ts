// Утилиты для работы с localStorage
import { AppData, Group, Card } from "../types";

const STORAGE_KEY = "wordlearning-data";

// Загрузить данные из localStorage
export const loadData = (): AppData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Ошибка при загрузке данных:", error);
  }
  return { groups: [], cards: [] };
};

// Сохранить данные в localStorage
export const saveData = (data: AppData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Ошибка при сохранении данных:", error);
  }
};

// Генерация уникального ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Получить все группы
export const getGroups = (): Group[] => {
  return loadData().groups;
};

// Получить все карточки
export const getCards = (): Card[] => {
  return loadData().cards;
};

// Получить карточки для группы
export const getCardsByGroupId = (groupId: string): Card[] => {
  return getCards().filter((card) => card.groupId === groupId);
};

// Добавить группу
export const addGroup = (name: string): Group => {
  const data = loadData();
  const newGroup: Group = {
    id: generateId(),
    name: name.trim(),
  };
  data.groups.push(newGroup);
  saveData(data);
  return newGroup;
};

// Удалить группу
export const deleteGroup = (groupId: string): void => {
  const data = loadData();
  data.groups = data.groups.filter((g) => g.id !== groupId);
  // Также удаляем все карточки этой группы
  data.cards = data.cards.filter((c) => c.groupId !== groupId);
  saveData(data);
};

// Добавить карточку
export const addCard = (card: Omit<Card, "id">): Card => {
  const data = loadData();
  const newCard: Card = {
    ...card,
    id: generateId(),
  };
  data.cards.push(newCard);
  saveData(data);
  return newCard;
};

// Удалить карточку
export const deleteCard = (cardId: string): void => {
  const data = loadData();
  data.cards = data.cards.filter((c) => c.id !== cardId);
  saveData(data);
};

// Добавить карточки массово
export const addCardsBulk = (cards: Omit<Card, "id">[]): Card[] => {
  const data = loadData();
  const newCards: Card[] = cards.map((card) => ({
    ...card,
    id: generateId(),
  }));
  data.cards.push(...newCards);
  saveData(data);
  return newCards;
};

// Обновить карточку
export const updateCard = (
  cardId: string,
  updates: Partial<Omit<Card, "id">>
): void => {
  const data = loadData();
  const cardIndex = data.cards.findIndex((c) => c.id === cardId);
  if (cardIndex !== -1) {
    data.cards[cardIndex] = {
      ...data.cards[cardIndex],
      ...updates,
    };
    saveData(data);
  }
};

// Получить или создать группу Favorites
export const getOrCreateFavoritesGroup = (): Group => {
  const data = loadData();
  let favoritesGroup = data.groups.find((g) => g.name === "Favorites");

  if (!favoritesGroup) {
    // Создаем группу Favorites если её нет
    favoritesGroup = {
      id: generateId(),
      name: "Favorites",
    };
    data.groups.push(favoritesGroup);
    saveData(data);
  }

  return favoritesGroup;
};

// Проверить, находится ли карточка в Favorites
export const isCardInFavorites = (card: Card): boolean => {
  const favoritesGroup = getOrCreateFavoritesGroup();
  const favoritesCards = getCardsByGroupId(favoritesGroup.id);

  // Проверяем по содержанию карточки (frontText, backText, frontLang, backLang)
  return favoritesCards.some(
    (favCard) =>
      favCard.frontText === card.frontText &&
      favCard.backText === card.backText &&
      favCard.frontLang === card.frontLang &&
      favCard.backLang === card.backLang
  );
};

// Добавить карточку в Favorites
export const addCardToFavorites = (card: Card): boolean => {
  const favoritesGroup = getOrCreateFavoritesGroup();

  // Проверяем, не добавлена ли уже эта карточка
  if (isCardInFavorites(card)) {
    return false; // Уже в избранном
  }

  // Создаем новую карточку в группе Favorites с тем же содержанием
  const newCard: Omit<Card, "id"> = {
    groupId: favoritesGroup.id,
    frontLang: card.frontLang,
    backLang: card.backLang,
    frontText: card.frontText,
    backText: card.backText,
  };

  addCard(newCard);
  return true;
};

// Удалить карточку из Favorites
export const removeCardFromFavorites = (card: Card): void => {
  const favoritesGroup = getOrCreateFavoritesGroup();
  const favoritesCards = getCardsByGroupId(favoritesGroup.id);

  // Находим и удаляем все карточки с таким же содержанием
  favoritesCards.forEach((favCard) => {
    if (
      favCard.frontText === card.frontText &&
      favCard.backText === card.backText &&
      favCard.frontLang === card.frontLang &&
      favCard.backLang === card.backLang
    ) {
      deleteCard(favCard.id);
    }
  });
};
