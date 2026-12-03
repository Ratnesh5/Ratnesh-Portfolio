import { sitePath } from './paths.js';
import { profile, projects, topics, education, skillGroups, organizations, hobbies, contests } from './content.js';
import { icon } from './icons.js';

export const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
const external = (url, label) => `<a href="${escapeText(url)}" target="_blank" rel="noopener noreferrer">${escapeText(label)}</a>`;
const tags = values => `<div class="tags">${values.map(s => `<span>${escapeText(s)}</span>`).join('')}</div>`;
export const resumeLink = (label = 'Download résumé') => `<a href="${profile.resume}" download="Ratnesh-Jhavar-Resume.pdf">${label}</a>`;
const edu = () => `<h2>Education</h2><dl class="timeline">${education.map(([place, degree, dates, grade]) => `<div><dt>${place}</dt><dd>${degree}</dd><dd class="muted">${dates} · ${grade}</dd></div>`).join('')}</dl>`;
function organizationCard(org) {
  return `<section class="org-card">
    <header><img src="${sitePath('assets/' + org.logo)}" width="52" height="52" alt="">
      <div><h3>${org.name}</h3><span class="muted">${org.repo}</span></div></header>
    <p>${org.purpose}</p><p>${org.contribution}</p>
    <div class="links">${org.links.map(([label,url])=>external(url,label)).join('')}</div>
  </section>`;
}
const openSource = () => `<h2>Open Source</h2>
  <p>I’ve had <strong>30+ pull requests merged overall</strong>. My contributions range from making flashcards easier to study on Android to fixing the tools developers use to diagnose problems. Here are four projects I’ve worked on.</p>
  ${organizations.map(organizationCard).join('')}`;
const me = () => `
  <div class="intro-profile">
    <img class="intro-photo" src="${profile.portrait}" width="800" height="800"
      alt="Ratnesh Jhavar in a black hoodie">
    <div class="intro-copy">
      <h2>Ratnesh Jhavar</h2>
      <p class="intro-meta">B.Tech student <span aria-hidden="true">·</span> IIT (BHU) Varanasi</p>
      <p>Hey 👋<br>I’m Ratnesh Jhavar, a full-stack and Android developer. I’m an active open-source contributor and a competitive programmer.</p>
      ${tags(['AI', 'Developer', 'Sport', 'Programmer'])}
    </div>
  </div>
  <p class="intro-bio">I’m a pre-final-year undergraduate at IIT (BHU) Varanasi. I build full-stack web apps with the MERN stack and Android apps in Kotlin. I contribute to AnkiDroid and enjoy competitive programming. Away from the keyboard, I love playing table tennis and going swimming.</p>`;
const skills = () => `<h2 class="large">Skills &amp; Expertise</h2>${skillGroups.map(([title, svg, values]) => `<section class="skill-group"><h3>${icon(svg)} ${title}</h3>${tags(values)}</section>`).join('')}`;
function hobbyCard(hobby) {
  return `<section class="hobby-card">
    <img src="${sitePath('assets/' + hobby.image)}" width="${hobby.width}" height="${hobby.height}" alt="${hobby.alt}" decoding="async">
    <div><h3>${hobby.name}</h3><p>${hobby.text}</p></div>
  </section>`;
}
const hobby = () => `<h2>My hobbies</h2>${hobbies.map(hobbyCard).join('')}`;
const achievements = () => `<h2>Achievements</h2><p>${hobbies[0].text}</p><h3>Competitive programming</h3><ul>${contests.map(s=>`<li>${s}</li>`).join('')}</ul>`;
const contact = () => `<div class="contact-panel"><div><h2>Contacts</h2><span>Ratnesh Jhavar</span></div><a class="email" href="mailto:${profile.email}">${profile.email}</a><div class="links">${external(profile.linkedin, 'LinkedIn')} ${external(profile.github, 'GitHub')} <a href="tel:${profile.telephone}">${profile.phone}</a></div></div><p>You can reach me by email or connect with me on LinkedIn.</p>`;

export function projectDetail(p) {
  return `<span class="muted">${p.type}</span><h2 id="dialog-title">${p.name}</h2><p class="detail-subtitle">${p.subtitle}</p>${p.image ? `<img class="detail-image" src="${p.image}" alt="${p.name} application screenshot">` : ''}<p>${p.description}</p>${tags(p.stack)}${p.repo ? `<p>${external(p.repo,'View repository on GitHub')}</p>` : ''}`;
}
const projectCards = () => `<h2>My Projects</h2><div class="carousel"><div class="rail" aria-label="Projects">${projects.map((p,i)=>`<button class="project-card project-${i}" data-project="${i}">${p.image ? `<img src="${p.image}" alt="">` : ''}<span>${p.type}</span><strong>${p.name}</strong></button>`).join('')}</div><div class="rail-controls"><button data-slide="-1" aria-label="Previous projects" disabled>${icon('arrow',20)}</button><button data-slide="1" aria-label="Next projects">${icon('arrow',20)}</button></div></div><p>I’m developing HerSafeWalk for Android. My web projects cover expense tracking, shared bills and college event management.</p>`;
const primary = { Me: me, Projects: projectCards, Skills: skills, 'Open Source': openSource, Hobby: hobby };
const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9+#]+/g,' ').trim();

// Answer from the owner's supplied content and linked contributions.
export function answer(question, previousProject) {
  const q = normalize(question);
  const topic = topics.find(t=>normalize(t.question) === q || normalize(t.name) === q);
  if (topic) return { html: primary[topic.name]() };
  const namedOrgs = organizations.filter(org=>q.split(' ').includes(org.name.toLowerCase()));
  if (namedOrgs.length) return {html: namedOrgs.map(organizationCard).join('')};
  const mentioned = projects.filter(p => q.includes(normalize(p.name)) || p.keywords.some(k => q.includes(k)));
  if (!mentioned.length && previousProject && /\b(it|its|that app|this project|that project|the repo|the stack)\b/.test(q)) {
    const prior = projects.find(p=>p.name===previousProject);
    if (prior) mentioned.push(prior);
  }
  if (!mentioned.length && /\b(projects?|apps?|applications?)\b/.test(q)) {
    const technologies = [...new Set(projects.flatMap(p=>p.stack))];
    const requested = technologies.filter(t=>q.includes(normalize(t)));
    if (requested.length) mentioned.push(...projects.filter(p=>requested.every(t=>p.stack.includes(t))));
    if (requested.length && !mentioned.length) return {html:'<p>My résumé doesn’t list a project using that combination of technologies.</p>'};
  }
  if (mentioned.length) return {project: mentioned.at(-1).name, html: mentioned.map(p=>`<section class="project-answer">${projectDetail(p).replace(' id="dialog-title"', '')}</section>`).join('')};
  if (/\b(resume|cv|download)\b/.test(q)) return {html:`<h2>My résumé</h2><p>${resumeLink('Download my résumé (PDF)')}</p>`};
  if (/\b(internships?|certificat\w*|salary|age|birthday)\b/.test(q)) return {html:`<p>My résumé doesn’t include that information. You can ask me directly at <a href="mailto:${profile.email}">${profile.email}</a>.</p>`};
  const sections = [];
  if (/\b(email|phone|telephone|social|contact|linkedin|github|repos?|repositories|reach|connect|hire|hiring|call)\b/.test(q)) sections.push(contact);
  if (/\b(education|graduat\w*|study|studying|college|school|degree|cgpa|gpa|grades?|iit|academic\w*|university|branch|major)\b/.test(q)) sections.push(edu);
  if (/\b(anki\w*|experience|contribut\w*|pull requests?|prs|open source|work history|android developer|code review)\b/.test(q)) sections.push(openSource);
  if (/\b(projects?|portfolio|applications?|built|building|working on|developing|apps?)\b/.test(q)) sections.push(projectCards);
  if (/\b(skill\w*|tools?|technolog\w*|tech stack|languages?|know|frameworks?|kotlin|flutter|react|python|javascript|sql|figma|canva|android|proficient|proficiency)\b/.test(q)) sections.push(skills);
  if (/\b(fun|hobb\w*|sport\w*|tennis|swim\w*|travel\w*|spardha|sangram|pastimes?)\b/.test(q)) sections.push(hobby);
  if (/\b(contest\w*|codeforces|leetcode|competit\w*|achieve\w*|rating|rank)\b/.test(q)) sections.push(achievements);
  if (!sections.length && /\b(me|who|background|about|yourself|ratnesh|introduce|introduction|hello|hi|hey|summary|bio)\b/.test(q)) sections.push(me);
  if (sections.length) return { html: sections.map(section=>section()).join('') };
  return { html: '<p>I don’t have a résumé-backed answer to that question. Try a project name, ask about my AnkiDroid contributions, or choose a topic below.</p>' };
}
