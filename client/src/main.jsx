import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthProvider.jsx';
import { queryClient } from './lib/queryClient.js';
import './index.css';
import App from './App.jsx';

// A "data router" is needed for useBlocker (the unsaved-changes warning).
// One catch-all route hands every URL to App, which keeps its <Routes>.
const router = createBrowserRouter([
  {
    path: '*',
    element: (
      <AuthProvider>
        <App />
        {/* Renders toast.success(...) / toast.error(...) popups */}
        <Toaster position="top-center" />
      </AuthProvider>
    ),
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Outside AuthProvider, so it can clear the cache on login/logout */}
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {/* Floating button, bottom left. Left out of production builds. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </QueryClientProvider>
  </StrictMode>
);
