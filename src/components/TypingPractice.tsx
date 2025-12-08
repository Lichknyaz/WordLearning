import { useState, useEffect } from 'react';
import { getGroups, getCardsByGroupId, addCardToFavorites, isCardInFavorites } from '../utils/storage-api';
import { Group, Card } from '../types';

function TypingPractice() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [result, setResult] = useState<{ correct: boolean; answer: string } | null>(null);
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);
  const [currentCardInFavorites, setCurrentCardInFavorites] = useState<boolean>(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const groupsList = await getGroups();
      setGroups(groupsList);
    } catch (error) {
      console.error('Failed to load groups:', error);
    }
  };

  // Загрузить карточки при выборе группы
  useEffect(() => {
    if (selectedGroupId) {
      loadCards();
    }
  }, [selectedGroupId]);

  const loadCards = async () => {
    if (!selectedGroupId) return;
    
    try {
      const groupCards = await getCardsByGroupId(selectedGroupId);
      // Перемешать карточки
      const shuffled = [...groupCards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCards(shuffled);
      setCurrentCardIndex(0);
      setUserInput('');
      setResult(null);
      
      // Проверяем статус избранного для первой карточки
      if (shuffled.length > 0) {
        const inFavorites = await isCardInFavorites(shuffled[0]);
        setCurrentCardInFavorites(inFavorites);
      }
    } catch (error) {
      console.error('Failed to load cards:', error);
    }
  };

  // Обновляем статус избранного при смене карточки
  useEffect(() => {
    const updateFavoritesStatus = async () => {
      if (shuffledCards.length > 0 && shuffledCards[currentCardIndex]) {
        const inFavorites = await isCardInFavorites(shuffledCards[currentCardIndex]);
        setCurrentCardInFavorites(inFavorites);
      }
    };
    updateFavoritesStatus();
  }, [currentCardIndex, shuffledCards]);

  // Проверка ответа
  const handleCheck = () => {
    const currentCard = shuffledCards[currentCardIndex];
    if (!currentCard) return;

    const userAnswer = userInput.trim().toLowerCase();
    const correctAnswer = currentCard.backText.trim().toLowerCase();

    const isCorrect = userAnswer === correctAnswer;
    setResult({
      correct: isCorrect,
      answer: currentCard.backText,
    });
  };

  // Переход к следующему слову
  const handleNext = async () => {
    if (currentCardIndex < shuffledCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setUserInput('');
      setResult(null);
    } else {
      // Все карточки пройдены, можно начать заново
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCurrentCardIndex(0);
      setUserInput('');
      setResult(null);
      if (shuffled.length > 0) {
        const inFavorites = await isCardInFavorites(shuffled[0]);
        setCurrentCardInFavorites(inFavorites);
      }
    }
  };

  // Обработчик добавления в избранное
  const handleAddToFavorites = async () => {
    const currentCard = shuffledCards[currentCardIndex];
    if (currentCard) {
      try {
        const success = await addCardToFavorites(currentCard);
        if (success) {
          setCurrentCardInFavorites(true);
          alert('Card added to Favorites!');
        } else {
          alert('This card is already in Favorites!');
        }
      } catch (error: any) {
        alert(error.message || 'Failed to add to favorites');
      }
    }
  };

  // Обработка нажатия Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !result) {
      handleCheck();
    } else if (e.key === 'Enter' && result) {
      handleNext();
    }
  };

  const currentCard = shuffledCards[currentCardIndex];

  if (groups.length === 0) {
    return (
      <div>
        <h1>Typing Practice</h1>
        <div className="empty-state">
          <p>No groups available. Please create a group first.</p>
        </div>
      </div>
    );
  }

  if (!selectedGroupId) {
    return (
      <div>
        <h1>Typing Practice</h1>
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
        <h1>Typing Practice</h1>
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
          <p>No cards in this group. Add cards to start practice.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Typing Practice</h1>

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

      <div className="practice-container">
        <div className="practice-card">
          <div style={{ position: 'relative' }}>
            <div style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
              Word {currentCardIndex + 1} of {shuffledCards.length}
            </div>
            {selectedGroupId && (() => {
              const currentGroup = groups.find(g => g.id === selectedGroupId);
              return currentGroup?.name !== 'Favorites' && (
                <button
                  className="btn-favorite"
                  onClick={handleAddToFavorites}
                  title={currentCardInFavorites ? 'Already in Favorites' : 'Add to Favorites'}
                  disabled={currentCardInFavorites}
                  style={{
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: currentCardInFavorites ? 'default' : 'pointer',
                    opacity: currentCardInFavorites ? 0.5 : 1,
                    padding: '5px',
                  }}
                >
                  {currentCardInFavorites ? '⭐' : '☆'}
                </button>
              );
            })()}
          </div>
          <h2>{currentCard.frontText}</h2>
          <div style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
            ({currentCard.frontLang})
          </div>

          <input
            type="text"
            className="practice-input"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your answer..."
            disabled={!!result}
            autoFocus
          />

          {result && (
            <div className={`practice-result ${result.correct ? 'correct' : 'incorrect'}`}>
              {result.correct ? (
                <div>
                  <strong>✓ Correct!</strong>
                </div>
              ) : (
                <div>
                  <strong>✗ Incorrect</strong>
                  <div style={{ marginTop: '10px' }}>
                    Correct answer: <strong>{result.answer}</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="practice-actions">
            {!result ? (
              <button className="btn btn-primary" onClick={handleCheck}>
                Check
              </button>
            ) : (
              <button className="btn btn-success" onClick={handleNext}>
                Next Word
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TypingPractice;

