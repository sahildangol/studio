import type { ComponentType, ReactNode } from 'react';
import { lazy, Suspense, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { api, errorMessage } from './api';
import { CommandPalette } from './components/CommandPalette';
import { paths } from './paths';
import { AppShell } from './components/AppShell';
import { ClientWorkspaceRoute } from './components/ClientWorkspaceShell';
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { StudioProvider } from './studioContext';

/** Route-level code splitting: each page loads (with its CSS) on first visit. */
function page<K extends string>(
  load: () => Promise<Record<K, ComponentType>>,
  name: K,
) {
  return lazy(() =>
    load().then(
      (m) => {
        try { sessionStorage.removeItem('chunk-reload'); } catch { /* storage blocked */ }
        return { default: m[name] };
      },
      (err) => {
        // After a rebuild an open tab asks for old file names; reload once to pick up the new build.
        let reloaded = false;
        try { reloaded = sessionStorage.getItem('chunk-reload') === '1'; sessionStorage.setItem('chunk-reload', '1'); } catch { /* storage blocked */ }
        if (!reloaded) window.location.reload();
        throw err;
      },
    ),
  );
}

const CalculatorPage = page(() => import('./pages/CalculatorPage'), 'CalculatorPage');
const ChatPage = page(() => import('./pages/ChatPage'), 'ChatPage');
const ClientBrandPage = page(() => import('./pages/ClientBrandPage'), 'ClientBrandPage');
const ClientChatsPage = page(() => import('./pages/ClientChatsPage'), 'ClientChatsPage');
const ClientDocumentsPage = page(() => import('./pages/ClientDocumentsPage'), 'ClientDocumentsPage');
const ClientJobsPage = page(() => import('./pages/ClientJobsPage'), 'ClientJobsPage');
const ClientMemoryPage = page(() => import('./pages/ClientMemoryPage'), 'ClientMemoryPage');
const ClientNotesPage = page(() => import('./pages/ClientNotesPage'), 'ClientNotesPage');
const ClientOverviewPage = page(() => import('./pages/ClientOverviewPage'), 'ClientOverviewPage');
const IntakePage = page(() => import('./pages/IntakePage'), 'IntakePage');
const IntakePrintPage = page(() => import('./pages/IntakePrintPage'), 'IntakePrintPage');
const JobPage = page(() => import('./pages/JobPage'), 'JobPage');
const TodayPage = page(() => import('./pages/TodayPage'), 'TodayPage');
const WorkersPage = page(() => import('./pages/WorkersPage'), 'WorkersPage');

const loading = (
  <p className="muted page" role="status">
    Loading…
  </p>
);

function GuardedPage({
  title,
  withShell = false,
  children,
}: {
  title?: string;
  withShell?: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  return (
    <PageErrorBoundary
      resetKey={`${location.pathname}${location.search}`}
      title={title}
      withShell={withShell}
    >
      <Suspense fallback={withShell ? <AppShell>{loading}</AppShell> : loading}>
        {children}
      </Suspense>
    </PageErrorBoundary>
  );
}

/** Old /chats/:chatId links: look up the chat's client and move there. */
function LegacyChatRedirect() {
  const { chatId = '' } = useParams<{ chatId: string }>();
  const [target, setTarget] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api
      .getChat(chatId)
      .then((d) => setTarget(paths.chat(d.chat.clientId, d.chat.id)))
      .catch((err) => setError(errorMessage(err)));
  }, [chatId]);
  if (target) return <Navigate to={target} replace />;
  return (
    <AppShell>
      <div className="page">
        {error ? (
          <div className="error-banner">Couldn’t open this chat: {error}</div>
        ) : (
          <p className="muted" role="status">
            Opening chat…
          </p>
        )}
      </div>
    </AppShell>
  );
}

export function App() {
  return (
    <StudioProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <GuardedPage title="Today failed to render" withShell>
                <TodayPage />
              </GuardedPage>
            }
          />
          <Route path="/clients" element={<Navigate to="/" replace />} />

          <Route
            path="/clients/:id"
            element={
              <GuardedPage title="Client workspace failed to render" withShell>
                <ClientWorkspaceRoute />
              </GuardedPage>
            }
          >
            <Route
              index
              element={
                <GuardedPage title="Client overview failed to render">
                  <ClientOverviewPage />
                </GuardedPage>
              }
            />
            <Route
              path="brand"
              element={
                <GuardedPage title="Brand page failed to render">
                  <ClientBrandPage />
                </GuardedPage>
              }
            />
            <Route
              path="jobs"
              element={
                <GuardedPage title="Jobs board failed to render">
                  <ClientJobsPage />
                </GuardedPage>
              }
            />
            <Route
              path="jobs/:jobId"
              element={
                <GuardedPage title="Job page failed to render">
                  <JobPage />
                </GuardedPage>
              }
            />
            <Route
              path="docs"
              element={
                <GuardedPage title="Documents page failed to render">
                  <ClientDocumentsPage />
                </GuardedPage>
              }
            />
            <Route
              path="chats"
              element={
                <GuardedPage title="Chats list failed to render">
                  <ClientChatsPage />
                </GuardedPage>
              }
            />
            <Route
              path="notes"
              element={
                <GuardedPage title="Notes page failed to render">
                  <ClientNotesPage />
                </GuardedPage>
              }
            />
            <Route
              path="memory"
              element={
                <GuardedPage title="Memory page failed to render">
                  <ClientMemoryPage />
                </GuardedPage>
              }
            />
            <Route
              path="chats/:chatId"
              element={
                <GuardedPage title="Chat page failed to render">
                  <ChatPage />
                </GuardedPage>
              }
            />
            <Route
              path="intake"
              element={
                <GuardedPage title="Intake page failed to render">
                  <IntakePage />
                </GuardedPage>
              }
            />
          </Route>

          <Route
            path="/clients/:id/intake/print"
            element={
              <GuardedPage title="Conversation guide failed to render">
                <IntakePrintPage />
              </GuardedPage>
            }
          />
          <Route
            path="/intake/print"
            element={
              <GuardedPage title="Conversation guide failed to render">
                <IntakePrintPage />
              </GuardedPage>
            }
          />

          <Route path="/chats/:chatId" element={<LegacyChatRedirect />} />
          <Route
            path="/calculator"
            element={
              <GuardedPage title="Calculator failed to render" withShell>
                <CalculatorPage />
              </GuardedPage>
            }
          />
          <Route
            path="/workers"
            element={
              <GuardedPage title="Helpers page failed to render" withShell>
                <WorkersPage />
              </GuardedPage>
            }
          />

          <Route
            path="*"
            element={
              <AppShell>
                <div className="page">
                  <div className="empty">
                    <h1 className="page-title">Page not found</h1>
                    <p className="muted">This address doesn’t match any screen.</p>
                    <Link to="/" className="btn">
                      Back to Today
                    </Link>
                  </div>
                </div>
              </AppShell>
            }
          />
        </Routes>
        <CommandPalette />
      </BrowserRouter>
    </StudioProvider>
  );
}
