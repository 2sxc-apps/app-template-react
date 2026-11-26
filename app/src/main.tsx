import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SxcGlobal } from '@2sic.com/2sxc-typings';
import App from './App';
import './index.css';

declare const $2sxc: SxcGlobal;

// .sxc-react-app = embedded in 2sxc (created by React.cs), #root = standalone on localhost:5173
// The module script only runs once per page, so we mount every app root found (multiple modules per page)
document.querySelectorAll<HTMLElement>('.sxc-react-app, #root').forEach((el) => {
  if (el.dataset.mounted) return;
  el.dataset.mounted = '1';

  createRoot(el).render(
    <StrictMode>
      <App
        sxc={typeof $2sxc !== 'undefined' ? $2sxc(el) : undefined}
        edition={el.getAttribute('edition') ?? 'live'}
      />
    </StrictMode>
  );
});
