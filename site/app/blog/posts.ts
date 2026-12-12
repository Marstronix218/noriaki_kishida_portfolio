type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; paragraphs: string[] }[];
  related?: { label: string; href: string };
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-knov-checks-for-missed-revenue',
    title: 'How knov checks for missed revenue',
    summary: 'How a local-first app uses contracts, messages, and work records to decide when to flag a billing problem.',
    sections: [
      {
        heading: 'Start with the agreement',
        paragraphs: [
          'Imagine a client asks for a third dashboard in Slack when the contract covers two. The extra request alone tells you little. Before flagging a possible scope change, knov needs the agreement, the explicit request, and a record of the work that answered it. Each finding links back to that evidence so the owner can inspect the chain.',
        ],
      },
      {
        heading: 'Define when to ask',
        paragraphs: [
          'A signed-off milestone without a matching invoice can point to a billing gap. It can also mean the invoice lives in a source knov has never seen. The rule flags the milestone for billing verification and asks the owner when the billing status is unclear. Any unverified amount stays unknown.',
          'These checks run as deterministic rules in the Rust core and read from the local SQLite store. Given the same evidence, the rules produce the same result. The owner can also see which evidence would resolve an open question.',
        ],
      },
      {
        heading: 'Make the next step reviewable',
        paragraphs: [
          'Once the owner confirms the details, knov can prepare an editable draft, such as a change order. The owner gets to review the proposed action and decide what to do with it. Money actually received is tracked separately, so a useful alert and a completed outcome each have their own record.',
        ],
      },
    ],
    related: { label: 'Read the full knov case study', href: '/#case-study' },
  },
];
