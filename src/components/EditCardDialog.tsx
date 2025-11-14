import { useState, useEffect } from "react";
import { Card } from "../types";

interface EditCardDialogProps {
  card: Card;
  onClose: () => void;
  onSave: (updates: Partial<Omit<Card, "id">>) => void;
}

function EditCardDialog({ card, onClose, onSave }: EditCardDialogProps) {
  const [frontText, setFrontText] = useState(card.frontText);
  const [backText, setBackText] = useState(card.backText);
  const [frontLang, setFrontLang] = useState(card.frontLang);
  const [backLang, setBackLang] = useState(card.backLang);

  // Обновить состояние при изменении карточки
  useEffect(() => {
    setFrontText(card.frontText);
    setBackText(card.backText);
    setFrontLang(card.frontLang);
    setBackLang(card.backLang);
  }, [card]);

  const handleSave = () => {
    if (frontText.trim() && backText.trim()) {
      onSave({
        frontText: frontText.trim(),
        backText: backText.trim(),
        frontLang: frontLang.trim(),
        backLang: backLang.trim(),
      });
      onClose();
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Edit Card</h2>

        <div className="form-group">
          <label>Front Language (e.g., "ru", "en", "cs")</label>
          <input
            type="text"
            value={frontLang}
            onChange={(e) => setFrontLang(e.target.value)}
            placeholder="ru"
          />
        </div>

        <div className="form-group">
          <label>Front Text</label>
          <input
            type="text"
            value={frontText}
            onChange={(e) => setFrontText(e.target.value)}
            placeholder="Enter front text"
            autoFocus
          />
        </div>

        <div className="form-group">
          <label>Back Language (e.g., "ru", "en", "cs")</label>
          <input
            type="text"
            value={backLang}
            onChange={(e) => setBackLang(e.target.value)}
            placeholder="en"
          />
        </div>

        <div className="form-group">
          <label>Back Text</label>
          <input
            type="text"
            value={backText}
            onChange={(e) => setBackText(e.target.value)}
            placeholder="Enter back text"
          />
        </div>

        <div className="dialog-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditCardDialog;

