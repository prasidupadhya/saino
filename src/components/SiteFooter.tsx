import { BackToTop } from './BackToTop.tsx';
import { RouteLink, useRouter } from '../router.tsx';
import { parseUrlState, serializeUrlState } from '../utils/urlState.ts';

export function SiteFooter() {
  const { route } = useRouter();
  const { speaker } = parseUrlState(route.search).state;

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>
          Saino covers standard Khas-Nepali usage. Household words vary by family and region. Words
          come from public references. What you type stays in your browser.
        </p>
        <RouteLink
          page="sources"
          search={serializeUrlState({ speaker, chain: [], answers: {} })}
          aria-current={route.page === 'sources' ? 'page' : undefined}
        >
          Sources
        </RouteLink>
      </div>
      <BackToTop />
    </footer>
  );
}
