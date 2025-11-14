import { useState, useEffect } from 'react';
import { getGroups, getCardsByGroupId } from '../utils/storage';
import { Group, Card } from '../types';

function FlashcardsTraining() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);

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
    }
  }, [selectedGroupId]);

  // Переход к следующей карточке
  const handleNext = () => {
    if (currentCardIndex < shuffledCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
    } else {
      // Все карточки пройдены, можно начать заново
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCurrentCardIndex(0);
      setShowAnswer(false);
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

  if (shuffledCards.length === 0) {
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
        <div className="empty-state" style={{ marginTop: '40px' }}>
          <p>No cards in this group. Add cards to start training.</p>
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
          <div style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
            Card {currentCardIndex + 1} of {shuffledCards.length}
          </div>
          <h2>{currentCard.frontText}</h2>
          <div style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
            ({currentCard.frontLang})
          </div>

          {showAnswer && (
            <div className="answer">
              <div>{currentCard.backText}</div>
              <div style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
                ({currentCard.backLang})
              </div>
            </div>
          )}

          {!showAnswer && (
            <button
              className="btn btn-primary"
              onClick={() => setShowAnswer(true)}
              style={{ marginTop: '30px' }}
            >
              Show Answer
            </button>
          )}

          {showAnswer && (
            <div className="training-actions">
              <button className="btn btn-success" onClick={handleNext}>
                I Know
              </button>
              <button className="btn btn-danger" onClick={handleNext}>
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

