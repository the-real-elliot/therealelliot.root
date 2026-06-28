// Unbound Academy — single-file SPA
const data = window.__DATA__;
window._modules = data.modules;

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

marked.setOptions({ breaks:true, gfm:true });

let state = { moduleId:null, tab:'lessons', itemIdx:null };

function renderSidebar(filter='') {
  const list = $('#moduleList');
  const f = filter.toLowerCase();
  list.innerHTML = data.modules
    .filter(m => !f || m.name.toLowerCase().includes(f) || m.num.includes(f))
    .map(m => `<a class="mod-link ${m.id===state.moduleId?'active':''}" data-id="${m.id}">
      <span class="num">${m.num}</span><span>${m.name}</span></a>`).join('');
  $$('.mod-link', list).forEach(a => a.onclick = () => loadModule(a.dataset.id));
}

function renderHome() {
  let lessons=0, labs=0;
  data.modules.forEach(m => { lessons+=m.lessons.length; labs+=m.labs.length; });
  $('#statMods').textContent = data.modules.length;
  $('#statLessons').textContent = lessons;
  $('#statLabs').textContent = labs;
  $('#moduleGrid').innerHTML = data.modules.map(m => `
    <div class="card" data-id="${m.id}">
      <div class="num">MODULE ${m.num}</div>
      <h3>${m.name}</h3>
      <div class="meta"><span>${m.lessons.length} lessons</span><span>${m.labs.length} labs</span></div>
    </div>`).join('');
  $$('#moduleGrid .card').forEach(c => c.onclick = () => loadModule(c.dataset.id));
}

function loadModule(id) {
  const m = data.modules.find(x => x.id===id);
  if(!m) return;
  state.moduleId = id; state.tab='lessons'; state.itemIdx=null;
  $('#home').classList.add('hidden');
  $('#moduleView').classList.remove('hidden');
  renderModule();
  renderSidebar($('#search').value);
  window.scrollTo(0,0);
  if (window.innerWidth<860) $('#sidebar').classList.remove('open');
  location.hash = id;
}

function renderModule() {
  const m = data.modules.find(x => x.id===state.moduleId);
  const items = m[state.tab];
  const view = $('#moduleView');
  const disclaimer = (state.tab==='labs') ? `<div class="disclaimer"><b>AUTHORIZED TARGETS ONLY //</b> Detonate in isolated VMs / lab ranges you own or have explicit written permission to test. Unauthorized access is a federal crime. Stay ethical. Stay anonymous. Stay alive.</div>` : '';

  let body;
  if (state.itemIdx===null) {
    body = `<div class="markdown">${marked.parse(m.readme || '# '+m.name)}</div>
      ${disclaimer}
      <h3 style="margin-top:30px;color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:1px">${state.tab}</h3>
      <div class="item-list">
        ${items.map((it,i) => `<div class="item ${state.tab==='labs'?'lab':''}" data-idx="${i}">
          <span class="title">${firstHeading(it.content) || it.file}</span>
          <span class="badge">${state.tab==='labs'?'LAB':'LESSON'} ${i+1}</span></div>`).join('')}
      </div>`;
  } else {
    const it = items[state.itemIdx];
    const prev = state.itemIdx>0 ? state.itemIdx-1 : null;
    const next = state.itemIdx<items.length-1 ? state.itemIdx+1 : null;
    body = `${disclaimer}<div class="markdown">${marked.parse(it.content)}</div>
      <div class="nav-row">
        <button class="btn" ${prev===null?'disabled style=opacity:.4':''} onclick="openItem(${prev})">← prev</button>
        <button class="btn" onclick="state.itemIdx=null;renderModule()">↑ ${state.tab}</button>
        <button class="btn primary" ${next===null?'disabled style=opacity:.4':''} onclick="openItem(${next})">next →</button>
      </div>`;
  }

  view.innerHTML = `
    <div class="mod-header">
      <div class="crumb">root@fsociety:~/modules/<b>${m.num}</b>$ cat README</div>
      <h1>// ${m.name}</h1>
      <div class="sub">${m.lessons.length} lessons · ${m.labs.length} labs · status: <span style="color:var(--red)">ARMED</span></div>
    </div>
    <div class="tabs">
      <button class="tab ${state.tab==='lessons'?'active':''}" onclick="setTab('lessons')">[ lessons ]</button>
      <button class="tab ${state.tab==='labs'?'active':''}" onclick="setTab('labs')">[ labs ]</button>
      <button class="tab" onclick="goHome()">[ ~ home ]</button>
    </div>
    ${body}`;

  $$('.item', view).forEach(el => el.onclick = () => openItem(parseInt(el.dataset.idx)));
}

function firstHeading(md) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].replace(/^(Lesson|Lab)\s*\d+:\s*/i,'') : null;
}

window.openItem = (i) => { state.itemIdx = i; renderModule(); window.scrollTo(0,0); };
window.setTab = (t) => { state.tab=t; state.itemIdx=null; renderModule(); };
window.goHome = () => { state.moduleId=null; $('#home').classList.remove('hidden'); $('#moduleView').classList.add('hidden'); renderSidebar($('#search').value); location.hash=''; };
window.loadModule = loadModule;

$('#search').addEventListener('input', e => renderSidebar(e.target.value));
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

renderHome();
renderSidebar();
if (location.hash) {
  const id = location.hash.slice(1);
  if (data.modules.find(m=>m.id===id)) loadModule(id);
}
