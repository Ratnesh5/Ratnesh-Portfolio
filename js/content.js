import { sitePath } from './paths.js';
export const profile = {
  name: 'Ratnesh Ganesh Jhavar',
  firstName: 'Ratnesh',
  email: 'ratjhavar05@gmail.com',
  phone: '+91 9578820820',
  telephone: '+919578820820',
  github: 'https://github.com/Ratnesh5',
  linkedin: 'https://linkedin.com/in/ratnesh-jhavar05102005',
  contributions: 'https://github.com/ankidroid/Anki-Android/pulls?q=author%3ARatnesh5+is%3Amerged',
  playStore: 'https://play.google.com/store/apps/details?id=com.ichi2.anki',
  resume: sitePath('assets/ratnesh-jhavar-resume.pdf'),
  portrait: sitePath('assets/ratnesh-hoodie.webp'),
};

export const topics = [
  { name: 'Me', icon: 'smile', question: 'Who are you? I want to know more about you.' },
  { name: 'Projects', icon: 'case', question: 'What are your projects? What are you working on right now?' },
  { name: 'Skills', icon: 'layers', question: 'What are your skills? Give me a list of your soft and hard skills.' },
  { name: 'Open Source', icon: 'branch', question: 'What have you contributed to open source?' },
  { name: 'Hobby', icon: 'paddle', question: 'What are your hobbies?' },
];

export const projects = [
  { name: 'HerSafeWalk', type: 'Mobile & IoT', subtitle: 'Women’s safety mobile application', stack: ['Flutter', 'Android', 'IoT'], image: null,
    description: 'I’m developing a women’s safety app with real-time location tracking, SOS alerts and notifications for trusted contacts. I’m also integrating IoT hardware with the mobile app.',
    keywords: ['safety', 'women', 'sos', 'trusted contact', 'location tracking', 'iot hardware'] },
  { name: 'ExTrack', type: 'Full-stack web app', subtitle: 'Expense and debt manager', stack: ['React', 'Node.js', 'Express.js', 'MongoDB'], image: null,
    description: 'I built a dashboard to create, view, update and delete expenses, income and debts. It uses JWT authentication, protected routes and bcrypt password hashing. I deployed the app on Vercel and Render.',
    repo: 'https://github.com/Ratnesh5/Expense_Tracker', keywords: ['expense', 'debt', 'income', 'bcrypt', 'jwt'] },
  { name: 'Splitslip', type: 'Web application', subtitle: 'Bill settlement platform', stack: ['React', 'JavaScript', 'HTML', 'CSS'], image: null,
    description: 'I built an itemized bill-splitting app that tracks who paid for each item and who shared it. A greedy settlement algorithm works out the transfers needed to settle the balances. I deployed it on Vercel.',
    repo: 'https://github.com/Ratnesh5/Splitslip', keywords: ['bill', 'settlement', 'greedy', 'split slip', 'transfers'] },
  { name: 'Fest Architects', type: 'Full-stack platform', subtitle: 'College event management', stack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Clerk'], image: null,
    description: 'I built a platform where college clubs can create and manage fest events from start to finish. Clerk handles authentication, MongoDB stores the event data, and the app is deployed on Vercel.',
    repo: 'https://github.com/Ratnesh5/fest-architects', keywords: ['fest', 'event', 'college club', 'clerk'] },
];

export const skillGroups = [
  ['Android development', 'phone', ['Kotlin', 'Flutter', 'Activities', 'Fragments', 'XML layouts', 'On-device debugging']],
  ['Programming languages', 'code', ['Kotlin', 'C', 'C++', 'Python', 'SQL', 'JavaScript']],
  ['Web development', 'layers', ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'HTML', 'CSS']],
  ['Computer science', 'chip', ['Data structures & algorithms', 'Object-oriented programming', 'Operating systems', 'DBMS']],
  ['Tools & collaboration', 'case', ['Git', 'GitHub', 'GitHub Actions', 'Code review', 'Figma', 'Canva']],
];

export const education = [
  ['Indian Institute of Technology (BHU), Varanasi', 'B.Tech in Metallurgical Engineering', '2024–2028', 'CGPA 8.46'],
  ['Namo Rims International Jr. College', 'Higher Secondary Certificate (HSC)', '2024', '82.83%'],
  ['St. Teresa’s Convent Eng Med High School', 'Secondary School Certificate (SSC)', '2022', '96.00%'],
];

export const organizations = [
  {
    name: 'AnkiDroid', repo: 'ankidroid/Anki-Android', logo: 'ankidroid.png',
    purpose: 'AnkiDroid helps people learn with spaced-repetition flashcards on Android.',
    contribution: 'I’m an active member of the AnkiDroid community, with 20+ merged PRs. I fixed multi-finger gestures over links and buttons on study cards, and made AnkiDroid remember a custom study timer when someone switches it off and back on. I also added emulator test results to GitHub Actions so maintainers can see which tests passed, failed or were skipped.',
    links: [
      ['Study gestures · #22513', 'https://github.com/ankidroid/Anki-Android/pull/22513'],
      ['Study timer · #22815', 'https://github.com/ankidroid/Anki-Android/pull/22815'],
      ['Test reports · #22020', 'https://github.com/ankidroid/Anki-Android/pull/22020'],
      ['All my merged PRs', profile.contributions],
      ['Google Play', profile.playStore],
    ],
  },
  {
    name: 'Dart', repo: 'dart-lang/sdk', logo: 'dart.png',
    purpose: 'The Dart SDK includes the language’s compilers, core libraries and analysis tools.',
    contribution: 'I fixed a broken link in the analysis server’s Insights page. It was adding analysis_options.yaml to a path that already contained the filename. My change uses the parent directory so the link opens the correct configuration file. The Dart team merged it through Gerrit.',
    links: [
      ['SDK pull request · #64281', 'https://github.com/dart-lang/sdk/pull/64281'],
      ['Merged Gerrit review · 550060', 'https://dart-review.googlesource.com/c/sdk/+/550060'],
    ],
  },
  {
    name: 'Kiwix', repo: 'kiwix/kiwix-android', logo: 'kiwix.png',
    purpose: 'Kiwix lets people read downloaded resources such as Wikipedia offline using ZIM archives.',
    contribution: 'I migrated the Android app from the deprecated ThreeTenABP library to Java’s standard date and time API, keeping support for older Android devices. In a separate PR, I proposed checking that a ZIM archive has been fully copied before a move reports success. I added tests for empty, truncated and unknown-length files.',
    links: [
      ['Merged date migration · #5317', 'https://github.com/kiwix/kiwix-android/pull/5317'],
      ['Archive copy checks · #5333', 'https://github.com/kiwix/kiwix-android/pull/5333'],
    ],
  },
  {
    name: 'omegaUp', repo: 'omegaup/omegaup', logo: 'omegaup.png',
    purpose: 'omegaUp hosts programming contests and automatically evaluates contestants’ solutions.',
    contribution: 'I fixed a Vue chart bug where two charts on the same page could overwrite each other’s submission counts. I also added a composite database index for the query that lists the team groups a user administers. Both changes were merged.',
    links: [
      ['Independent chart data · #10187', 'https://github.com/omegaup/omegaup/pull/10187'],
      ['Team-group index · #10219', 'https://github.com/omegaup/omegaup/pull/10219'],
    ],
  },
];

export const hobbies = [
  {
    name: 'Table tennis', image: 'table-tennis.webp', width: 543, height: 832,
    alt: 'Ratnesh holding his table tennis paddle beside a trophy',
    text: 'I love playing table tennis and have competed at state level in Maharashtra. I represented IIT (BHU) at Spardha, our annual sports festival, in 2024, 2025 and 2026. I was runner-up at Spardha ’25 and also played for IIT (BHU) at Sangram ’25, IIT Roorkee’s annual sports festival.',
  },
  {
    name: 'Swimming', image: 'swimming.webp', width: 1100, height: 733,
    alt: 'Illustration of sunlit swimming lanes in an empty lap pool',
    text: 'Swimming is one of my favourite ways to unwind. A few lengths in the pool help me clear my head when I’m stressed. I also represented IIT (BHU) in swimming at Inter IIT ’26.',
  },
  {
    name: 'Travelling', image: 'travelling.webp', width: 1100, height: 825,
    alt: 'Ratnesh on a snowy mountain trail overlooking a range of peaks',
    text: 'I love travelling for the chance to explore somewhere new and meet people along the way.',
  },
];
export const contests = ['Codeforces Specialist with a peak rating of 1421 and 600+ problems solved.', 'Peak LeetCode rating of 1556 and 100+ problems solved.', 'Ranked 1750 out of 26,000+ participants in Codeforces Round 1090 (Div. 4).'];
