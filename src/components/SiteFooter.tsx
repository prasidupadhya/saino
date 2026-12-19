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
          are drafted from public references and awaiting review by Nepali speakers.
        </p>
        <RouteLink
          page="sources"
          search={serializeUrlState({ speaker, chain: [], answers: {} })}
          aria-current={route.page === 'sources' ? 'page' : undefined}
        >
          Sources
        </RouteLink>
      </div>
    </footer>
  );
}
