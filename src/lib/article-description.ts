type PublicArticleSummary = {
  slug: string;
  title: string;
  abstract?: string;
  caseSummary?: string;
  policyOverview?: string;
};

/** Use only explicit publication summaries or a non-body fallback. Call after publication visibility checks. */
export function articleDescription(article: PublicArticleSummary): string {
  const summary = [article.abstract, article.caseSummary, article.policyOverview]
    .find(value => typeof value === 'string' && value.trim().length > 0);
  if (summary) return summary.trim().slice(0, 160);
  if (article.slug === 'founding-editorial') {
    return "Bhoomija Khanna introduces the National Legal Observatory's mission: independent, primary-source-driven analysis of India's courts, legislation and policy.";
  }
  return (article.title + ' — read the public publication from National Legal Observatory.').slice(0, 160);
}
