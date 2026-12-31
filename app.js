const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const paths={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 pen:'M4 16L17 3Q18 2 19 3L21 5Q22 6 21 7L8 20L3 21Z M14 6L18 10',
 dict:'M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L21 21',
 save:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
 arrow:'M4 12H20M14 6L20 12L14 18',next:'M9 6L15 12L9 18',
 sun:'M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7 M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
 close:'M6 6L18 18M6 18L18 6', check:'M4 13L9 18L20 6',
 cards:'M7 6H20V21H7Z M4 17V3H16'
}
function icon(key,fill=false){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}"><path d="${paths[key]}"/></svg>`}
const pages={home:['Tổng quan','home'],lessons:['Bài học','book'],practice:['Luyện tập','pen'],dict:['Từ điển','dict']}
const words=lessons.flatMap(l=>l[2]), byChar=c=>words.find(w=>w[0]===c)
let learned=new Set(),saved=new Set()
try{
 const data=JSON.parse(localStorage.getItem('nomhoc1')||'{}')
 learned=new Set((data.learned||[]).filter(byChar))
 saved=new Set((data.saved||[]).filter(byChar))
}catch{}
function persist(){
 try{localStorage.setItem('nomhoc1',JSON.stringify({learned:[...learned],saved:[...saved]}))}
 catch{$('#status').textContent='Trình duyệt đang chặn lưu tiến độ'}
}
const has=w=>learned.has(w[0]), count=l=>l[2].filter(has).length
function resume(){
 let i=lessons.findIndex(l=>count(l)<l[2].length)
 if(i<0)return quiz(words)
 study(i,lessons[i][2].findIndex(w=>!has(w)))
}
function mark(c){
 return `<button class="star" aria-label="Lưu chữ ${c}" aria-pressed="${saved.has(c)}" onclick="toggleSave('${c}',this)">${icon('save',saved.has(c))}</button>`
}
function toggleSave(c,b){
 saved.has(c)?saved.delete(c):saved.add(c)
 persist();b.innerHTML=icon('save',saved.has(c));b.setAttribute('aria-pressed',saved.has(c));render()
}
function rows(){
 return lessons.map(([title,tip,items],i)=>`<button class="row" onclick="study(${i},0)">
 <span class="tile">${items[0][0]}</span><span class="grow"><small>Bài 0${i+1}</small><strong>${title}</strong></span>
 <span class="meter">${count(lessons[i])}/${items.length} chữ<progress value="${count(lessons[i])}" max="${items.length}"></progress></span>${icon(count(lessons[i])===items.length?'check':'next')}</button>`).join('')
}
function daily(){
 const d=new Date(),[c,r,g]=words[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%words.length]
 return `<aside><div class="line"><h2>${icon('sun')}Chữ hôm nay</h2>${mark(c)}</div>
 <div class="grid">${c}</div><h2>${r}</h2><p>${g}</p><button class="light" onclick="detail('${c}')">Khám phá chữ ${icon('arrow')}</button></aside>`
}
function normalize(t){return t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d').trim()}
function results(){
 const q=normalize($('#query').value)
 const list=words.filter(([c,r,g])=>(location.hash!=='#saved'||saved.has(c))&&normalize([c,r,g,'U+'+c.codePointAt(0).toString(16)].join(' ')).includes(q))
 $('#list').innerHTML=list.map(([c,r,g])=>`<article><button onclick="detail('${c}')"><span class="tile">${c}</span><span class="grow"><strong>${r}</strong>${g}</span></button>${mark(c)}</article>`).join('')||`<p>${q?'Không tìm thấy chữ phù hợp.':'Chọn biểu tượng lưu trên thẻ để thêm chữ vào đây.'} <a href="#dict">Xem từ điển</a></p>`
}
function render(){
 const page=location.hash.slice(1)||'home',q=$('#query')?.value||''
 $('nav').innerHTML=Object.entries(pages).map(([id,[name,k]])=>`<a href="#${id}" class="${page===id?'active':''}">${icon(k)}${name}</a>`).join('')
 $('#saved').innerHTML=icon('save',page==='saved')+'Đã lưu'+(saved.size?' · '+saved.size:'')
 if(page==='dict'||page==='saved'){
 main.innerHTML=`<h1>${page==='saved'?'Chữ đã lưu':'Từ điển bài học'}</h1><input type="search" id="query" aria-label="Tra cứu" placeholder="Tìm chữ Nôm, âm đọc, nghĩa hoặc Unicode…" oninput="results()"><div id="list"></div>`
 $('#query').value=q;results();return
 }
 if(page==='practice'){
 main.innerHTML=`<h1>Luyện tập</h1><label>Phạm vi ôn tập <select id="scope"><option value="-1">Tất cả các bài</option>${lessons.map(([t],i)=>`<option value="${i}">${t}</option>`).join('')}${saved.size?'<option value="-2">Chữ đã lưu</option>':''}</select></label><div id="modes">${['Thẻ ghi nhớ','Trắc nghiệm','Tập viết'].map((t,i)=>`<button onclick="practice(${i})">${icon(['cards','check','pen'][i])}<h2>${t}</h2>${['Lật thẻ để xem cách đọc','Chọn âm đúng cho từng chữ','Tô theo mẫu trên ô vuông'][i]}</button>`).join('')}</div>`;return
 }
 main.innerHTML=(page==='lessons'?'':`<section class="hero"><small>Nhập môn Hán Nôm</small><h1>Học chữ <em>Nôm</em></h1><p>Khám phá tiếng Việt xưa qua từng nét chữ.</p><button class="primary" onclick="resume()">${learned.size===words.length?'Ôn lại kiến thức':learned.size?'Tiếp tục học':'Bắt đầu học'} ${icon('arrow')}</button></section>`)+`
 <div class="layout"><section><div class="line"><h2>Lộ trình học</h2><span>${learned.size} / ${words.length} chữ đã học</span></div>${rows()}</section>${daily()}</div>`
}
window.onhashchange=()=>{dialog.close();render();if($('#query')){$('#query').value='';results()}scrollTo(0,0)}
render()

function show(title,body){
 dialog.innerHTML=`<div class="line"><b>${title}</b><button aria-label="Đóng" onclick="dialog.close()">${icon('close')}</button></div>${body}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function card([c,r,g,e]){
 return `<div class="grid">${c}</div><h2>${r} ${mark(c)}</h2><p>${g}</p><blockquote>${e}</blockquote>`
}
function detail(c){
 const i=lessons.findIndex(l=>l[2].includes(byChar(c)))
 show('U+'+c.codePointAt(0).toString(16).toUpperCase()+' · '+lessons[i][0],card(byChar(c))+`<p>${lessons[i][1]}</p><button class="primary" onclick="writeWord([byChar('${c}')],0)">${icon('pen')} Tập viết</button>`)
}
function study(i,n){
 const [title,tip,list]=lessons[i]
 if(n>=list.length)return show('Đã học xong bài '+(i+1),`<h2>${title}</h2><p>Hãy thử nhớ lại cách đọc của từng chữ.</p><button class="primary" onclick="quiz(lessons[${i}][2])">Kiểm tra bài này</button>`)
 show(title+' · '+(n+1)+'/'+list.length,card(list[n])+`<p>${tip}</p><div class="actions">${n?`<button onclick="study(${i},${n-1})">Quay lại</button>`:''}<button class="primary" id="advance">${n+1===list.length?'Hoàn thành':'Đã học · Tiếp'} ${icon('arrow')}</button></div>`)
 $('#advance').onclick=()=>{learned.add(list[n][0]);persist();render();study(i,n+1)}
}
function shuffle(items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function practice(mode){
 const i=Number($('#scope').value)
 const list=i===-2?[...saved].map(byChar):i===-1?words:lessons[i][2]
 ;[flash,quiz,writeWord][mode](list,0)
}
function flash(list,n){
 const [c,r,g,e]=list[n]
 show('Thẻ ghi nhớ · '+(n+1)+'/'+list.length,`<div class="grid">${c}</div><p>Bạn đọc chữ này thế nào?</p><button class="primary" id="flip">Lật thẻ</button>`)
 $('#flip').onclick=()=>{
 show('Thẻ ghi nhớ · '+(n+1)+'/'+list.length,card(list[n])+`<button class="primary" id="move">${n+1===list.length?'Kết thúc':'Thẻ tiếp theo'}</button>`)
 $('#move').onclick=()=>n+1===list.length?dialog.close():flash(list,n+1)
 }
}
function quiz(pool){
 const list=shuffle(pool),missed=[]
 function question(n){
 if(n===list.length){
 show('Kết quả',`<h2>Đúng ${n-missed.length}/${n} câu</h2><p>${missed.length?'Cần ôn thêm '+missed.map(([c,r])=>c+' – '+r).join(', '):'Bạn đã nhớ tất cả các chữ trong lượt này.'}</p><button id="retry" class="primary">${missed.length?'Ôn các câu sai':'Làm lại'}</button>`)
 $('#retry').onclick=()=>quiz(missed.length?missed:pool);return
 }
 const [c,r]=list[n],opts=shuffle([r,...shuffle(words.map(w=>w[1]).filter(t=>t!==r)).slice(0,3)])
 show('Trắc nghiệm · '+(n+1)+'/'+list.length,`<div class="grid">${c}</div><p>Chọn cách đọc theo bài học</p><div class="choices">${opts.map(o=>'<button class="light">'+o+'</button>').join('')}</div><p aria-live="polite" id="answer"></p><button hidden class="primary" id="forward">${n+1===list.length?'Kết quả':'Câu tiếp'}</button>`)
 const buttons=dialog.querySelectorAll('.choices button')
 for(const b of buttons)b.onclick=()=>{
 const right=b.textContent===r
 if(!right)missed.push(list[n])
 for(const option of buttons){option.disabled=true;if(option.textContent===r)option.classList.add('correct')}
 $('#answer').textContent=right?'Chính xác!':'Đáp án đúng là “'+r+'”.'
 $('#forward').hidden=false;$('#forward').onclick=()=>question(n+1)
 }
 }
 question(0)
}
function writeWord(list,n){
 const [c,r]=list[n]
 show('Tập viết · '+r,`<div class="grid pad"><span>${c}</span><canvas width="700" height="700"></canvas></div><p>Dùng chuột hoặc ngón tay để tô theo mẫu.</p><div class="actions"><button id="hint">Ẩn mẫu</button><button id="erase">Xóa nét</button><button class="primary" id="move">${n+1===list.length?'Xong':'Tiếp'}</button></div>`)
 const pad=$('canvas'),ctx=pad.getContext('2d')
 ctx.lineWidth=18;ctx.lineCap='round';ctx.strokeStyle='#27251f'
 function point(e){const b=pad.getBoundingClientRect();return [(e.clientX-b.x)*700/b.width,(e.clientY-b.y)*700/b.height]}
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e))}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId)){ctx.lineTo(...point(e));ctx.stroke()}}
 $('#erase').onclick=()=>ctx.clearRect(0,0,700,700)
 $('#hint').onclick=e=>{const s=$('.pad span');s.hidden=!s.hidden;e.target.textContent=s.hidden?'Hiện mẫu':'Ẩn mẫu'}
 $('#move').onclick=()=>n+1===list.length?dialog.close():writeWord(list,n+1)
}
