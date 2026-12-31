(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const reader = $('#reader'), inside = $('#inside'), nav = $('#nav'), menu = $('#hamburger');
  const baseTitle = document.title;
  const labels = {全部:'全部', 工具:'实用工具', 三维:'三维设计', 创作:'内容创作'};
  let data = window.SITE, chosen = '全部', focusBefore;
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function arrow(){
    const ns='http://www.w3.org/2000/svg', icon=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
    use.setAttribute('href','#arrow');
    icon.setAttribute('class','up');
    icon.setAttribute('aria-hidden','true');
    icon.append(use);
    return icon;
  }
  function link(href,text,css=''){
    const a=el('a',text,css);
    a.href=href;
    return a;
  }
  function photo(src,alt,loading='lazy'){
    const img=el('img');
    img.alt=alt;
    img.loading=loading;
    img.src=src;
    return img;
  }
  const hasPhoto = path => /^[\p{L}\p{N}_-][\p{L}\p{N}_. -]*\.(avif|gif|jpe?g|png|svg|webp)$/iu.test(path||'');
  function paragraphs(parent,text){
    parent.replaceChildren(...String(text||'').split(/\n+/).filter(Boolean).map(s=>el('p',s)));
  }
  function title(id,text){
    const target=$(id);
    target.replaceChildren(...String(text||'').split(/(AI)/g).map(s=>s==='AI'?el('em','AI'):document.createTextNode(s)));
  }
  function split(div){
    div.append(photo('m01.jpg','M01 拆解横屏全景'),photo('monitor.jpg','M01 竖屏局部'));
  }
  function cover(item){
    const div=el('div',null,'cover');
    if(hasPhoto(item.image)){
      div.classList.add(item.id);
      const img=photo(item.image,'');
      img.onerror=()=>{div.className='cover plain';div.textContent=item.subtitle||item.title};
      div.append(img);
      if(item.id==='m01') div.append(el('i',null,'play'));
    } else if(item.id==='factory'){
      div.classList.add('factory');split(div);
    } else if(item.id==='share'){
      div.classList.add('share');
      const math=el('div',null,'math');
      math.append(el('div','¥ 25,000','math-rule'),el('b','÷ '),'10,000');
      div.append(math);
    } else {
      div.classList.add('plain');div.textContent=item.subtitle||item.title;
    }
    return div;
  }
  function showCards(){
    const subset=data.projects.filter(p=>chosen==='全部'||p.type===chosen);
    all('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===chosen)));
    $('#cards').replaceChildren(...subset.map(item=>{
      const a=link('#work-'+item.id,'','card');
      const h=el('h3',item.title);
      h.append(arrow());
      a.append(cover(item),h,el('p',item.summary));
      return a;
    }));
  }
  const noteSearch=$('#note-search'),noteClear=$('#note-clear');
  const normalizeNote=value=>String(value||'').normalize('NFKC').toLowerCase().trim();
  function filterNotes(){
    const words=normalizeNote(noteSearch.value).split(/\s+/).filter(Boolean);
    let matches=0;
    all('#entries a.story').forEach((card,index)=>{
      const note=data.notes[index];
      const haystack=normalizeNote([note.title,note.tag,note.body].join('\n'));
      card.hidden=!words.every(word=>haystack.includes(word));
      if(!card.hidden)matches++;
    });
    noteClear.hidden=!noteSearch.value;
    $('#note-count').textContent=(words.length?'匹配 ':'共 ')+matches+' 篇';
    $('#note-empty').hidden=matches>0;
  }
  function resetNotes(){
    noteSearch.value='';
    filterNotes();
    noteSearch.focus({preventScroll:true});
  }
  noteSearch.addEventListener('input',filterNotes);
  noteSearch.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing&&noteSearch.value){
      e.preventDefault();resetNotes();
    }
  });
  noteClear.addEventListener('click',resetNotes);
  window.addEventListener('pageshow',filterNotes);
  function render(){
    const {profile,history,projects,notes}=data;
    all('[data-name]').forEach(n=>n.textContent=profile.name);
    $('#greeting').textContent=profile.greeting;
    title('#title1',profile.title1);title('#title2',profile.title2);
    const introEl=$('#intro'); if(introEl) introEl.textContent=profile.intro;
    const aboutEl=$('#about-text'); if(aboutEl) paragraphs(aboutEl,profile.about);
    const nameEl=$('#real-name'); if(nameEl) nameEl.textContent=profile.fullName||profile.name;
    for(const id of ['position','lecturer','qualifications','motto']){
      const field=$('#'+id); if(!field) continue;
      field.textContent=profile[id]||'';field.hidden=!profile[id];
    }
    const awardsEl=$('#awards'); if(awardsEl){awardsEl.hidden=!profile.awards; const ap=awardsEl.querySelector('p'); if(ap) ap.textContent=profile.awards||'';}
    const tlEl=$('#timeline'); if(tlEl) tlEl.hidden=!history.length;
    const statsEl=$('#stats'); if(statsEl) statsEl.replaceChildren(...(data.stats||[]).map(stat=>{
      const block=el('div');
      const value=el('dd',stat.value);
      value.append(el('span',stat.unit));
      block.append(el('dt',stat.label),value);
      return block;
    }));
    const specEl=$('#specialties'); if(specEl) specEl.replaceChildren(...(profile.specialties||'').split('\n').map(s=>s.trim()).filter(Boolean).map(line=>{
      const li=el('li'), parts=line.split(/[｜|]/);
      if(parts.length>1) li.append(el('strong',parts.shift()));
      li.append(el('span',parts.join('｜')));
      return li;
    }));
    const histEl=$('#history'); if(histEl) histEl.replaceChildren(...history.map(x=>{
      const li=el('li');
      li.append(el('span',x.year),el('h3',x.title),el('p',x.text));
      return li;
    }));
    chosen='全部';
    $('.filters').replaceChildren(...Object.keys(labels).filter(k=>k==='全部'||projects.some(p=>p.type===k)).map(k=>{
      const b=el('button',labels[k]);b.dataset.key=k;
      b.onclick=()=>{chosen=k;showCards()};
      return b;
    }));
    showCards();
    const entries=$('#entries');
    const published=new Map(all('[data-note]').map(a=>[a.dataset.note,a]));
    const editing=parent!==window&&new URLSearchParams(location.search).get('preview')==='1';
    entries.replaceChildren(...notes.map(note=>{
      const old=published.get(note.id);
      if(!editing&&old&&old.querySelector('h3').textContent===note.title
        &&old.querySelector('time').dateTime===note.date&&old.querySelector('span').textContent===note.tag
        &&old.querySelector('p').textContent===note.body.split('\n')[0])return old;
      const a=link('#note-'+note.id,'','story'),m=el('div',null,'entry-meta');
      const date=el('time',note.date.replaceAll('-','.'));date.dateTime=note.date;
      m.append(el('span',note.tag),date);
      const read=el('div','阅读全文','entry-read');read.append(arrow());
      a.append(m,el('h3',note.title),el('p',note.body.split('\n')[0]),read);
      return a;
    }));
    $('.note-search').hidden=!notes.length;
    filterNotes();
    $('.bio a[href="#notes"]').hidden=!notes.length;
    $('#alt-contact').replaceChildren();
    if(profile.email) $('#alt-contact').append(link('mailto:'+profile.email,profile.email));
    ['works','notes'].forEach((id,i)=>{
      const hide=!(i?notes:projects).length;
      $('#'+id).hidden=hide;
      $('nav a[href="#'+id+'"]').hidden=hide;
    });
    $('.bio a[href="#works"]').style.display=projects.length?'':'none';
    currentSection();
  }
  function switchDemo(parent,options,onChange,initial=0){
    const buttons=el('div',null,'switch');
    options.forEach((s,index)=>{
      const b=el('button',s);
      b.onclick=()=>{
        [...buttons.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        onChange(index);
      };
      buttons.append(b);
    });
    parent.append(buttons);buttons.children[initial].click();
  }
  function calculator(box){
    const inputs=el('div',null,'amounts'),output=el('output',null,'output');
    const money=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:4});
    const values=['开模费（元）','A 方案（件）','B 方案（件）'].map((s,i)=>{
      const label=el('label',s),field=el('input');
      field.type='number';field.min=i?1:0;field.max=1e10;field.step=i?1:0.01;field.required=true;
      field.value=[25000,10000,50000][i];
      label.append(field);inputs.append(label);
      return field;
    });
    function update(){
      const [cost,a,b]=values.map(n=>n.valueAsNumber);
      output.textContent=values.some(n=>!n.validity.valid)?'请填写非负金额和两个大于零的整数件数，数值上限为 100 亿。':
        '每件分摊　A ¥'+money.format(cost/a)+'　B ¥'+money.format(cost/b)+'　相差 ¥'+money.format(Math.abs(cost/a-cost/b));
    }
    inputs.oninput=update;box.append(inputs,output);update();
  }
  function media(project){
    const box=el('div',null,'demo'), status=el('output',null,'output');
    const img=hasPhoto(project.image)?photo(project.image,project.title+' · 示例画面','eager'):null;
    if(project.id==='m01'){
      const video=el('video');
      video.controls=true;video.playsInline=true;video.preload='metadata';video.src='m01.mp4';
      video.poster=img?.src||'m01.jpg';video.setAttribute('aria-label','M01 监护仪七秒无声拆装动画');
      box.append(video,el('p','7 秒 · 无声演示，可暂停查看装配关系。','caption'));
    } else if(project.id==='moldquote'){
      const sample=el('div');
      switchDemo(box,['一模一穴','一模两穴'],i=>{
        status.textContent=i?'含税模具费　¥25,256　比一穴增加 ¥4,623':'含税模具费　¥20,633　基准方案';
        sample.replaceChildren();
        if(i && img){
          sample.append(el('p','一模两穴 · 课堂练习对比图','caption'),img);
        } else {
          sample.append(el('p','每次成型'+(i?'两件':'一件')+'。切换到'+(i?'一穴':'两穴')+'方案，比较同一产品的开模费用。','caption'));
        }
      },1);
      box.append(status,sample);
    } else if(project.id==='dfm'){
      const picture=img||photo('dfm.png','抽芯与顶出行程示例');
      switchDemo(box,['调整前','调整后'],i=>{
        status.textContent=i?'调整斜顶位置后，本次检查范围内未见干涉。':'顶出约 50.52% 时，斜顶与固定件相交。';
        picture.src=i?'clear.png':(img?project.image:'dfm.png');
      });
      box.append(status,picture);
    } else if(project.id==='share') calculator(box);
    else if(project.id==='factory'){box.classList.add('split-image');split(box)}
    else if(img) box.append(img);
    return box;
  }
  function head(label,text){
    const h=el('h2',text);h.id='reader-title';
    inside.append(el('div',label,'kicker'),h);
    document.title=text+' | '+data.profile.name;
  }
  async function copyVisible(b,node,success) {
    const label=b.dataset.label||b.textContent;
    b.dataset.label=label;
    clearTimeout(b._restore);
    try{
      await navigator.clipboard.writeText(node.textContent);
      b.textContent=success;
    }catch{
      const range=document.createRange();range.selectNodeContents(node);
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      b.textContent='已选中，请手动复制';
    }
    b._restore=setTimeout(()=>{b.textContent=label},3300);
  }
  const codeImage=$('.account-qr img');
  if(codeImage){
    const hideMissingCode=()=>{codeImage.parentElement.hidden=true};
    codeImage.addEventListener('error',hideMissingCode);
    if(codeImage.complete && !codeImage.naturalWidth) hideMissingCode();
  }
  $('.copy-account').onclick=e=>copyVisible(e.currentTarget,$('#account-name'),'已复制，请在微信中搜索');
  function hello(project,speaking=false){
    const {name,email}=data.profile;
    reader.className='hello';
    head(speaking?'讲师邀约':'联系合作',speaking?'准备一份分享邀请':'准备一份交流提纲');
    const template=el('p',name+'您好！'+(speaking?'想邀请您做一次技术分享。\n分享主题：\n听众与人数：\n时间和地点：':(project?'想请教您关于「'+project.title+'」的问题。':'想和您交流一个工程问题。')+'\n遇到的情况：\n已尝试的方法：\n想请教的问题：'),'brief');
    const b=el('button','复制提纲','button orange');b.setAttribute('aria-live','polite');
    b.onclick=()=>copyVisible(b,template,'提纲已复制');
    const actions=el('div',null,'actions');actions.append(b);
    const account=el('strong',$('#account-name').textContent);
    const find=el('p','在微信中搜索公众号「','caption');
    find.append(account,'」。请勿发送客户图纸、内部资料或其他敏感内容。');
    const copy=el('button','复制公众号名称','button outline');copy.setAttribute('aria-live','polite');
    copy.onclick=()=>copyVisible(copy,account,'名称已复制');
    actions.append(copy);
    inside.append(template,actions,find);
    if(email) inside.append(link('mailto:'+email,email));
  }
  function article(item,isWork){
    head(isWork?[labels[item.type],item.subtitle].filter(Boolean).join('  /  '):item.date+'  /  '+item.tag,item.title);
    const body=el('div');paragraphs(body,item.body);
    inside.append(body);
    if(isWork) inside.append(media(item));
    const actions=el('div',null,'actions');
    if(isWork&&/^https:\/\//i.test(item.url)){
      const a=link(item.url,'打开项目','button ink');
      a.target='_blank';a.rel='noopener noreferrer';a.append(arrow());actions.append(a);
    }
    const related={cavities:'moldquote',motion:'dfm',exploded:'m01'}[item.id];
    if(!isWork&&data.projects.some(p=>p.id===related)) actions.append(link('#work-'+related,'查看相关作品','button ink'));
    const contact=link(isWork?'#hello-'+item.id:'#hello',isWork?'交流这个项目':'交流合作','button orange');
    contact.append(arrow());actions.append(contact);inside.append(actions);
  }
  function route(){
    const id=location.hash.slice(1);
    const project=data.projects.find(x=>'work-'+x.id===id),note=data.notes.find(x=>'note-'+x.id===id);
    const contact=id==='hello'||id.startsWith('hello-');
    if(!project&&!note&&!contact&&id!=='speaker'&&id!=='diagram'){
      if(reader.open) reader.close();
      inside.replaceChildren();document.title=baseTitle;
      if(focusBefore?.isConnected) focusBefore.focus({preventScroll:true});
      focusBefore=null;return;
    }
    if(!reader.open) focusBefore=document.activeElement;
    reader.className='';inside.replaceChildren();
    if(contact) hello(data.projects.find(x=>'hello-'+x.id===id),id==='hello-speaker');
    else if(id==='speaker'){
      reader.className='speaker';
      head('讲师介绍',data.profile.fullName||data.profile.name);
      const picture=link('speaker.png','');
      picture.target='_blank';picture.rel='noopener';picture.setAttribute('aria-label','在新标签页查看讲师名片原图');
      picture.append(photo('speaker-preview.jpg','郑老师讲师介绍预览','eager'));
      const actions=el('div',null,'actions');
      const save=link('speaker.png','保存名片','button outline');save.download='郑老师-讲师介绍.png';
      actions.append(save,link('#hello-speaker','邀请我分享','button ink'));
      inside.append(picture,el('p','点图片查看原图，手机上可长按保存。','caption'),actions);
    }
    else if(id==='diagram'){
      reader.className='diagram';
      head('FIG. 01   /   AI 生成示意图','注塑模具拆解');
      inside.append(photo('mould.jpg','注塑件位于打开的两侧模具之间','eager'),el('p','橙色部分是成型后的塑料外壳。两侧的金属结构合拢时，在中间留出塑料成型所需的空间。此图用于说明结构关系，不作为加工依据。','caption'));
    } else article(project||note,Boolean(project));
    if(!reader.open) reader.showModal();
    reader.scrollTop=0;$('.close').focus({preventScroll:true});
  }
  function closeReader(){
    history.replaceState(null,'',location.pathname+location.search);
    route();
  }
  $('.close').onclick=closeReader;
  reader.addEventListener('cancel',e=>{e.preventDefault();closeReader()});
  reader.addEventListener('click',e=>{
    if(e.target!==reader)return;
    const r=reader.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeReader();
  });
  function currentSection(){
    let current='#home';
    for(const id of ['works','notes','about','contact']){
      const s=$('#'+id);
      if(!s.hidden&&s.getBoundingClientRect().top<=window.innerHeight*.32)current='#'+id;
    }
    if(current==='#contact'||window.scrollY+innerHeight>=document.documentElement.scrollHeight-2) current='#publication';
    all('#nav a').forEach(a=>a.hash===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  function toggleMenu(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
  menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
  window.addEventListener('scroll',currentSection,{passive:true});
  window.addEventListener('hashchange',route);
  if(parent!==window&&new URLSearchParams(location.search).get('preview')==='1'){
    window.addEventListener('message',e=>{
      if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='preview')return;
      data=e.data.data;render();route();
    });
  }
  render();route();
})();
