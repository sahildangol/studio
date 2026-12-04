/** URL builders, so every link to a client screen uses the same shape. */
const enc = encodeURIComponent;

export const paths = {
  client: (clientId: string) => `/clients/${enc(clientId)}`,
  jobs: (clientId: string) => `/clients/${enc(clientId)}/jobs`,
  job: (clientId: string, jobId: string, tab?: 'pipeline' | 'footage' | 'preview' | 'docs') =>
    `/clients/${enc(clientId)}/jobs/${enc(jobId)}${tab && tab !== 'pipeline' ? `?tab=${tab}` : ''}`,
  chats: (clientId: string) => `/clients/${enc(clientId)}/chats`,
  chat: (clientId: string, chatId: string) => `/clients/${enc(clientId)}/chats/${enc(chatId)}`,
  notes: (clientId: string) => `/clients/${enc(clientId)}/notes`,
  docs: (clientId: string) => `/clients/${enc(clientId)}/docs`,
  intake: (clientId: string) => `/clients/${enc(clientId)}/intake`,
};
