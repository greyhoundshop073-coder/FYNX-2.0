import { renderToStaticMarkup } from 'react-dom/server';
import { it } from 'vitest';
import { AppShell } from '../src/App';
it('dump', () => {
  const html = renderToStaticMarkup(<AppShell initialTab="discover" />);
  const tags = html.match(/<[^>]*role="tab"[^>]*>/g) ?? [];
  console.log(tags.join('\n'));
});
