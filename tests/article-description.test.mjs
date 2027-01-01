import test from 'node:test';
import assert from 'node:assert/strict';
import { articleDescription } from '../src/lib/article-description.ts';
import { readFileSync } from 'node:fs';
const base = { slug: 'public-opinion', title: 'A public title' };
test('existing explicit summaries retain priority and 160-character limit', () => {
  assert.equal(articleDescription({...base, abstract: 'abstract', caseSummary: 'case', policyOverview: 'policy'}), 'abstract');
  assert.equal(articleDescription({...base, abstract: ' ', caseSummary: 'case'}), 'case');
  assert.equal(articleDescription({...base, policyOverview: 'policy'}), 'policy');
  assert.equal(articleDescription({...base, abstract: 'x'.repeat(300)}).length, 160);
});
test('founding editorial receives a factual nonempty summary without reading body', () => {
  assert.match(articleDescription({...base, slug: 'founding-editorial'}), /primary-source-driven/);
  assert.ok(articleDescription({...base, slug: 'founding-editorial'}).length <= 160);
});
test('fallback for other public titles is nonempty and independent of body', () => {
  assert.match(articleDescription({...base, content: 'private body ignored'}), /A public title/);
  assert.ok(!articleDescription({...base, content: 'private body ignored'}).includes('private body'));
  assert.equal(articleDescription({...base, title: 'x'.repeat(250)}).length, 160);
});
test('metadata calls helper only after private, draft and embargo guards', () => {
  const page = readFileSync(new URL('../src/app/publications/[category]/[slug]/page.tsx', import.meta.url), 'utf8');
  assert.ok(page.indexOf('if (!article || article.private || article.draft) return {};') < page.indexOf('const descriptionText = articleDescription(article);'));
  assert.ok(page.indexOf('if (isEmbargoed) {') < page.indexOf('const descriptionText = articleDescription(article);'));
});
