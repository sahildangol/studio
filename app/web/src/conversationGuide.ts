// Talking support for the onboarding call: how to open, move between topics, dig deeper,
// recover when you go blank, and close. The core questions still come from schema/intake.json;
// this file adds the human side around them, keyed by intake section id.

export interface SectionTalk {
  /** One natural line to move into this topic. */
  bridge: string;
  /** Follow-ups to go deeper once they answer. */
  digDeeper: string[];
  /** What to notice while they talk. */
  listenFor?: string;
}

export interface GuideMoment {
  title: string;
  lines: string[];
}

export const BEFORE_CALL: string[] = [
  'Open their Facebook, Instagram or TikTok for two minutes. Pick one post you genuinely liked and one thing you would change.',
  'Know your price range from the Calculator, but don’t lead with it.',
  'Have this guide and a blank note open. Write their words, not your summary.',
  'Your goal for the call: understand them well enough to make the first reel without guessing.',
];

export const OPENING: GuideMoment = {
  title: 'Open the call',
  lines: [
    'Namaste! Thanks for making the time. Is now still good for you?',
    'Before we start, how has your week been? Busy with the market?',
    'I looked at your page before the call. I liked [the post you picked]. What made you post that one?',
    'Here’s my plan for today: I’ll ask about your business and your viewers, then how you want to sound, and we’ll finish with next steps. About 20 to 30 minutes. Sound okay?',
  ],
};

export const SECTION_TALK: Record<string, SectionTalk> = {
  business: {
    bridge: 'Let’s start with you. In your own words, what do you do and who do you do it for?',
    digDeeper: [
      'How did the company start? What’s the story you tell new customers?',
      'What do customers usually misunderstand about what you offer?',
      'What makes you different from the others in your space?',
      'What does a good month look like for you right now?',
    ],
    listenFor: 'Phrases they repeat, and the story they are proud of. Those become hooks.',
  },
  audience: {
    bridge: 'Now picture the person you most want to watch these videos.',
    digDeeper: [
      'How old are they, roughly? Students, salaried, business owners, retired?',
      'What questions do they ask you again and again?',
      'What stops them from taking the next step today? Fear, confusion, trust?',
      'Where do they watch: Facebook, TikTok, YouTube Shorts?',
    ],
    listenFor: 'Real questions customers ask. Each one is a ready-made reel topic.',
  },
  voice: {
    bridge: 'Let’s talk about how the videos should feel when someone watches them.',
    digDeeper: [
      'If your brand were a person, how would they talk? A teacher, a friend, an expert?',
      'Is there a creator or page whose style you like? What do you like about it?',
      'How serious should we be? Is a little humour okay?',
      'Who will be on camera? Are they comfortable, or should we keep it short and simple?',
    ],
    listenFor: 'Words like "trust", "simple" or "premium". Write them down exactly.',
  },
  content: {
    bridge: 'Now the content itself: what we say, and what we must never say.',
    digDeeper: [
      'Which topics have worked for you before? Which flopped?',
      'Is there a product, offer or event coming up that we should plan around?',
      'Does anyone need to check figures and claims before we post?',
      'Have you ever had trouble with a post? What happened?',
    ],
    listenFor: 'Compliance worries. Note who signs off and how strict they are.',
  },
  look: {
    bridge: 'A quick one on the look, so every frame feels like yours.',
    digDeeper: [
      'Are there colours or fonts you always use, or want to avoid?',
      'Do you have past videos or designs you love? Could you share them?',
      'Should the logo appear on every reel, or only at the end?',
    ],
  },
  delivery: {
    bridge: 'Let’s sort out how the videos get to you and onto your pages.',
    digDeeper: [
      'Which days and times do you usually post?',
      'Do you also want versions for YouTube or other platforms?',
      'How do you prefer to receive files: Drive, WhatsApp, email?',
    ],
  },
  approvals: {
    bridge: 'Last part: how we work together day to day, so nothing gets stuck.',
    digDeeper: [
      'How fast can you usually review a script? Same day, or a couple of days?',
      'If you’re busy, who else can approve?',
      'How would you like updates from me: one weekly message, or as things happen?',
    ],
    listenFor: 'Who really decides. If it’s someone not on the call, plan how to reach them.',
  },
};

export const IF_BLANK: GuideMoment = {
  title: 'If you go blank',
  lines: [
    '"That’s interesting. Tell me more about that."',
    '"Can you give me an example?"',
    '"So if I heard you right, … Is that correct?" (Repeat back their last point.)',
    '"Let me just note that down." (Take a breath and look at the next section.)',
    '"What’s the one thing you’d want people to remember after a video?"',
    'Silence is fine. Count to three before you speak. People often add the best detail then.',
  ],
};

export const TRICKY: GuideMoment[] = [
  {
    title: '"How much does it cost?" (asked early)',
    lines: [
      '"Good question. It depends on how many reels a month and how much we handle. Can I ask a few things first so I give you a real number, not a guess?"',
      'If they push: share the range from the Calculator and say you’ll confirm it in a proposal.',
    ],
  },
  {
    title: '"We tried videos before. It didn’t work."',
    lines: [
      '"I hear that a lot. What did you try, and what did you expect to happen?"',
      'Listen for the real problem: no consistency, generic scripts, wrong audience. Then explain how this time is different.',
    ],
  },
  {
    title: '"I need to check with my boss or partner."',
    lines: [
      '"Of course. What will they want to know? I can put it in a short summary for them."',
      'Ask if a quick call with them makes sense.',
    ],
  },
  {
    title: '"Just send me a proposal."',
    lines: [
      '"Happy to. So it fits, can I check two things first?" Then ask about reels per month and who approves.',
      'Agree on when you’ll follow up: "I’ll send it by [day]. Can we talk on [day] to go through it?"',
    ],
  },
  {
    title: 'You don’t know the answer',
    lines: ['"Good question. Let me check and get back to you by tomorrow." Write it down, then actually do it.'],
  },
];

export const CLOSING: GuideMoment = {
  title: 'Close the call',
  lines: [
    'Summarise in three lines: who they want to reach, how they want to sound, what the first videos should push.',
    '"Did I miss anything important?"',
    'Agree on next steps out loud: what you send, what they send (logo, links, approver number) and by when.',
    '"Thanks, this was really helpful. I’ll message you on WhatsApp today with a short recap."',
  ],
};
