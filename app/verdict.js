// The "is it really a deal" signal. Three honest grades, each with the words
// the board shows next to the badge, so a shopper can see why it earned it.

export const VERDICTS = {
  "new-low": { label: "New low", blurb: "Lowest price seen for this item" },
  strong: { label: "Strong price", blurb: "A real cut, well under list" },
  routine: { label: "Routine sale", blurb: "A small cut — check before buying" },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.routine;
}
