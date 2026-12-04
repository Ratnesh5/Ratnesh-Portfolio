import { sitePath } from './paths.js';
import { profile, topics, projects } from './content.js';
import { icon } from './icons.js';
import { answer, escapeText, projectDetail, resumeLink } from './answers.js';
import { attachCursor } from './cursor.js';
import { smileyMarkup, attachSmiley } from './smiley.js';

const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
const dialogBody = document.getElementById('dialog-body');
const chatPath = sitePath('chat/');
const isChat = () => [chatPath, chatPath.slice(0, -1), chatPath + 'index.html'].includes(location.pathname);
let turns = [];
let quickOpen = true;
let extraOpen = false;
let previousProject;
let detachCursor;
let detachSmiley;
const extras = ['Where do you study?', 'Tell me about AnkiDroid.', 'What are your achievements?', 'How can I contact you?', 'Can I download your résumé?'];
const avatar = smileyMarkup;
const topLink = () => resumeLink(`<img src="${sitePath('assets/document.svg')}" width="24" height="24" alt=""><span class="wide-label">Download my résumé</span><span class="short-label">Résumé</span>${icon('next',15)}`).replace('<a ', '<a class="top-pill" ');
const topicButtons = () => topics.map((t,i)=>`<button class="topic tone-${i}" data-topic="${i}">${icon(t.icon,16)}<span>${t.name}</span></button>`).join('');
const composer = chat => `<form class="composer ${chat?'chat-composer':''}" role="search" aria-label="Ask about Ratnesh"><input name="question" aria-label="Ask a question about Ratnesh" autocomplete="off" maxlength="600" placeholder="Ask me anything${chat?'':'…'}" required><button type="submit" aria-label="Submit question" disabled>${icon(chat?'up':'arrow',22)}</button></form>`;

function home() {
  app.innerHTML = `${topLink()}<main class="home"><span class="watermark" aria-hidden="true">Ratnesh</span><div class="hero"><button class="about-mark" data-action="about" aria-label="About this portfolio" title="About this portfolio">${icon('info',30)}</button><h1>Hey, I'm ${profile.firstName} 👋</h1><div class="portrait-stage">${avatar}</div>${composer(false)}<nav class="topic-grid" aria-label="Explore Ratnesh’s portfolio">${topicButtons()}</nav></div></main>`;
  const canvas=document.createElement('canvas');
  canvas.className='cursor-trail';
  canvas.setAttribute('aria-hidden','true');
  app.querySelector('.hero').before(canvas);
  detachCursor?.();
  detachCursor=attachCursor(canvas);
  detachSmiley?.();
  detachSmiley=attachSmiley(app);
}

function dock() {
  return `<button class="toggle" data-action="toggle" aria-expanded="${quickOpen}" aria-controls="quick-questions">${icon('down',13)} ${quickOpen?'Hide':'Show'} quick questions</button><div id="quick-questions" class="quick-row" ${quickOpen?'':'hidden'}>${topicButtons()}<button class="more-btn" data-action="more" aria-label="More questions" aria-expanded="${extraOpen}" aria-controls="extra-menu">${icon('more',18)}</button></div><div id="extra-menu" class="extra-menu" ${extraOpen&&quickOpen?'':'hidden'}>${extras.map((s,i)=>`<button data-extra="${i}">${s}</button>`).join('')}</div>`;
}

function turnMarkup(question, index) {
  const result = answer(question, previousProject);
  previousProject = result.project;
  return `<article class="turn" aria-label="Question ${index+1}"><p class="question-bubble">${escapeText(question)}</p><div class="response" tabindex="-1" aria-label="Portfolio answer">${result.html}</div></article>`;
}

function chat() {
  detachCursor?.();
  detachCursor=undefined;
  previousProject = undefined;
  app.innerHTML = `${topLink()}<main class="chat-layout"><header class="chat-head"><a class="home-link" href="${sitePath()}" data-action="home" aria-label="Return to homepage" title="Home">${avatar}</a><button class="info-button" data-action="about" aria-label="About this portfolio">${icon('info',24)}</button></header><div class="transcript" aria-label="Portfolio conversation"><div class="thread">${turns.length?turns.map(turnMarkup).join(''):'<div class="empty-chat"><h1>What would you like to know?</h1><p>Choose a topic or ask about my work.</p></div>'}</div></div><footer class="dock"><div class="dock-tools">${dock()}</div>${composer(true)}<a class="credit" href="${sitePath()}" data-action="home">Ratnesh Jhavar</a></footer></main>`;
  refreshRails();
  detachSmiley?.();
  detachSmiley=attachSmiley(app);
  if (turns.length) requestAnimationFrame(scrollToAnswer);
}

function scrollToAnswer() {
  const transcript = app.querySelector('.transcript');
  const latest = transcript?.querySelector('.turn:last-child .response');
  if (latest) transcript.scrollTop += latest.getBoundingClientRect().top - transcript.getBoundingClientRect().top - 16;
}

function restore() {
  document.title=isChat()?'Chat with Ratnesh · Portfolio':'Ratnesh Jhavar · Portfolio';
  if (dialog.open) dialog.close();
  extraOpen = false;
  if (!isChat()) { turns=[]; home(); return; }
  const query = new URLSearchParams(location.search).get('query')?.trim().slice(0,600);
  const stored = history.state?.turns;
  turns = Array.isArray(stored) && stored.at(-1)===query ? stored : (query?[query]:[]);
  chat();
}

function ask(value) {
  const question = value.trim().slice(0,600);
  if (!question) return;
  if (dialog.open) dialog.close();
  const inChat = isChat();
  turns = [...(inChat ? turns : []), question];
  history.pushState({turns},'',`${chatPath}?query=${encodeURIComponent(question)}`);
  extraOpen = false;
  if (!inChat) chat();
  else {
    app.querySelector('.empty-chat')?.remove();
    app.querySelector('.thread').insertAdjacentHTML('beforeend',turnMarkup(question,turns.length-1));
    const form = app.querySelector('.composer');
    form.reset(); form.querySelector('button').disabled = true;
    updateDock();
    refreshRails();
    requestAnimationFrame(scrollToAnswer);
  }
  app.querySelector('.turn:last-child .response')?.focus({preventScroll:true});
  document.title = 'Chat with Ratnesh · Portfolio';
}

function modal(content, style='') {
  dialog.className=style;
  dialogBody.innerHTML=`<button class="modal-close" data-action="close" aria-label="Close dialog">${icon('close',17)}</button>${content}`;
  if (!dialog.open) dialog.showModal();
}
function about() {
  modal(`<h2 id="dialog-title">Welcome to my portfolio</h2><div class="about-copy"><h3>What can you ask?</h3><p>I’m Ratnesh, an Android developer and B.Tech student at IIT (BHU) Varanasi. Ask about my <strong>projects, skills or open-source work</strong>.</p><h3>How does it work?</h3><p>Choose a quick question or write your own. The answers draw on my résumé. You can also open a project to see its details or download my résumé to read later.</p></div><div class="modal-bottom"><button data-action="start" class="dark-btn">Start chatting</button><p>Want to get in touch? <a href="mailto:${profile.email}">Contact me.</a></p></div>`, 'about-dialog');
}
function updateDock(focus) {
  const tools=app.querySelector('.dock-tools');
  if (!tools) return;
  tools.innerHTML=dock();
  if (focus) tools.querySelector(focus)?.focus();
}
function refreshRails() {
  app.querySelectorAll('.rail').forEach(rail=>{
    const controls=rail.nextElementSibling;
    controls.firstElementChild.disabled=rail.scrollLeft<=1;
    controls.lastElementChild.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
  });
}
document.addEventListener('click', e=>{
  const target=e.target.closest('button,a');
  if (e.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  }
  if (!target) {
    if (extraOpen && !e.target.closest('.dock-tools')) {extraOpen=false;updateDock();}
    return;
  }
  if (target.dataset.topic!==undefined) { ask(topics[Number(target.dataset.topic)].question);return; }
  if (target.dataset.extra!==undefined) { ask(extras[Number(target.dataset.extra)]);return; }
  if (target.dataset.project!==undefined) { modal(projectDetail(projects[Number(target.dataset.project)]),'project-dialog');return; }
  if (target.dataset.slide) {
    const rail=target.closest('.carousel').querySelector('.rail');
    const step=rail.firstElementChild.getBoundingClientRect().width+16;
    rail.scrollBy({left:Number(target.dataset.slide)*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    return;
  }
  switch(target.dataset.action) {
    case 'about': about();break;
    case 'close': dialog.close();break;
    case 'start':
      dialog.close();
      if (!isChat()) {history.pushState({},'',chatPath);restore();}
      app.querySelector('.composer input')?.focus();break;
    case 'home':
      if (e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
      e.preventDefault();history.pushState({},'',sitePath());restore();document.title='Ratnesh Jhavar · Portfolio';
      app.querySelector('h1')?.scrollIntoView({block:'nearest'});break;
    case 'toggle': quickOpen=!quickOpen;extraOpen=false;updateDock('[data-action="toggle"]');break;
    case 'more': extraOpen=!extraOpen;updateDock(extraOpen?'[data-extra]':'[data-action="more"]');break;
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&extraOpen){extraOpen=false;updateDock('[data-action="more"]');}});
app.addEventListener('submit',e=>{if(e.target.matches('.composer')){e.preventDefault();ask(e.target.elements.question.value);}});
app.addEventListener('input',e=>{if(e.target.name==='question')e.target.form.querySelector('button').disabled=!e.target.value.trim();});
app.addEventListener('scroll',e=>{if(e.target.classList?.contains('rail'))refreshRails();},true);
window.addEventListener('resize',refreshRails);
window.addEventListener('popstate',restore);
restore();
