import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroups, getCardsByGroupId, deleteCard, addCardsBulk, updateCard } from '../utils/storage';
import { Group, Card } from '../types';
import BulkAddDialog from './BulkAddDialog';
import EditCardDialog from './EditCardDialog';

function GroupDetail() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  useEffect(() => {
    if (groupId) {
      const groups = getGroups();
      const foundGroup = groups.find(g => g.id === groupId);
      if (foundGroup) {
        setGroup(foundGroup);
        setCards(getCardsByGroupId(groupId));
      } else {
        // Группа не найдена, вернуться к списку
        navigate('/groups');
      }
    }
  }, [groupId, navigate]);

  // Обработчик удаления карточки
  const handleDeleteCard = (cardId: string) => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      deleteCard(cardId);
      if (groupId) {
        setCards(getCardsByGroupId(groupId));
      }
    }
  };

  // Обработчик массового добавления карточек
  const handleBulkAdd = (frontLang: string, backLang: string, lines: string[]) => {
    if (!groupId) return;

    const newCards = lines
      .map(line => {
        const [frontText, backText] = line.split(';').map(s => s.trim());
        if (frontText && backText) {
          return {
            groupId,
            frontLang,
            backLang,
            frontText,
            backText,
          };
        }
        return null;
      })
      .filter((card): card is Omit<Card, 'id'> => card !== null);

    if (newCards.length > 0) {
      addCardsBulk(newCards);
      setCards(getCardsByGroupId(groupId));
      setShowBulkAdd(false);
    }
  };

  // Обработчик редактирования карточки
  const handleEditCard = (card: Card) => {
    setEditingCard(card);
  };

  // Обработчик сохранения изменений карточки
  const handleSaveCard = (updates: Partial<Omit<Card, 'id'>>) => {
    if (editingCard) {
      updateCard(editingCard.id, updates);
      if (groupId) {
        setCards(getCardsByGroupId(groupId));
      }
      setEditingCard(null);
    }
  };

  if (!group) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <button className="btn btn-secondary" onClick={() => navigate('/groups')} style={{ marginBottom: '20px' }}>
        ← Back to Groups
      </button>

      <h1>{group.name}</h1>

      <button className="btn btn-primary" onClick={() => setShowBulkAdd(true)} style={{ marginTop: '20px' }}>
        Add Cards in Bulk
      </button>

      {showBulkAdd && (
        <BulkAddDialog
          onClose={() => setShowBulkAdd(false)}
          onImport={handleBulkAdd}
        />
      )}

      {editingCard && (
        <EditCardDialog
          card={editingCard}
          onClose={() => setEditingCard(null)}
          onSave={handleSaveCard}
        />
      )}

      {cards.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '40px' }}>
          <p>No cards in this group yet. Add cards to get started!</p>
        </div>
      ) : (
        <div className="cards-list">
          {cards.map((card) => (
            <div key={card.id} className="card-item">
              <div className="card-item-content">
                <div>
                  <strong>{card.frontText}</strong> ({card.frontLang}) → {card.backText} ({card.backLang})
                </div>
              </div>
              <div className="card-item-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => handleEditCard(card)}
                  style={{ marginRight: '10px' }}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDeleteCard(card.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GroupDetail;

