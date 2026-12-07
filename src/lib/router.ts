import { useCallback, useEffect, useState } from 'react';
import { IS_STATIC_MODE } from './assets';

export interface RouteState {
  pathname: string;
  search: string;
}

function parseRouteString(raw: string): RouteState {
  const cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  const withLeadingSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const [pathnamePart, searchPart] = withLeadingSlash.split('?');
  return {
    pathname: pathnamePart || '/',
    search: searchPart ? `?${searchPart}` : '',
  };
}

function readLocation(): RouteState {
  if (IS_STATIC_MODE) {
    const hash = window.location.hash;
    if (!hash || hash === '#') {
      return { pathname: '/', search: '' };
    }
    return parseRouteString(hash);
  }
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export function toHref(to: string): string {
  const normalized = to.startsWith('/') ? to : `/${to}`;
  return IS_STATIC_MODE ? `#${normalized}` : normalized;
}

export function replaceRouteUrl(to: string): void {
  const normalized = to.startsWith('/') ? to : `/${to}`;
  if (IS_STATIC_MODE) {
    window.history.replaceState({}, '', `#${normalized}`);
  } else {
    window.history.replaceState({}, '', normalized);
  }
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(readLocation);

  useEffect(() => {
    const onRouteChange = () => {
      setRoute(readLocation());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onRouteChange);
    if (IS_STATIC_MODE) {
      window.addEventListener('hashchange', onRouteChange);
    }
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      if (IS_STATIC_MODE) {
        window.removeEventListener('hashchange', onRouteChange);
      }
    };
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const parsed = parseRouteString(normalized);
    if (IS_STATIC_MODE) {
      const targetHash = `#${parsed.pathname}${parsed.search}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setRoute(parsed);
    } else {
      if (parsed.pathname !== window.location.pathname || parsed.search !== window.location.search) {
        window.history.pushState({}, '', `${parsed.pathname}${parsed.search}`);
        setRoute(parsed);
      }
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
