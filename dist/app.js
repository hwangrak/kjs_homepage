'use strict';
const toggle=document.querySelector('.menu-toggle');
const menu=document.getElementById('all-menu');
function closeMenu(){if(!toggle||!menu)return;menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','전체 메뉴 열기');}
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'전체 메뉴 닫기':'전체 메뉴 열기');menu.hidden=!open;});
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu?.hidden){closeMenu();toggle?.focus();}});
const filters=[...document.querySelectorAll('[data-filter]')];
const cards=[...document.querySelectorAll('.project-card')];
const tableRows=[...document.querySelectorAll('.project-table tbody tr')];
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;let count=0;filters.forEach(b=>{const selected=b===button;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});cards.forEach(c=>{const visible=category==='전체'||c.dataset.category===category;c.hidden=!visible;if(visible)count++;});tableRows.forEach(row=>{row.hidden=category!=='전체'&&row.dataset.category!==category;});const counter=document.querySelector('.filter-count');if(counter)counter.textContent=`${category==='전체'?'연도별 실적':category} ${count}건`;const empty=document.querySelector('.empty-projects');if(empty)empty.hidden=count!==0;}));
const viewButtons=[...document.querySelectorAll('[data-view]')];
viewButtons.forEach(button=>button.addEventListener('click',()=>{const isTable=button.dataset.view==='table';document.querySelector('.project-grid').hidden=isTable;document.querySelector('.project-table-wrap').hidden=!isTable;viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
const dialog=document.getElementById('project-dialog');
const projectData=document.getElementById('project-data');
let lastProjectTrigger;
if(dialog&&projectData){const projects=JSON.parse(projectData.textContent);document.querySelectorAll('[data-project]').forEach(trigger=>trigger.addEventListener('click',()=>{const p=projects[Number(trigger.dataset.project)];if(!p)return;lastProjectTrigger=trigger;const content=document.getElementById('project-detail');content.replaceChildren();const meta=document.createElement('p');meta.textContent=`${p.category} · ${p.year}${p.status?' · '+p.status:''}`;const title=document.createElement('h2');title.id='project-modal-title';title.textContent=p.title;content.append(meta,title);if(p.image&&p.imageKind==='actual'){const image=document.createElement('img');image.src='/assets/'+(p.imageFallback||p.image);if(p.imageSrcset){image.srcset=p.imageSrcset;image.sizes='(max-width:700px) calc(100vw - 86px), 574px';image.width=p.imageWidth;image.height=p.imageHeight;}image.decoding='async';if(p.imageWidth/p.imageHeight>2.8)image.style.objectFit='contain';image.alt=p.photoCaption||p.title+' 실제 시공 사진';image.className='modal-project-photo';const caption=document.createElement('p');caption.className='modal-photo-caption';caption.textContent=p.photoCaption||'실제 시공 사진';content.append(image,caption);}if(p.photo){const image=document.createElement('img');image.src=p.photo.src;image.alt=p.photo.alt;image.decoding='async';image.className='modal-project-photo';const caption=document.createElement('p');caption.className='modal-photo-caption';caption.textContent=p.photo.caption||'고객 후기 현장 사진';content.append(image);if(Array.isArray(p.gallery)&&p.gallery.length){const grid=document.createElement('div');grid.className='modal-photo-grid';p.gallery.forEach(o=>{const extra=document.createElement('img');extra.src=o.src;extra.alt=o.alt;extra.loading='lazy';extra.decoding='async';grid.append(extra);});content.append(grid);}content.append(caption);}const dl=document.createElement('dl');const details=[['발주처',p.client],['공사금액',p.amount],['공사내용',p.scope]];if(p.displayAmountBasis)details.push(['금액 기준',p.displayAmountBasis]);if(p.period)details.push(['공사기간',p.period]);details.forEach(([label,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;row.append(dt,dd);dl.append(row);});content.append(dl);if(p.sourceUrl){const source=document.createElement('a');source.href=p.sourceUrl;source.target='_blank';source.rel='noopener noreferrer';source.className='project-record-source';source.textContent=p.sourceLabel||'공개 실적 기록 보기 ↗';content.append(source);}const link=document.createElement('a');link.href='/contact/';link.className='button yellow';link.textContent='비슷한 공사 상담하기 →';content.append(link);dialog.setAttribute('aria-labelledby','project-modal-title');dialog.showModal();document.body.classList.add('body-dialog-open');}));dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{document.body.classList.remove('body-dialog-open');lastProjectTrigger?.focus();});}
// 문의 접수 주소. Google Apps Script 웹 앱을 배포한 뒤 그 주소를 여기에 넣으면
// 폼이 서버로 직접 접수됩니다. 비워 두면 기존처럼 메일 앱을 여는 방식으로 동작합니다.
const INQUIRY_ENDPOINT='';
const form=document.getElementById('contact-form');
if(form){const status=document.getElementById('form-status');const compose=()=>{const d=new FormData(form);return {subject:`[KJS 홈페이지 문의] ${d.get('type')} / ${d.get('name')}`,body:`문의 분야: ${d.get('type')}\n이름: ${d.get('name')}\n연락처: ${d.get('phone')}\n이메일: ${d.get('email')||'미입력'}\n\n[문의내용]\n${d.get('message')}\n\n개인정보 수집 및 이용 동의: 동의`};};const openMailApp=(c,message)=>{window.location.href=`mailto:info@kjs-elec.kr?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`;status.textContent=message;};
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 if(form.querySelector('[name=company_website]')?.value)return;
 const c=compose();
 if(!INQUIRY_ENDPOINT){openMailApp(c,'메일 앱에서 전송을 완료해 주세요. 메일 앱이 열리지 않으면 문의내용을 복사해 info@kjs-elec.kr으로 보내주세요.');return;}
 const submit=form.querySelector('button[type=submit]');
 submit.disabled=true;
 status.textContent='문의를 보내는 중입니다.';
 try{
  const d=new FormData(form);
  const response=await fetch(INQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({name:d.get('name'),phone:d.get('phone'),email:d.get('email')||'',type:d.get('type'),message:d.get('message'),page:location.pathname})});
  if(!response.ok)throw new Error('접수 실패: '+response.status);
  form.reset();
  if(typeof gtag==='function')gtag('event','inquiry_submit',{page_path:location.pathname});
  status.textContent='문의가 접수되었습니다. 평일 09:00–18:00 상담시간에 순서대로 연락드리겠습니다.';
 }catch{
  openMailApp(c,'접수 중 문제가 생겼습니다. 메일 앱에서 전송을 완료해 주시거나 010-5096-3410으로 전화 주세요.');
 }finally{
  submit.disabled=false;
 }
});form.querySelector('.copy-inquiry').addEventListener('click',async()=>{if(!form.reportValidity())return;const c=compose(),text=c.subject+'\n\n'+c.body;try{await navigator.clipboard.writeText(text);status.textContent='문의내용을 복사했습니다. info@kjs-elec.kr으로 보내주세요.';}catch{const field=document.createElement('textarea');field.value=text;field.setAttribute('aria-label','복사할 문의내용');form.append(field);field.focus();field.select();status.textContent='자동 복사가 지원되지 않습니다. 아래 선택된 내용을 복사해 이메일로 보내주세요.';}});}

if(form){form.querySelector('button[type="submit"]').disabled=false;}

// 긴 후기는 일곱 줄까지 접고, 넘칠 때만 더보기 버튼을 붙입니다.
for(const quote of document.querySelectorAll('.review-quote')){
 quote.classList.add('is-clamped');
 if(quote.scrollHeight-quote.clientHeight<8){quote.classList.remove('is-clamped');continue;}
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='review-more';
 toggle.textContent='더보기';
 toggle.setAttribute('aria-expanded','false');
 toggle.addEventListener('click',()=>{
  const open=quote.classList.toggle('is-clamped')===false;
  toggle.textContent=open?'접기':'더보기';
  toggle.setAttribute('aria-expanded',String(open));
 });
 quote.after(toggle);
}

// 전화·카카오톡 상담 버튼 클릭을 Google 태그 이벤트로 기록합니다(광고 전환 측정용).
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');
 if(!link||typeof gtag!=='function')return;
 const href=link.getAttribute('href');
 if(href.startsWith('tel:'))gtag('event','phone_click',{link_url:href,page_path:location.pathname});
 else if(href.includes('pf.kakao.com'))gtag('event','kakao_click',{page_path:location.pathname});
});
