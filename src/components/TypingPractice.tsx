import { useState, useEffect } from 'react';
import { getGroups, getCardsByGroupId } from '../utils/storage';
import { Group, Card } from '../types';

function TypingPractice() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [result, setResult] = useState<{ correct: boolean; answer: string } | null>(null);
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
      setUserInput('');
      setResult(null);
    }
  }, [selectedGroupId]);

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
  const handleNext = () => {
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
          <div style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
            Word {currentCardIndex + 1} of {shuffledCards.length}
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

