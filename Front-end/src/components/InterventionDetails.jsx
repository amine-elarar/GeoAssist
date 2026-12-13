import { useState } from 'react';
import { get_status_class, get_status_label } from '../constants/interventions';
import StatusBadge from './StatusBadge';

function format_date(value) {
  if (!value) {
    return 'N/A';
  }

  return new Date(value).toLocaleString('fr-FR');
}

function InterventionDetails({ intervention, canAddNote = false, onAddNote }) {
  const [content, setContent] = useState('');
  const [noteError, setNoteError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!intervention) {
    return null;
  }

  const handleNoteSubmit = async (event) => {
    event.preventDefault();
    setNoteError('');

    if (!content.trim()) {
      setNoteError('La note ne peut pas être vide.');
      return;
    }

    try {
      setIsSaving(true);
      await onAddNote(content.trim());
      setContent('');
    } catch (error) {
      setNoteError(
        error.response?.data?.message || "Impossible d'ajouter la note.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="intervention-detail">
      <div className="intervention-detail-head">
        <div>
          <h3>{intervention.title}</h3>
          <p className="intervention-description">{intervention.description}</p>
        </div>
        <StatusBadge status={intervention.status} />
      </div>

      <div className="detail-grid">
        <div>
          <span className="detail-label">Site</span>
          <strong>{intervention.site?.name || 'N/A'}</strong>
          <p>{intervention.site?.address || ''}</p>
        </div>
        <div>
          <span className="detail-label">Secteur</span>
          <strong>{intervention.secteur?.label || 'N/A'}</strong>
          <p>{intervention.secteur?.code || ''}</p>
        </div>
        <div>
          <span className="detail-label">Technicien</span>
          <strong>{intervention.technicien?.name || 'Non affecté'}</strong>
          <p>{intervention.technicien?.email || ''}</p>
        </div>
        <div>
          <span className="detail-label">Créée le</span>
          <strong>{format_date(intervention.createdAt)}</strong>
          <p>{intervention.closedAt ? `Clôturée : ${format_date(intervention.closedAt)}` : ''}</p>
        </div>
      </div>

      <div className="detail-columns">
        <section>
          <h4>Journal</h4>
          {(intervention.journal || []).length === 0 && (
            <p className="detail-empty">Aucun événement.</p>
          )}
          <div className="timeline">
            {(intervention.journal || []).map((entry, index) => (
              <div className="timeline-item" key={`${entry.status}-${index}`}>
                <span className={`timeline-dot ${get_status_class(entry.status)}`} />
                <div>
                  <strong>{get_status_label(entry.status)}</strong>
                  <p>
                    {entry.actor?.name || 'Utilisateur'} · {format_date(entry.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h4>Notes</h4>
          {(intervention.notes || []).length === 0 && (
            <p className="detail-empty">Aucune note pour le moment.</p>
          )}
          <div className="notes-list">
            {(intervention.notes || []).map((note, index) => (
              <div className="note-item" key={`${note.createdAt}-${index}`}>
                <p>{note.content}</p>
                <span>
                  {note.author?.name || 'Utilisateur'} ·{' '}
                  {format_date(note.createdAt)}
                </span>
              </div>
            ))}
          </div>

          {canAddNote && intervention.status !== 'terminee' && (
            <form className="note-form" onSubmit={handleNoteSubmit}>
              <textarea
                className="site-input"
                rows="3"
                maxLength="1000"
                placeholder="Ajouter une note..."
                value={content}
                onChange={(event) => setContent(event.target.value)}
              />
              {noteError && <p className="field-error">{noteError}</p>}
              <button type="submit" className="btn-lime" disabled={isSaving}>
                {isSaving ? 'Ajout...' : 'Ajouter la note'}
              </button>
            </form>
          )}
        </section>
      </div>
    </article>
  );
}

export default InterventionDetails;
