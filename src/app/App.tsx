import React, { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { AppProviders } from './providers';

export const App: React.FC = () => {
  return (
    <AppProviders>
      <Suspense fallback={<div role="status" className="p-10 text-center text-sm font-semibold text-slate-500">Loading…</div>}>
        <RouterProvider router={router} />
      </Suspense>
    </AppProviders>
  );
};

export default App;
