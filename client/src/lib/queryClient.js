import { QueryClient } from '@tanstack/react-query';

// Retry once, but only when a retry could help: network errors and 5xx.
// A 4xx (not found, forbidden, invalid input) will fail the same way again.
const retry = (failureCount, error) => {
  const status = error?.response?.status;
  if (status && status < 500) return false;
  return failureCount < 1;
};

/** The app's one cache of server data, shared through QueryClientProvider. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data counts as fresh for 30s: moving between pages reuses it instead
      // of refetching
      staleTime: 30_000,
      retry,
    },
  },
});
