import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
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
import { CalculatorPage } from './pages/CalculatorPage';
import { ChatPage } from './pages/ChatPage';
import { ClientBrandPage } from './pages/ClientBrandPage';
import { ClientChatsPage } from './pages/ClientChatsPage';
import { ClientDocumentsPage } from './pages/ClientDocumentsPage';
import { ClientJobsPage } from './pages/ClientJobsPage';
import { ClientMemoryPage } from './pages/ClientMemoryPage';
import { ClientOverviewPage } from './pages/ClientOverviewPage';
import { IntakePage } from './pages/IntakePage';
import { IntakePrintPage } from './pages/IntakePrintPage';
import { JobPage } from './pages/JobPage';
import { TodayPage } from './pages/TodayPage';
import { WorkersPage } from './pages/WorkersPage';
import { StudioProvider } from './studioContext';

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
      {children}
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
