import { useEffect, useMemo, useRef, useState } from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatChatKind, formatJobStage, resolveClientColor } from '../format';
import { useStudio } from '../studioContext';
import type { Chat, Job } from '../types';

const OPEN_EVENT = 'studio:open-palette';

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

interface Item {
  id: string;
  group: string;
  label: string;
  hint?: string;
  color?: string;
  run: () => void | Promise<void>;
}

export function CommandPalette() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clients, clientColors, refreshClients } = useStudio();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const clientId =
    matchPath('/clients/:id/*', location.pathname)?.params.id ??
    matchPath('/clients/:id', location.pathname)?.params.id ??
    null;
  const client = clients.find((c) => c.id === clientId);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActive(0);
      setError(null);
      requestAnimationFrame(() => inputRef.current?.focus());
      if (clientId) {
        void api.listJobs(clientId).then(setJobs).catch(() => setJobs([]));
        void api.listChats(clientId).then(setChats).catch(() => setChats([]));
      } else {
        setJobs([]);
        setChats([]);
      }
    } else {
      returnFocus.current?.focus?.();
    }
  }, [open, clientId]);

  const items = useMemo<Item[]>(() => {
    const go = (to: string) => () => {
      setOpen(false);
      navigate(to);
    };
    const list: Item[] = [];
    if (clientId) {
      const base = `/clients/${encodeURIComponent(clientId)}`;
      const name = client?.name ?? clientId;
      list.push(
        { id: 'a-job', group: name, label: 'New job', run: go(`${base}/jobs?new=1`) },
        { id: 'a-chat', group: name, label: 'New chat', run: go(`${base}/chats?new=1`) },
      );
      for (const [path, label] of [
        ['', 'Overview'],
        ['/jobs', 'Jobs'],
        ['/chats', 'Chats'],
        ['/brand', 'Brand'],
        ['/notes', 'Notes'],
        ['/docs', 'Documents'],
        ['/memory', 'Memory'],
        ['/intake', 'Intake'],
      ] as const) {
        list.push({ id: `s${path}`, group: name, label, run: go(`${base}${path}`) });
      }
      for (const j of jobs) {
        list.push({
          id: `j-${j.id}`,
          group: 'Jobs',
          label: j.title,
          hint: formatJobStage(j.status),
          run: go(`${base}/jobs/${encodeURIComponent(j.id)}`),
        });
      }
      for (const c of chats) {
        list.push({
          id: `c-${c.id}`,
          group: 'Chats',
          label: c.title || `${formatChatKind(c.kind)} chat`,
          hint: formatChatKind(c.kind),
          run: go(`${base}/chats/${encodeURIComponent(c.id)}`),
        });
      }
    }
    for (const c of clients) {
      list.push({
        id: `cl-${c.id}`,
        group: 'Clients',
        label: c.name,
        color: resolveClientColor(clientColors[c.id] ?? c.color),
        run: go(`/clients/${encodeURIComponent(c.id)}`),
      });
    }
    list.push(
      { id: 'p-today', group: 'Pages', label: 'Today', run: go('/') },
      { id: 'p-calc', group: 'Pages', label: 'Calculator', run: go('/calculator') },
      { id: 'p-help', group: 'Pages', label: 'Helpers', run: go('/workers') },
      { id: 'p-guide', group: 'Pages', label: 'Print conversation guide', run: go('/intake/print') },
    );

    const q = query.trim().toLowerCase();
    const filtered = q
      ? list.filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(q))
      : list;

    if (q) {
      const name = query.trim();
      filtered.push({
        id: 'a-client',
        group: 'Actions',
        label: `Add client “${name}”`,
        run: async () => {
          try {
            const created = await api.createClient(name);
            await refreshClients();
            setOpen(false);
            navigate(`/clients/${encodeURIComponent(created.client.id)}/intake`);
          } catch (err) {
            setError(errorMessage(err));
          }
        },
      });
    }
    return filtered;
  }, [clientId, client, clients, clientColors, jobs, chats, query, navigate, refreshClients]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      void items[active]?.run();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  }

  let lastGroup = '';
  return (
    <div className="palette-backdrop" onMouseDown={() => setOpen(false)}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <input
          ref={inputRef}
          className="palette-input"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items[active] ? `pi-${items[active].id}` : undefined}
          aria-label="Search clients, jobs, chats and pages"
          placeholder="Search clients, jobs, chats, pages…"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {error && (
          <p className="error-banner palette-error" role="alert">
            {error}
          </p>
        )}
        <ul className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {items.length === 0 && <li className="palette-empty">Nothing matches.</li>}
          {items.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <li key={item.id} role="presentation">
                {header && <div className="palette-group">{header}</div>}
                <div
                  id={`pi-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  className="palette-item"
                  onMouseMove={() => setActive(i)}
                  onClick={() => void item.run()}
                >
                  {item.color && (
                    <span className="swatch" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  )}
                  <span className="truncate">{item.label}</span>
                  {item.hint && <span className="palette-hint">{item.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="palette-foot small muted">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>Enter</kbd> to open
          </span>
          <span>
            <kbd>Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}
