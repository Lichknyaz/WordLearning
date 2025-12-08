import { useState, useEffect } from "react";
import {
  getGroups,
  getCardsByGroupId,
  addCardToFavorites,
  isCardInFavorites,
} from "../utils/storage";
import { Group, Card } from "../types";

function FlashcardsTraining() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);
  const [currentCardInFavorites, setCurrentCardInFavorites] =
    useState<boolean>(false);

  useEffect(() => {
    setGroups(getGroups());
  }, []);

  // Загрузить карточки при выборе группы
  useEffect(() => {
    if (selectedGroupId) {
      const groupCards = getCardsByGroupId(selectedGroupId);
      // Перемешать карточки
      const shuffled = [...groupCards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCards(shuffled);
      setCurrentCardIndex(0);
      setShowAnswer(false);

      // Проверяем статус избранного для первой карточки
      if (shuffled.length > 0) {
        setCurrentCardInFavorites(isCardInFavorites(shuffled[0]));
      }
    }
  }, [selectedGroupId]);

  // Обновляем статус избранного при смене карточки
  useEffect(() => {
    if (shuffledCards.length > 0 && shuffledCards[currentCardIndex]) {
      setCurrentCardInFavorites(
        isCardInFavorites(shuffledCards[currentCardIndex])
      );
    }
  }, [currentCardIndex, shuffledCards]);

  // Обработчик "I Know" - удаляет карточку из последовательности
  const handleIKnow = () => {
    if (shuffledCards.length > 0) {
      // Удаляем текущую карточку из последовательности
      const newShuffledCards = shuffledCards.filter(
        (_, index) => index !== currentCardIndex
      );
      setShuffledCards(newShuffledCards);

      if (newShuffledCards.length > 0) {
        // Если есть еще карточки, переходим к следующей
        // Если текущий индекс был последним, переходим к предыдущей
        const nextIndex =
          currentCardIndex >= newShuffledCards.length
            ? newShuffledCards.length - 1
            : currentCardIndex;
        setCurrentCardIndex(nextIndex);
        setShowAnswer(false);
      } else {
        // Все карточки удалены, сбрасываем индекс
        setCurrentCardIndex(0);
        setShowAnswer(false);
      }
    }
  };

  // Обработчик "I Don't Know" - просто переходит к следующей карточке
  const handleIDontKnow = () => {
    if (currentCardIndex < shuffledCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
    } else {
      // Все карточки пройдены, начинаем заново
      const shuffled = [...shuffledCards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCurrentCardIndex(0);
      setShowAnswer(false);
    }
  };

  // Сброс тренировки - восстановить все карточки
  const handleResetTraining = () => {
    if (selectedGroupId) {
      const groupCards = getCardsByGroupId(selectedGroupId);
      const shuffled = [...groupCards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCards(shuffled);
      setCurrentCardIndex(0);
      setShowAnswer(false);
      if (shuffled.length > 0) {
        setCurrentCardInFavorites(isCardInFavorites(shuffled[0]));
      }
    }
  };

  // Обработчик добавления в избранное
  const handleAddToFavorites = () => {
    const currentCard = shuffledCards[currentCardIndex];
    if (currentCard) {
      const success = addCardToFavorites(currentCard);
      if (success) {
        setCurrentCardInFavorites(true);
        alert("Card added to Favorites!");
      } else {
        alert("This card is already in Favorites!");
      }
    }
  };

  const currentCard = shuffledCards[currentCardIndex];

  if (groups.length === 0) {
    return (
      <div>
        <h1>Flashcards Training</h1>
        <div className="empty-state">
          <p>No groups available. Please create a group first.</p>
        </div>
      </div>
    );
  }

  if (!selectedGroupId) {
    return (
      <div>
        <h1>Flashcards Training</h1>
        <div className="group-selector">
          <label>Select a group:</label>
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
          >
            <option value="">-- Select Group --</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  // Проверка: нет карточек в группе
  if (cards.length === 0 && selectedGroupId) {
    return (
      <div>
        <h1>Flashcards Training</h1>
        <div className="group-selector">
          <label>Select a group:</label>
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
          >
            <option value="">-- Select Group --</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
        <div className="empty-state" style={{ marginTop: "40px" }}>
          <p>No cards in this group. Add cards to start training.</p>
        </div>
      </div>
    );
  }

  // Проверка: все карточки помечены как "I Know"
  if (shuffledCards.length === 0 && cards.length > 0) {
    return (
      <div>
        <h1>Flashcards Training</h1>
        <div className="group-selector">
          <label>Select a group:</label>
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
          >
            <option value="">-- Select Group --</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
        <div className="training-container">
          <div className="training-card">
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ color: "#28a745", marginBottom: "20px" }}>
                🎉 Great job!
              </h2>
              <p
                style={{
                  color: "#666",
                  fontSize: "16px",
                  marginBottom: "30px",
                }}
              >
                You've marked all cards as "I Know". Would you like to start
                training again?
              </p>
              <button className="btn btn-primary" onClick={handleResetTraining}>
                Reset Training
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Flashcards Training</h1>

      <div className="group-selector">
        <label>Select a group:</label>
        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
        >
          <option value="">-- Select Group --</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
      </div>

      <div className="training-container">
        <div className="training-card">
          <div style={{ position: "relative" }}>
            <div
              style={{ marginBottom: "20px", color: "#666", fontSize: "14px" }}
            >
              Card {currentCardIndex + 1} of {shuffledCards.length}
            </div>
            {selectedGroupId &&
              (() => {
                const groups = getGroups();
                const currentGroup = groups.find(
                  (g) => g.id === selectedGroupId
                );
                return (
                  currentGroup?.name !== "Favorites" && (
                    <button
                      className="btn-favorite"
                      onClick={handleAddToFavorites}
                      title={
                        currentCardInFavorites
                          ? "Already in Favorites"
                          : "Add to Favorites"
                      }
                      disabled={currentCardInFavorites}
                      style={{
                        position: "absolute",
                        top: "0",
                        right: "0",
                        background: "none",
                        border: "none",
                        fontSize: "24px",
                        cursor: currentCardInFavorites ? "default" : "pointer",
                        opacity: currentCardInFavorites ? 0.5 : 1,
                        padding: "5px",
                      }}
                    >
                      {currentCardInFavorites ? "⭐" : "☆"}
                    </button>
                  )
                );
              })()}
          </div>
          <h2>{currentCard.frontText}</h2>
          <div style={{ marginTop: "10px", color: "#666", fontSize: "14px" }}>
            ({currentCard.frontLang})
          </div>

          {showAnswer && (
            <div className="answer">
              <div>{currentCard.backText}</div>
              <div
                style={{ marginTop: "10px", color: "#666", fontSize: "14px" }}
              >
                ({currentCard.backLang})
              </div>
            </div>
          )}

          {!showAnswer && (
            <button
              className="btn btn-primary"
              onClick={() => setShowAnswer(true)}
              style={{ marginTop: "30px" }}
            >
              Show Answer
            </button>
          )}

          {showAnswer && (
            <div className="training-actions">
              <button className="btn btn-success" onClick={handleIKnow}>
                I Know
              </button>
              <button className="btn btn-danger" onClick={handleIDontKnow}>
                I Don't Know
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FlashcardsTraining;
