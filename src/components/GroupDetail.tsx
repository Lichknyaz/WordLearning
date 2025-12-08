import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroups, getCardsByGroupId, deleteCard, addCardsBulk, updateCard, addCardToFavorites, isCardInFavorites } from '../utils/storage-api';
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
  const [favoritesStatus, setFavoritesStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (groupId) {
      loadGroupData();
    }
  }, [groupId, navigate]);

  const loadGroupData = async () => {
    if (!groupId) return;
    
    try {
      const groups = await getGroups();
      const foundGroup = groups.find(g => g.id === groupId);
      if (foundGroup) {
        setGroup(foundGroup);
        const groupCards = await getCardsByGroupId(groupId);
        setCards(groupCards);
        
        // Загружаем статус избранного для каждой карточки
        const status: Record<string, boolean> = {};
        for (const card of groupCards) {
          status[card.id] = await isCardInFavorites(card);
        }
        setFavoritesStatus(status);
      } else {
        // Группа не найдена, вернуться к списку
        navigate('/groups');
      }
    } catch (error) {
      console.error('Failed to load group data:', error);
      navigate('/groups');
    }
  };

  // Обработчик удаления карточки
  const handleDeleteCard = async (cardId: string) => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      try {
        await deleteCard(cardId);
        if (groupId) {
          const groupCards = await getCardsByGroupId(groupId);
          setCards(groupCards);
        }
      } catch (error: any) {
        alert(error.message || 'Failed to delete card');
      }
    }
  };

  // Обработчик массового добавления карточек
  const handleBulkAdd = async (frontLang: string, backLang: string, lines: string[]) => {
    if (!groupId) return;

    try {
      await addCardsBulk(groupId, frontLang, backLang, lines);
      const groupCards = await getCardsByGroupId(groupId);
      setCards(groupCards);
      setShowBulkAdd(false);
    } catch (error: any) {
      alert(error.message || 'Failed to add cards');
    }
  };

  // Обработчик редактирования карточки
  const handleEditCard = (card: Card) => {
    setEditingCard(card);
  };

  // Обработчик сохранения изменений карточки
  const handleSaveCard = async (updates: Partial<Omit<Card, 'id'>>) => {
    if (editingCard) {
      try {
        await updateCard(editingCard.id, updates);
        if (groupId) {
          const groupCards = await getCardsByGroupId(groupId);
          setCards(groupCards);
        }
        setEditingCard(null);
      } catch (error: any) {
        alert(error.message || 'Failed to update card');
      }
    }
  };

  // Обработчик добавления в избранное
  const handleAddToFavorites = async (card: Card) => {
    try {
      const success = await addCardToFavorites(card);
      if (success) {
        setFavoritesStatus(prev => ({ ...prev, [card.id]: true }));
        alert('Card added to Favorites!');
      } else {
        alert('This card is already in Favorites!');
      }
    } catch (error: any) {
      alert(error.message || 'Failed to add to favorites');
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
                <div style={{ position: 'relative' }}>
                  {group?.name !== 'Favorites' && (
                    <button
                      className="btn-favorite"
                      onClick={() => handleAddToFavorites(card)}
                      title={favoritesStatus[card.id] ? 'Already in Favorites' : 'Add to Favorites'}
                      disabled={favoritesStatus[card.id]}
                      style={{
                        position: 'absolute',
                        top: '-5px',
                        right: '0',
                        background: 'none',
                        border: 'none',
                        fontSize: '20px',
                        cursor: favoritesStatus[card.id] ? 'default' : 'pointer',
                        opacity: favoritesStatus[card.id] ? 0.5 : 1,
                        padding: '5px',
                      }}
                    >
                      {favoritesStatus[card.id] ? '⭐' : '☆'}
                    </button>
                  )}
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

