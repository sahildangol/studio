import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api, errorMessage } from './api';
import { isValidHexColor } from './format';
import type { ClientSummary, UsageInfo } from './types';

interface StudioContextValue {
  usage: UsageInfo | null;
  usageError: string | null;
  refreshUsage: () => Promise<void>;
  clients: ClientSummary[];
  clientsLoading: boolean;
  clientsError: string | null;
  refreshClients: () => Promise<void>;
  clientColors: Record<string, string>;
  setClientColor: (clientId: string, color?: string | null) => void;
}

const StudioContext = createContext<StudioContextValue>({
  usage: null,
  usageError: null,
  refreshUsage: async () => {},
  clients: [],
  clientsLoading: true,
  clientsError: null,
  refreshClients: async () => {},
  clientColors: {},
  setClientColor: () => {},
});

export function StudioProvider({ children }: { children: ReactNode }) {
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [clientsError, setClientsError] = useState<string | null>(null);
  const [clientColors, setClientColors] = useState<Record<string, string>>({});

  const setClientColor = useCallback(
    (clientId: string, color?: string | null) => {
      if (!clientId || !isValidHexColor(color)) return;
      const normalized = color.trim();
      setClientColors((prev) =>
        prev[clientId] === normalized ? prev : { ...prev, [clientId]: normalized },
      );
    },
    [],
  );

  const refreshUsage = useCallback(async () => {
    try {
      const data = await api.getUsage();
      setUsage(data);
      setUsageError(null);
    } catch (err) {
      setUsageError(errorMessage(err));
    }
  }, []);

  const refreshClients = useCallback(async () => {
    try {
      const [list, overview] = await Promise.all([
        api.listClients(),
        api.getOverview().catch(() => null),
      ]);
      setClients(list);
      setClientsError(null);

      const discovered: Record<string, string> = {};
      for (const c of list) {
        if (isValidHexColor(c.color)) {
          discovered[c.id] = c.color.trim();
        }
      }
      if (overview?.pipeline) {
        for (const item of overview.pipeline) {
          if (item.clientId && isValidHexColor(item.color)) {
            discovered[item.clientId] = item.color.trim();
          }
        }
      }
      if (overview?.list) {
        for (const item of overview.list) {
          if (item.id && isValidHexColor(item.color)) {
            discovered[item.id] = item.color.trim();
          }
        }
      }

      const missingColorClients = list.filter((c) => !discovered[c.id]);
      if (missingColorClients.length > 0 && missingColorClients.length <= 24) {
        const details = await Promise.allSettled(
          missingColorClients.map((c) => api.getClient(c.id)),
        );
        for (const res of details) {
          if (res.status === 'fulfilled') {
            const primary = res.value.tokens?.colors?.primary;
            if (isValidHexColor(primary)) {
              discovered[res.value.client.id] = primary.trim();
            }
          }
        }
      }

      if (Object.keys(discovered).length > 0) {
        setClientColors((prev) => ({ ...prev, ...discovered }));
      }
    } catch (err) {
      setClientsError(errorMessage(err));
    } finally {
      setClientsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUsage();
    const timer = window.setInterval(() => {
      void refreshUsage();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [refreshUsage]);

  useEffect(() => {
    void refreshClients();
  }, [refreshClients]);

  return (
    <StudioContext.Provider
      value={{
        usage,
        usageError,
        refreshUsage,
        clients,
        clientsLoading,
        clientsError,
        refreshClients,
        clientColors,
        setClientColor,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  return useContext(StudioContext);
}
