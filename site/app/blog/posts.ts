import type { ComponentType } from 'react';
import BrokerRestart from './broker-restart';

type BlogPost = {
  slug: string;
  title: string;
  publishedOn: string; // YYYY-MM-DD
  summary: string;
  sections: { heading: string; paragraphs: string[]; figure?: ComponentType }[];
  command?: string;
  related?: { label: string; href: string };
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'kafka-in-python',
    title: 'I restarted the wrong two brokers',
    publishedOn: '2026-12-12',
    summary: 'For my Distributed Systems class, I made a distributed event log in Python based on Kafka. One of my tests passes if I start two of the three brokers and still can’t read a single record.',
    sections: [
      {
        heading: 'Why would I want this test to pass?',
        paragraphs: [
          'Let me go back to the eighth week of the semester. For my progress report I recorded a video of myself killing one of the three brokers, which are the processes that store the records. Within two seconds, another one took over and I could read both the old and the new records. So far so good.',
          'If I had ended the video here, I think I could have made quite a good impression.',
          'This is what I wrote in my progress report. “Failover just picks the first live replica, even if it’s behind, and a broker that restarts doesn’t fetch the records it missed while it was down. At the end of the demo I show that this combination can lose acknowledged records. That’s the next thing I’m fixing.”',
        ],
      },
      {
        heading: 'Let me kill all three this time',
        paragraphs: [
          'Suppose you order a book. “Order placed”, “shipped” and “delivered” are three events. If I use your order number as the key, my program sends all three events to the same list, called a partition. I call this list a log because I keep adding to the end of it. I can go back and read all the events in the order in which they were written.',
          'As for the brokers, they’re just three Python processes running on my laptop. Each has its own copy of the log. For each partition, one broker takes the writes and sends them to the other two. This broker is called the leader.',
          'Now let me show you what happens in one of my tests. To make it simple, there’s only one partition and the records are numbered from 0 to 4.',
          'I write 0 and 1 and kill the first broker. I write 2 and 3 and kill the second one. I write 4 and kill the third one.',
          'I left out one thing. My program usually requires at least two brokers to be in sync before it will tell you that it saved a record. For 4, I purposely lowered this number to one (acks=1). I wanted to see what would happen if the only broker that had 4 went down.',
        ],
        figure: BrokerRestart,
      },
      {
        heading: 'Which two?',
        paragraphs: [
          'If I start the first and the second brokers, I have two working brokers. I have two copies each of 0 and 1, and one each of 2 and 3. As for 4, I have none.',
          'In week 8, the controller, which decides who becomes the next leader, would simply choose the first live replica. If it chose the first broker, I couldn’t even read 2 and 3, although they were right there on the second one.',
          'So, why don’t I just choose the one with the longest log? Well, supposing I did, how would I find out that I was missing 4?',
          'Every so often each broker sends the controller a message called a heartbeat. I can have the second broker send me as many heartbeats as I want and I still won’t know whether it has 4. All I know is that it’s answering me.',
        ],
      },
      {
        heading: 'What I changed after week 8',
        paragraphs: [
          'I decided to keep track of who missed 4 while I was writing it. For each partition, the controller keeps a list of the brokers that are in sync. If the leader fails to copy a record to another broker, it asks the controller to take that broker off the list. Only a broker still on the list can become the next leader. By the time I got a reply for 4, the third broker was the only one on it.',
          'This is where I had to choose between consistency and availability. Suppose 3 was “shipped” and 4 was “delivered”. If I let the second broker take over, you could be holding the book in your hand and the last thing you’d see on the order page would be “shipped”. I decided to give you an error instead. In the test I actually check for the words “no in-sync replica is alive”.',
          'Once I start the third broker, it takes over and sends 2, 3 and 4 to the first one, and just 4 to the second one. Now I can read all five records. The test checks that each broker has saved and committed record 4.',
          'Incidentally, there’s one process I haven’t killed in this test. The controller keeps this list in memory. If I restart the controller, it forgets the list. So, if you want to try killing things in my program, please leave the controller alone.',
        ],
      },
      {
        heading: 'Try it yourself',
        paragraphs: [
          'After cloning the repository, run the following command from the project folder with Python 3.11 or later. It will start the four processes for you. If everything goes wrong in the order I described above, you should get an OK.',
        ],
      },
    ],
    command: 'python3 -m unittest discover -s tests -k test_partition_stays_offline -v',
    related: { label: 'Code, tests and demo video on GitHub', href: 'https://github.com/Marstronix218/kafka-in-python' },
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
