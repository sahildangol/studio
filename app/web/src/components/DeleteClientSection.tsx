import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useStudio } from '../studioContext';

/** Delete a client and everything in their folder. Requires typing the client's name; the folder goes to .trash/clients/. */
export function DeleteClientSection({ clientId, clientName }: { clientId: string; clientName: string }) {
  const navigate = useNavigate();
  const { refreshClients } = useStudio();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim() === clientName.trim();

  async function handleDelete(e: FormEvent) {
    e.preventDefault();
    if (!matches || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteClient(clientId, typed.trim());
      await refreshClients();
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <section className="sheet stack-md delete-client tone-rose">
      <div className="section-bar">
        <div className="stack-xs">
          <h2 className="section-heading">Delete client</h2>
          <p className="small muted">
            Removes {clientName} and all their content: intake, brand, jobs, footage, scripts, chats, billing and notes.
          </p>
        </div>
        {!open && (
          <button type="button" className="btn btn-danger" onClick={() => setOpen(true)}>
            Delete client
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={handleDelete} className="stack-sm delete-client-form">
          <label htmlFor="delete-client-name" className="label">
            Type <strong>{clientName}</strong> to confirm
          </label>
          <div className="row">
            <input
              id="delete-client-name"
              className="input"
              autoComplete="off"
              autoFocus
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
            />
            <button type="submit" className="btn btn-danger-solid" disabled={!matches || busy}>
              {busy ? 'Deleting…' : 'Delete for good'}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setTyped('');
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
          <p className="small muted">The folder is moved to .trash/clients/ in the studio folder, so you can still recover it from there.</p>
          {error && <div className="error-banner">{error}</div>}
        </form>
      )}
    </section>
  );
}
