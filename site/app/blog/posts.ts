type BlogPost = {
  slug: string;
  title: string;
  publishedOn: string; // YYYY-MM-DD
  summary: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    reference?: { label: string; href: string };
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
          'Let me explain the first row. The five things I did to order-7 were recorded in a list called a log. I used the order number as the key, so all five went to the same partition, events:0. Each broker keeps its own copy of that partition.',
          'The broker with the asterisk is the leader. When I send it a record, it writes it down and sends a copy to the others. I also ask the leader when I want to read something. The 5/5 under b3 means it has five records on disk and all five are committed.',
          'You may have noticed that b1 only has three. I killed it right after “shipped”.',
        ],
      },
      {
        heading: '“But what if we also kill broker two?”',
        paragraphs: [
          'As the person who typed “docker compose kill”, I knew that b1 was dead. Come to think of it, how would the controller know that I had killed it?',
          'All it knew was that it hadn’t received a heartbeat from b1 for two seconds. I could have gotten the same result by delaying the messages. This is the problem with using a timeout to detect a failure. I still have to decide whether to wait another second or have somebody else take over.',
          'In the video b2 took over, and I was able to write “delivered”. Then I killed b2 as well and tried returning the order.',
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
          'In our class on time and communication we learned about the happens-before relation. I received the reply for “returned”, killed b3 and then asked for the records again. I know which came first because I waited for the reply before typing the next command. I could have taken the clocks out of both pictures.',
          'So the write had finished before the new read even started. If I had read-after-write consistency, I’d have seen “returned”. Instead I got a stale read. The last two records were still there on b2.',
        ],
      },
      {
        heading: 'Two out of three',
        paragraphs: [
          'In our class on replication, we did a calculation for read and write quorums. Out of three brokers, choose any two to write to. Now try choosing two to read from without picking either of the ones you just chose.',
          'You can’t. We wrote this as W + R > N. Here W and R are the numbers of replicas involved in a write and a read, and N is the total number of replicas. The overlap gives you a chance to find the latest write. You still need a rule for deciding which version to use.',
          'I had written “returned” to b2 and b3. How many brokers did I read from? One. So I got 2 + 1 = 3. I was short by one again.',
          'I could have asked two brokers every time I wanted to read something. I wanted to keep asking just the leader. So I had to be a little more particular about who could become one.',
        ],
      },
      {
        heading: 'Would b1 have won a Raft election?',
        paragraphs: [
          'In Scheffler’s class on consensus, we went over Raft. The servers have to agree on what goes in each position in the log, even if the leader changes halfway through. For instance, once they’ve committed “returned” at position 4, the next leader can’t give position 4 to another order. (I started counting from 0.)',
          'Suppose my three brokers were running Raft. Assume b1 has the first three entries of b2’s five-entry log. To become the leader, b1 needs a majority, or two votes. It can vote for itself. With b3 down, there’s only one broker left to ask.',
          'Would b2 vote for b1? Each election in Raft starts a new numbered term. A voter first compares the terms in which the two logs’ last entries were written. If those terms are the same, it compares the positions of the last entries. In our case b1 is missing the end of b2’s log. Either its last entry is from an earlier term, or it’s from the same term and ends two entries earlier. b2 turns it down.',
          'So the very broker I neglected to ask in my program is the one whose vote b1 would have needed.',
          'The guarantee is called leader completeness. Once an entry is committed under Raft’s rules, every leader elected in a later term has that entry. In my week 8 program, I called the process of choosing a leader an election as well. Actually, if you look at the code, nobody votes.',
        ],
        reference: { label: 'Raft paper, sections 5.2 and 5.4', href: 'https://raft.github.io/raft.pdf' },
      },
      {
        heading: 'Who gets the asterisk now?',
        paragraphs: [
          'I kept my one controller and changed the list it chooses from. For each partition it now tracks which replicas are in sync. If b1 misses a write, it has to catch up before it gets back on the list. Given the two copies in the second picture, the controller would now pick b2. If b2 also went down before b1 caught up, I’d get “no in-sync replica is alive”.',
          'There’s one more thing. Suppose b3 was just slow and a message it sent as leader finally arrives. Each time the controller picks a new leader it increases a number called the leader epoch. The other brokers check the sender and the epoch before accepting a replication request. A message from b3’s previous turn gets rejected, even if b3 has since become the leader again.',
          'As for the controller itself, I’ve conveniently assumed it keeps running. It remembers the list and the epochs in memory. Restart it and it forgets both. I made three copies of the order and exactly one copy of the information I use to decide which of the three to believe.',
        ],
        reference: { label: 'How my controller chooses a leader', href: 'https://github.com/Marstronix218/kafka-in-python/blob/8ccbf8ad221bb657234f3bde96d6773f37937426/eventlog/controller.py#L96-L133' },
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
