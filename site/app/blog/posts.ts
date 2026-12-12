type BlogPost = {
  slug: string;
  title: string;
  publishedOn: string; // YYYY-MM-DD
  summary: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    figure?: { src: string; alt: string; caption: string; width: number; height: number };
  }[];
  command?: string;
  related?: { label: string; href: string };
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'kafka-in-python',
    title: 'What happened to order-7?',
    publishedOn: '2026-12-12',
    summary: 'I placed an order, paid for it, had it shipped and delivered, and finally returned it. According to my program, it was still being shipped.',
    sections: [
      {
        paragraphs: [
          '“Okay, cool. Now it’s working.”',
          'This is what I said 3 minutes and 50 seconds into the video I took for my Distributed Systems progress report. The whole video is 5 minutes long. Apparently, I should have ended it a minute earlier.',
          'Let me show you the part where it was working.',
        ],
        figure: {
          src: '/blog/kafka-in-python/before.png',
          width: 842, height: 455,
          alt: 'All three brokers are up. In the events:0 row, b1 has three records, b2 has five and the leader b3 has five.',
          caption: '11:56:41 p.m. The asterisk indicates the leader. Please take a look at the first row, events:0.',
        },
      },
      {
        heading: 'Why are there three columns for one order?',
        paragraphs: [
          'For my semester project I made a Kafka-inspired event log in Python. I have three servers called brokers. I named them b1, b2 and b3. Incidentally, all three are running on my MacBook.',
          'In my notes for the class on distributed event streaming, I used the example of taking attendance. Suppose I’m marked absent and ten minutes later my professor corrects it to present. I would very much appreciate it if the two were recorded in this order.',
          'I can divide the attendance list into several smaller lists called partitions. If I use my student ID as the key, both entries go to the same partition, where I can read them in the order they were written. In the video I used order-7 instead of my student ID. All five entries went to partition 0.',
          'As for the three columns, each broker keeps a copy of that list. One of them, called the leader, takes the new entries and sends them to the other two. To see what the cluster is doing, I wrote a status command. The 5/5 under b3 means it has five records on disk and all five are committed, so I can read them.',
          'You may have noticed that b1 only has three. I killed it right after “shipped”.',
        ],
      },
      {
        heading: '“But what if we also kill broker two?”',
        paragraphs: [
          'Brokers send heartbeats to the controller. If one goes quiet for 2 seconds, the controller marks it dead and points clients at another replica. In the recording, b2 took over from b1, and I was able to write “delivered”. Then I killed b2 as well and tried returning the order.',
          'I had set the number of copies required for a successful write to two. As you can probably tell, I was short by one. I got an error.',
          'So I started b1 and b2 again and tried returning the order once more. This time it worked. I read all five events from b3. This is where I said “Okay, cool.”',
          'Now let me kill b3.',
        ],
        figure: {
          src: '/blog/kafka-in-python/after.png',
          width: 842, height: 455,
          alt: 'Broker b3 is down. The asterisk has moved to b1 with three records, although b2 still has five.',
          caption: '11:57:17 p.m. I asked for the same order again and got “placed”, “paid” and “shipped”.',
        },
      },
      {
        heading: 'Where did “delivered” and “returned” go?',
        paragraphs: [
          'Actually, they were right next to the asterisk. Look at b2. It still says 5/5.',
          'In my progress report I wrote, “Failover just picks the first live replica, even if it’s behind, and a broker that restarts doesn’t fetch the records it missed while it was down.” b1 was first on the list. I had two brokers to choose from and I managed to pick the wrong one.',
          'In our class on replication we learned about read-after-write consistency. If I successfully write “returned” and immediately ask what happened to my order, I should be able to read “returned”. We also did a calculation for read and write quorums. If I write to two out of three computers and read from two, at least one computer has to be in both groups.',
          'I wrote to b2 and b3. Which two did I read from? I only read from b1.',
          'Since I always read from the leader, I changed the way the controller elects one. It now keeps track of which replicas are in sync. A broker that missed a write has to catch up before it can become the leader again. So in the second picture, b2 would take over and send the two missing records to b1.',
          'What if I kill b2 before it has a chance to send the two records? I get “no in-sync replica is alive”. I’m quite satisfied with this error. I’ve already returned the order once and I don’t intend to return it again.',
        ],
      },
      {
        heading: 'Try it yourself',
        paragraphs: [
          'You’ll need Git and Python 3.11 or later. Paste the following into a terminal. There’s nothing else to install.',
          'In this test I went a little further than I did in the video. I allowed the last record to be saved on just one broker. I then restarted the other two first. The test checks that neither one becomes the leader, and that I can read all five records once the last broker comes back. If you see OK, it worked.',
        ],
      },
    ],
    command: [
      'git clone https://github.com/Marstronix218/kafka-in-python.git',
      'cd kafka-in-python',
      'python3 -m unittest discover -s tests -k test_partition_stays_offline -v',
    ].join('\n'),
    related: { label: 'GitHub repo', href: 'https://github.com/Marstronix218/kafka-in-python' },
  },
  {
    slug: 'how-knov-checks-for-missed-revenue',
    title: 'How knov checks for missed revenue',
    publishedOn: '2026-09-06',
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
