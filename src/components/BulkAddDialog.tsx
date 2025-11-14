import { useState } from 'react';

interface BulkAddDialogProps {
  onClose: () => void;
  onImport: (frontLang: string, backLang: string, lines: string[]) => void;
}

function BulkAddDialog({ onClose, onImport }: BulkAddDialogProps) {
  const [text, setText] = useState('');
  const [frontLang, setFrontLang] = useState('ru');
  const [backLang, setBackLang] = useState('en');

  const handleImport = () => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length > 0) {
      onImport(frontLang, backLang, lines);
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Add Cards in Bulk</h2>
        <p style={{ marginBottom: '15px', color: '#666', fontSize: '14px' }}>
          Enter one card per line in format: frontText;backText
        </p>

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
          <label>Back Language (e.g., "ru", "en", "cs")</label>
          <input
            type="text"
            value={backLang}
            onChange={(e) => setBackLang(e.target.value)}
            placeholder="en"
          />
        </div>

        <div className="form-group">
          <label>Cards (one per line: frontText;backText)</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="привет;hello&#10;мир;world&#10;добро;good"
          />
        </div>

        <div className="dialog-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleImport}>
            Import
          </button>
        </div>
      </div>
    </div>
  );
}

export default BulkAddDialog;

