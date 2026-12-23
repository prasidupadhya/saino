import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode
} from 'react';

export type PageId = 'builder' | 'ask' | 'dictionary' | 'quiz' | 'sources';

export interface RouteState {
  base: string;
  page: PageId;
  search: string;
  /** Goes up when the page already open is picked again, so the quiz and Ask can start over. */
  visit?: number;
  /** This page was open and got picked again. */
  isAgain?: boolean;
}

const PAGE_TITLES: Record<PageId, string> = {
  builder: 'साइनो · Saino: Nepali Relation Builder',
  ask: 'साइनो · Saino: Ask What to Call Anyone in Nepali',
  dictionary: 'साइनो · Saino: Nepali Relation Dictionary',
  quiz: 'साइनो · Saino: Nepali Family Quiz',
  sources: 'साइनो · Saino: Sources'
};

const ROUTE_SUFFIX = /(?:^|\/)(index\.html|ask(?:\.html)?|dictionary(?:\.html)?|quiz(?:\.html)?|sources(?:\.html)?)\/?$/;

/**
 * What people type goes after the # in the address. Browsers keep that part to themselves, so a
 * question never reaches the server, not even when a link is opened or a page is refreshed.
 */
const isTyped = (page: PageId) => page === 'ask' || page === 'dictionary';
const TYPED = '#q=';

/** Parses any root or subpath URL into a base prefix and page id. Typed words join the search. */
export function parseRoute(pathname: string, search = '', hash = ''): RouteState {
  const route = parsePath(pathname, search);
  if (!isTyped(route.page) || !hash.startsWith(TYPED)) return route;
  const params = new URLSearchParams(search);
  params.set('q', new URLSearchParams(hash.slice(1)).get('q') ?? '');
  return { ...route, search: `?${params}` };
}

function parsePath(pathname: string, search: string): RouteState {
  const match = pathname.match(ROUTE_SUFFIX);
  if (match && match.index !== undefined) {
    const prefix = pathname.slice(0, match.index);
    const base = prefix.endsWith('/') ? prefix : `${prefix}/`;
    const segment = match[1]!;
    const name = segment.replace('.html', '');
    const page = name in PAGE_TITLES ? (name as PageId) : 'builder';
    return { base, page, search };
  }
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return { base: normalized || '/', page: 'builder', search };
}

/** Builds a clean extensionless path for a page, preserving any subpath base. */
export function buildHref(base: string, page: PageId, search = ''): string {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const path = page === 'builder' ? prefix : `${prefix}${page}`;
  const params = new URLSearchParams(search);
  const typed = isTyped(page) ? params.get('q') : null;
  if (typed === null) return `${path}${search}`;
  params.delete('q');
  const rest = params.toString();
  return `${path}${rest ? `?${rest}` : ''}${typed ? `#${new URLSearchParams({ q: typed })}` : ''}`;
}

interface NavigateOptions {
  scrollTop?: boolean;
  replace?: boolean;
  /** Picking the page already open starts it over, as a tab bar does. */
  restart?: boolean;
}

interface RouterContextValue {
  route: RouteState;
  navigate: (page: PageId, search?: string, options?: NavigateOptions) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readWindowRoute(): RouteState {
  if (typeof window === 'undefined') {
    return { base: '/', page: 'builder', search: '' };
  }
  return parseRoute(window.location.pathname, window.location.search, window.location.hash);
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteState>(readWindowRoute);

  // Clean legacy .html, trailing-slash and ?q= addresses (e.g. /quiz.html -> /quiz) without reloading.
  useEffect(() => {
    const canonical = buildHref(route.base, route.page, route.search);
    const { pathname, search, hash } = window.location;
    // A # that jumps to a part of the page stays.
    const jump = hash.startsWith(TYPED) || canonical.includes('#') ? '' : hash;
    if (`${canonical}${jump}` !== `${pathname}${search}${hash}`) {
      window.history.replaceState(null, '', `${canonical}${jump}`);
    }
  }, [route.base, route.page, route.search]);

  useEffect(() => {
    document.title = PAGE_TITLES[route.page];
  }, [route.page]);

  useEffect(() => {
    function handlePopState() {
      const next = readWindowRoute();
      setRoute((prev) =>
        prev.base === next.base && prev.page === next.page && prev.search === next.search
          ? prev
          : {
              ...next,
              // Opening another question's link in the same tab asks it, although the page is already open.
              visit: (prev.visit ?? 0) + (prev.page === 'ask' && next.page === 'ask' && next.search.includes('q=') ? 1 : 0)
            }
      );
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (page: PageId, search = '', options: NavigateOptions = {}) => {
      const { scrollTop = true, replace = false, restart = false } = options;
      const targetUrl = buildHref(route.base, page, search);
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (targetUrl !== currentUrl) {
        if (replace) {
          window.history.replaceState(null, '', targetUrl);
        } else {
          window.history.pushState(null, '', targetUrl);
        }
      } else if (restart) {
        window.history.replaceState(null, '', targetUrl);
      }
      setRoute((prev) => {
        const isAgain = restart && prev.page === page;
        if (!isAgain && prev.base === route.base && prev.page === page && prev.search === search) {
          return prev;
        }
        return { base: route.base, page, search, visit: (prev.visit ?? 0) + (isAgain ? 1 : 0), isAgain };
      });
      if (scrollTop) {
        window.scrollTo(0, 0);
      }
    },
    [route.base]
  );

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface RouteLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  page: PageId;
  search?: string;
}

export function RouteLink({ page, search = '', onClick, ...props }: RouteLinkProps) {
  const { route, navigate } = useRouter();
  const href = buildHref(route.base, page, search);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === '_blank'
    ) {
      return;
    }
    event.preventDefault();
    navigate(page, search, { restart: true });
  }

  return <a {...props} href={href} onClick={handleClick} />;
}
