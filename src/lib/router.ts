import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  pathname: string;
  search: string;
}

function readLocation(): RouteState {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(readLocation);

  useEffect(() => {
    const onPopState = () => {
      setRoute(readLocation());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPath = targetUrl.pathname;
    const nextSearch = targetUrl.search;
    if (nextPath !== window.location.pathname || nextSearch !== window.location.search) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}`);
      setRoute({ pathname: nextPath, search: nextSearch });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return {
    pathname: route.pathname,
    search: route.search,
    searchParams: new URLSearchParams(route.search),
    navigate,
  };
}

export function setPageSeo(title: string, description: string): void {
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', description);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', title);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    ogDesc.setAttribute('content', description);
  }
}
