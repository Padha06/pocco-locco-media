import { useEffect, useState } from 'react';

// Tiny client-side router: plain <a href="/..."> links are intercepted globally,
// so components keep using normal anchors and no router library is needed.

const listeners = new Set();

export function navigate(to) {
  const url = new URL(to, window.location.origin);
  window.history.pushState({}, '', url.pathname + url.hash);
  listeners.forEach((fn) => fn());
}

export function useLocation() {
  // stamp changes on every navigation, so clicking a link to the current page still re-scrolls
  const read = () => ({ path: window.location.pathname, hash: window.location.hash, stamp: Date.now() });
  const [location, setLocation] = useState(read);

  useEffect(() => {
    const update = () => setLocation(read());
    listeners.add(update);
    window.addEventListener('popstate', update);

    // Catch clicks on same-origin links that point at another page ("/about", "/#cases")
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('/')) return;
      e.preventDefault();
      navigate(href);
    };
    document.addEventListener('click', onClick);

    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // Wait for lazy route content before scrolling to a fragment.
  useEffect(() => {
    let frame = 0, timer = 0, observer;
    const id = location.hash.slice(1);
    if (!id) { window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    const scrollWhenReady = () => {
      const element = document.getElementById(id);
      if (!element) return false;
      observer?.disconnect();
      clearTimeout(timer);
      frame = requestAnimationFrame(() => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
      return true;
    };
    if (!scrollWhenReady()) {
      observer = new MutationObserver(scrollWhenReady);
      observer.observe(document.getElementById('root'), { childList: true, subtree: true });
      timer = setTimeout(() => observer.disconnect(), 5000);
    }
    return () => { observer?.disconnect(); clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [location.stamp]);

  return location;
}
