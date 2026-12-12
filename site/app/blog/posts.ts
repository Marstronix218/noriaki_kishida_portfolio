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
          'This is what I said 3 minutes and 50 seconds into the video I took for my Distributed Systems progress report. The whole video is 5 minutes long. I think I could have made quite a good impression if I had submitted only the first 4 minutes of the video.',
          'So, what exactly was working?',
          'For my semester project I made a distributed event log in Python based on Kafka. If you ask me what I ordered, I have no idea. Looking back at the commands I typed, I went to the trouble of paying for order-7 and even returning it without once mentioning what I bought.',
          'Each of these five events, including placing the order, is added to the end of a list called a log. I used the order number as the key so all five would go to the same part of the log, called a partition. As for order-7, it went to partition 0.',
        ],
        figure: {
          src: '/blog/kafka-in-python/before.png',
          width: 842, height: 455,
          alt: 'All three brokers are up. In the events:0 row, b1 has three records, b2 has five and the leader b3 has five.',
          caption: '11:56:41 p.m. Please look at the first row, events:0. The asterisk is under b3.',
        },
      },
      {
        paragraphs: [
          'To start with, I’ll introduce the three brokers. I named them b1, b2 and b3. Each one is a separate Python process and has its own copy of the list. And all three of them are on my MacBook. The one with the asterisk is the leader. I send my order to the leader, the leader sends copies to the other two, and when I want to know what happened to my order, I ask the leader again.',
          'You may wonder why b1 has only 3 records whereas b2 and b3 have 5 each. This is because I killed b1 right after I had the order shipped.',
          'In the video I typed “docker compose kill broker1”. So, of course I knew that b1 was dead. But how would the controller, which decides who becomes the leader, know that I had killed b1? All it knew was that it hadn’t received a message called a heartbeat from b1 for 2 seconds. Even if b1 were perfectly fine and I delayed its messages for 2 seconds, the controller would come to the same conclusion.',
          'Anyhow, b2 took over and I was able to have my order delivered. And this is what I said next.',
          '“But what if we also kill broker two?”',
          'So I killed b2 and tried returning my order. I had arranged for my program to give me an error if it couldn’t save at least 2 copies. And since I had just killed 2 out of the 3 brokers, it did exactly what I told it to do. I started b1 and b2 again, tried returning the order a second time and was able to read all 5 records from b3. This is where I said “Okay, cool.”',
          'I still had one more broker to kill.',
        ],
        figure: {
          src: '/blog/kafka-in-python/after.png',
          width: 842, height: 455,
          alt: 'Broker b3 is down. The asterisk has moved to b1 with three records, although b2 still has five.',
          caption: '11:57:17 p.m. The asterisk moved to b1. I got “placed”, “paid” and “shipped”.',
        },
      },
      {
        heading: 'What happened to the other two?',
        paragraphs: [
          'Actually, if you look at b2 in the second picture, it still says 5/5. What I mean by 5/5 is that it has 5 records on disk and has committed all 5 of them. So, even after I killed b3, there was one broker which knew that I had returned my order. I had a choice between b1 and b2 and somehow managed to choose the only one which didn’t know.',
          'I wrote in my progress report, “Failover just picks the first live replica, even if it’s behind, and a broker that restarts doesn’t fetch the records it missed while it was down.” As for why b1 was chosen, it was first on the list.',
          'In our class on time and communication we learned about the happens-before relation. Let me give you an example. Suppose I had asked if my order had been returned while I was still in the process of returning it. I don’t think I could have complained if the answer was still “delivered”. But I waited for the reply, read “returned” myself, killed b3 and then typed the next command. I can tell you which happened first even if you cover up the time in both pictures.',
          'So I should have been able to read what I had just written. This is called read-after-write consistency. What I got was a stale read.',
          'In our class on replication we also did a calculation for read and write quorums, W + R > N. N is the total number of copies, W is the number you write to and R is the number you read from. I think it’s much easier to understand if you actually try choosing the brokers. I wrote “returned” to b2 and b3. Now, out of b1, b2 and b3, please choose 2 without choosing either b2 or b3.',
          'Of course you can’t. Whichever 2 you choose, at least one has “returned”. You still have to decide which copy to believe. As for my program, I only asked the leader. So I had 2 + 1 = 3. I would have been very happy if the formula had said “greater than or equal to”.',
        ],
      },
      {
        heading: 'Would b1 have won a Raft election?',
        paragraphs: [
          'I’ve been calling the process of choosing a leader an election, although in my program nobody votes.',
          'In Scheffler’s class on consensus we learned about Raft. In my case, what the three brokers would have to agree on is what goes in each position in the log. For example, once they’ve committed “returned” at position 4, the next leader can’t use the same position for somebody else’s order. (I started counting from 0.)',
          'So, supposing we held a Raft election, who would vote for b1? First of all, b1 can vote for itself. As for b3, I killed it. Since b1 needs a majority, whether it gets elected or not depends entirely on b2.',
          'In Raft, each election starts a new numbered term. Before voting, b2 compares the term of the last entry in b1’s log with that of its own last entry. If the terms are the same, it compares how far the two logs go. Suppose b1 has the first 3 entries of b2’s log. Then b1’s last entry is either from an earlier term or from the same term but 2 entries behind. In either case, b2 won’t vote for b1.',
          'I find it quite interesting that the one broker I didn’t bother asking about my order was the very one whose permission b1 would have needed to become the leader.',
          'One of the guarantees of Raft is called leader completeness. Once a record is committed under Raft’s rules, every leader elected in a later term has that record.',
        ],
        reference: { label: 'Raft paper, sections 5.2 and 5.4', href: 'https://raft.github.io/raft.pdf' },
      },
      {
        heading: 'As for my program',
        paragraphs: [
          'So, how did I fix it? Before, the controller chose the first broker that was alive. Now it chooses the first live broker among the ones that are in sync. So, if you look at the second picture again, I would put the asterisk under b2. b2 would then send “delivered” and “returned” to b1, after which b1 could get back on the list.',
          'There was one more problem. Suppose b3 is the leader, b2 takes over and after a while b3 becomes the leader again. Now a message from b3 arrives asking b1 to copy a record. Which b3 sent it?',
          'Of course there’s only one b3. What I mean is, did it send the message the first time it was the leader or the second time? Every time the leader changes, the controller increases a number called the leader epoch. So even if the name is correct, b1 can tell from the number that the message is old and refuse it.',
          'Incidentally, I made 3 copies of the order and only one copy of the list I use to decide which of the 3 to believe. The controller keeps it in memory. So, if you’re going to try killing things in my program, please leave the controller alone.',
        ],
        reference: { label: 'How my controller chooses a leader', href: 'https://github.com/Marstronix218/kafka-in-python/blob/8ccbf8ad221bb657234f3bde96d6773f37937426/eventlog/controller.py#L96-L133' },
      },
      {
        heading: 'Try it yourself',
        paragraphs: [
          'If you have Git and Python 3.11 or later, you can copy the following into your terminal.',
          'In this test I allowed the last record to be saved on only one broker and restarted the other two first. The test checks that neither one becomes the leader and that I can read all 5 records once the last broker comes back. If you get an OK, the test passed.',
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
