import { content, type Case, type CaseKind } from '@/lib/content';
import { PortfolioChapter } from '@/components/PortfolioChapter/PortfolioChapter';
import { NordicAngels } from '@/components/NordicAngels/NordicAngels';

export function PortfolioNarrative() {
  const cases = content.portfolio.cases as readonly Case[];
  // Exited companies always close their chapter: live work first, exits last.
  const isExit = (c: Case) => c.status === 'Exit';
  const by = (...kinds: CaseKind[]) => {
    const list = cases.filter((c) => kinds.includes(c.kind));
    return [...list.filter((c) => !isExit(c)), ...list.filter(isExit)];
  };

  return (
    <>
      <PortfolioChapter index={1} label="Companies Founded" items={by('company')} />

      <PortfolioChapter index={2} label="Current Portfolio" items={by('portfolio')} />

      <NordicAngels />

      <PortfolioChapter
        index={3}
        label="Initiatives within Nordic Angels"
        items={by('initiative')}
      />

      {/* Early bets and exits share one quiet closing chapter — one pinned
          run instead of two short ones back to back. */}
      <PortfolioChapter
        index={4}
        label="Early Bets, Advisory & Exits"
        tone="quiet"
        items={by('bet', 'exit')}
      />
    </>
  );
}
