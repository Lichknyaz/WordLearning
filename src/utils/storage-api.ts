// Утилиты для работы с API (замена localStorage)
import { api } from './api';
import { Group, Card } from '../types';

// Получить все группы
export const getGroups = async (): Promise<Group[]> => {
  try {
    return await api.getGroups();
  } catch (error) {
    console.error('Ошибка при загрузке групп:', error);
    return [];
  }
};

// Получить карточки для группы
export const getCardsByGroupId = async (groupId: string): Promise<Card[]> => {
  try {
    return await api.getCards(groupId);
  } catch (error) {
    console.error('Ошибка при загрузке карточек:', error);
    return [];
  }
};

// Добавить группу
export const addGroup = async (name: string): Promise<Group> => {
  try {
    return await api.createGroup(name);
  } catch (error: any) {
    console.error('Ошибка при создании группы:', error);
    throw error;
  }
};

// Удалить группу
export const deleteGroup = async (groupId: string): Promise<void> => {
  try {
    await api.deleteGroup(groupId);
  } catch (error) {
    console.error('Ошибка при удалении группы:', error);
    throw error;
  }
};

// Добавить карточку
export const addCard = async (card: Omit<Card, 'id'>): Promise<Card> => {
  try {
    return await api.createCard(card);
  } catch (error) {
    console.error('Ошибка при создании карточки:', error);
    throw error;
  }
};

// Удалить карточку
export const deleteCard = async (cardId: string): Promise<void> => {
  try {
    await api.deleteCard(cardId);
  } catch (error) {
    console.error('Ошибка при удалении карточки:', error);
    throw error;
  }
};

// Добавить карточки массово
export const addCardsBulk = async (
  groupId: string,
  frontLang: string,
  backLang: string,
  lines: string[]
): Promise<Card[]> => {
  try {
    return await api.bulkCreateCards({
      groupId,
      frontLang,
      backLang,
      cards: lines,
    });
  } catch (error) {
    console.error('Ошибка при массовом создании карточек:', error);
    throw error;
  }
};

// Обновить карточку
export const updateCard = async (
  cardId: string,
  updates: Partial<Omit<Card, 'id'>>
): Promise<void> => {
  try {
    await api.updateCard(cardId, updates);
  } catch (error) {
    console.error('Ошибка при обновлении карточки:', error);
    throw error;
  }
};

// Получить или создать группу Favorites
export const getOrCreateFavoritesGroup = async (): Promise<Group> => {
  try {
    const groups = await getGroups();
    let favoritesGroup = groups.find((g) => g.name === 'Favorites');

    if (!favoritesGroup) {
      favoritesGroup = await addGroup('Favorites');
    }

    return favoritesGroup;
  } catch (error) {
    console.error('Ошибка при получении/создании группы Favorites:', error);
    throw error;
  }
};

// Проверить, находится ли карточка в Favorites
export const isCardInFavorites = async (card: Card): Promise<boolean> => {
  try {
    const favoritesGroup = await getOrCreateFavoritesGroup();
    const favoritesCards = await getCardsByGroupId(favoritesGroup.id);

    return favoritesCards.some(
      (favCard) =>
        favCard.frontText === card.frontText &&
        favCard.backText === card.backText &&
        favCard.frontLang === card.frontLang &&
        favCard.backLang === card.backLang
    );
  } catch (error) {
    console.error('Ошибка при проверке избранного:', error);
    return false;
  }
};

// Добавить карточку в Favorites
export const addCardToFavorites = async (card: Card): Promise<boolean> => {
  try {
    const isInFavorites = await isCardInFavorites(card);
    if (isInFavorites) {
      return false;
    }

    const favoritesGroup = await getOrCreateFavoritesGroup();
    await addCard({
      groupId: favoritesGroup.id,
      frontLang: card.frontLang,
      backLang: card.backLang,
      frontText: card.frontText,
      backText: card.backText,
    });

    return true;
  } catch (error) {
    console.error('Ошибка при добавлении в избранное:', error);
    throw error;
  }
};

// Удалить карточку из Favorites
export const removeCardFromFavorites = async (card: Card): Promise<void> => {
  try {
    const favoritesGroup = await getOrCreateFavoritesGroup();
    const favoritesCards = await getCardsByGroupId(favoritesGroup.id);

    const cardToRemove = favoritesCards.find(
      (favCard) =>
        favCard.frontText === card.frontText &&
        favCard.backText === card.backText &&
        favCard.frontLang === card.frontLang &&
        favCard.backLang === card.backLang
    );

    if (cardToRemove) {
      await deleteCard(cardToRemove.id);
    }
  } catch (error) {
    console.error('Ошибка при удалении из избранного:', error);
    throw error;
  }
};

