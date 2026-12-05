'use strict';
const KEY='kyowquest.v1',CATS=['イラスト','SPI','就活','生活'],TYPES={main:'メイン',sub:'サブ',daily:'デイリー'};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const q=(s,r=document)=>r.querySelector(s);
const sample=()=>{const a=uid(),b=uid(),c=uid();return{v:1,exp:0,coins:0,last:today(),done:{},log:[],buys:[],
quests:[
{id:a,title:'イラストの制作速度を上げる',type:'main',cat:'イラスト',exp:100,coin:50,due:'',parent:'',done:false},
{id:b,title:'ラフ段階で構図と人体の確認を徹底する',type:'sub',cat:'イラスト',exp:40,coin:20,due:'',parent:a,done:false},
{id:uid(),title:'ラフを1枚描く',type:'daily',cat:'イラスト',exp:10,coin:5,due:'',parent:b,done:false},
{id:c,title:'SPIの非言語を完成させる',type:'main',cat:'SPI',exp:100,coin:50,due:'',parent:'',done:false},
{id:uid(),title:'SPIを10分勉強する',type:'daily',cat:'SPI',exp:10,coin:5,due:'',parent:c,done:false},
{id:uid(),title:'22時までに就寝準備をする',type:'daily',cat:'生活',exp:8,coin:4,due:'',parent:'',done:false},
{id:uid(),title:'部屋を10分片付ける',type:'daily',cat:'生活',exp:8,coin:4,due:'',parent:'',done:false}],
rewards:[{id:uid(),name:'好きなおやつ',cost:30},{id:uid(),name:'動画を1本見る',cost:50},{id:uid(),name:'ゲーム1時間',cost:100}]}};
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.quests)S=sample();
const save=()=>{S.updated=Date.now();localStorage.setItem(KEY,JSON.stringify(S))};
const th=n=>50*n*(n-1),level=()=>{let l=1;while(S.exp>=th(l+1))l++;return l};
// 日付が変わったらデイリーをリセット
function rollover(){if(S.last!==today()){S.quests.forEach(x=>{if(x.type==='daily')x.done=false});S.last=today();save()}}
rollover();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){rollover();render()}});
const ACH=[
['初クエスト',s=>s.n>=1],['10クエスト達成',s=>s.n>=10],['50クエスト達成',s=>s.n>=50],['100クエスト達成',s=>s.n>=100],
['累計100EXP',s=>S.exp>=100],['累計1000EXP',s=>S.exp>=1000],['累計5000EXP',s=>S.exp>=5000],
['Lv.3到達',s=>s.l>=3],['Lv.5到達',s=>s.l>=5],['Lv.10到達',s=>s.l>=10],
['全カテゴリ達成',s=>CATS.every(c=>s.c[c]>0)],['生活を10回達成',s=>s.c['生活']>=10],['イラストを10回達成',s=>s.c['イラスト']>=10],
['SPIを10回達成',s=>s.c['SPI']>=10],['就活を10回達成',s=>s.c['就活']>=10],['初のごほうび交換',s=>S.buys.length>=1]];
const stats=()=>{const c={};CATS.forEach(k=>c[k]=0);const e={...c};S.log.forEach(g=>{c[g.cat]=(c[g.cat]||0)+1;e[g.cat]=(e[g.cat]||0)+g.exp});return{n:S.log.length,l:level(),c,e}};
function toast(t){const e=q('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)}
function checkAch(){const s=stats();ACH.forEach(([n,f])=>{if(!S.done[n]&&f(s)){S.done[n]=today();toast('🏆 実績解除: '+n)}})}
function toggle(id){const x=S.quests.find(v=>v.id===id);if(!x)return;const before=level();
 if(!x.done){x.done=true;S.exp+=+x.exp||0;S.coins+=+x.coin||0;S.log.push({id:uid(),qid:id,title:x.title,cat:x.cat,exp:+x.exp||0,coin:+x.coin||0,at:new Date().toISOString()})}
 else{x.done=false;const i=S.log.map(g=>g.qid).lastIndexOf(id);if(i>=0){const g=S.log.splice(i,1)[0];S.exp=Math.max(0,S.exp-g.exp);S.coins=Math.max(0,S.coins-g.coin)}}
 checkAch();save();render();if(level()>before)levelUp()}
function levelUp(){const d=q('#dlg');d.innerHTML=`<div class="lvup"><p class="m">LEVEL UP</p><h2>Lv.${level()}</h2><p>次のレベルを目指そう</p></div><button class="pri" style="width:100%" onclick="dlg.close()">OK</button>`;d.showModal()}
let tab='q',fCat='all';
function head(){const l=level(),a=th(l),b=th(l+1);q('#lv').textContent='Lv.'+l;q('#coins').textContent='🪙 '+S.coins;
 q('#bar').style.width=((S.exp-a)/(b-a)*100)+'%';q('#next').textContent='次まで '+(b-S.exp)+' EXP'}
function prog(x){const k=S.quests.filter(v=>v.parent===x.id&&v.type===(x.type==='main'?'sub':'daily'));if(!k.length||x.type==='daily')return'';
 const d=k.filter(v=>v.done).length;return `<div class="prog"><div class="pg"><i style="width:${d/k.length*100}%"></i></div><span>${x.type==='main'?'サブ':'今日のデイリー'} ${d}/${k.length}</span></div>`}
function qCard(x,cls){const p=S.quests.find(v=>v.id===x.parent);const od=x.due&&!x.done&&x.due<today();
 return `<div class="card ${cls} ${x.done?'done':''}"><button class="chk" onclick="toggle('${x.id}')">${x.done?'✓':''}</button>
 <div class="b"><div>${esc(x.title)}</div><div class="m"><span class="tag">${TYPES[x.type]}</span><span class="tag">${esc(x.cat)}</span>+${x.exp}EXP +${x.coin}🪙${x.due?` <span style="color:${od?'var(--ng)':'inherit'}">〆${x.due}</span>`:''}${p?'<br>↳ '+esc(p.title):''}</div>${prog(x)}</div>
 <button class="sm" onclick="editQ('${x.id}')">編集</button></div>`}
function vQ(){const f=x=>fCat==='all'||x.cat===fCat;const L=S.quests.filter(f);
 const sec=(t,k,c)=>{const a=L.filter(x=>x.type===k);return `<h3>${t}</h3>`+(a.map(x=>qCard(x,c)).join('')||'<p class="m">まだありません</p>')};
 return `<div class="row"><select onchange="fCat=this.value;render()"><option value="all">すべてのカテゴリ</option>${CATS.map(c=>`<option ${c===fCat?'selected':''}>${c}</option>`).join('')}</select><button class="pri" onclick="editQ()">＋ 追加</button></div>`
 +sec('デイリー（毎日リセット）','daily','')+sec('サブクエスト','sub','')+sec('メインクエスト','main','')}
function vS(){return `<div class="row"><button class="pri" onclick="editR()">＋ ごほうび追加</button></div>`+(S.rewards.map(r=>`<div class="card"><div class="b">${esc(r.name)}<div class="m">🪙 ${r.cost}</div></div><button class="sm pri" ${S.coins<r.cost?'disabled style="opacity:.4"':''} onclick="buy('${r.id}')">交換</button><button class="sm" onclick="editR('${r.id}')">編集</button></div>`).join('')||'<p class="m">ごほうびを追加しよう</p>')
 +'<h3>交換履歴</h3>'+(S.buys.slice().reverse().map(b=>`<div class="card"><div class="b">${esc(b.name)}<div class="m">${b.at.slice(0,16).replace('T',' ')} −${b.cost}🪙</div></div></div>`).join('')||'<p class="m">まだ交換していません</p>')}
function vR(){const s=stats(),mx=Math.max(1,...CATS.map(c=>s.c[c]));
 return `<h3>カテゴリ別</h3>`+CATS.map(c=>`<div class="card" style="display:block"><div style="display:flex;justify-content:space-between"><b>${c}</b><span class="m">${s.c[c]}回 / ${s.e[c]}EXP</span></div><div class="pg"><i style="width:${s.c[c]/mx*100}%"></i></div></div>`).join('')
 +`<p class="m">累計 ${s.n}回達成 / ${S.exp}EXP</p><h3>達成履歴（新しい順）</h3>`+(S.log.slice(-50).reverse().map(g=>`<div class="card"><div class="b">${esc(g.title)}<div class="m">${g.at.slice(0,16).replace('T',' ')} ${esc(g.cat)} +${g.exp}EXP +${g.coin}🪙</div></div></div>`).join('')||'<p class="m">まだ履歴がありません</p>')}
function vA(){return `<p class="m">${Object.keys(S.done).length} / ${ACH.length} 解除</p>`+ACH.map(([n])=>`<div class="card ${S.done[n]?'':'lock'}"><span>${S.done[n]?'🏆':'🔒'}</span><div class="b">${n}<div class="m">${S.done[n]||'未解除'}</div></div></div>`).join('')}
function vD(){return `<p class="m">データはこの端末のブラウザ内に保存されます。<b>端末間同期は未実装</b>です。スマホとPCで使うには、バックアップを書き出して復元してください。</p>
 <h3>端末間の同期（GitHubのGist）</h3><p class="m" style="margin-bottom:8px">トークン：${getTk()?'設定済み':'未設定'}。作り方はREADME参照。</p>
 <div class="row"><button onclick="setTk()">トークンを設定</button></div>
 <div class="row"><button class="pri" onclick="syncUp()">クラウドに保存</button><button onclick="syncDown()">クラウドから読込</button></div>
 <h3>バックアップ</h3><div class="row"><button class="pri" onclick="exp_()">バックアップを書き出す</button></div>
 <div class="row"><button onclick="q('#file').click()">バックアップから復元</button><input id="file" type="file" accept=".json" hidden onchange="imp(this.files[0])"></div>
 <div class="row"><button class="dng" onclick="if(confirm('全データを初期化します。よろしいですか？')){S=sample();save();render()}">初期化</button></div>`}
function render(){head();q('#main').innerHTML={q:vQ,s:vS,r:vR,a:vA,d:vD}[tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab))}
q('#nav').onclick=e=>{const t=e.target.dataset.t;if(t){tab=t;render();scrollTo(0,0)}};
const dlg=q('#dlg');
function editQ(id){const x=S.quests.find(v=>v.id===id)||{type:'daily',cat:CATS[0],exp:10,coin:5,due:'',parent:'',title:''};
 const ps=S.quests.filter(v=>v.type!=='daily'&&v.id!==x.id);
 dlg.innerHTML=`<h3 style="margin-top:0">${id?'クエストを編集':'クエストを追加'}</h3>
 <label>タイトル</label><input id="f1" value="${esc(x.title)}">
 <label>種類</label><select id="f2">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===x.type?'selected':''}>${v}</option>`).join('')}</select>
 <label>カテゴリ</label><select id="f3">${CATS.map(c=>`<option ${c===x.cat?'selected':''}>${c}</option>`).join('')}</select>
 <div class="row"><div><label>EXP</label><input id="f4" type="number" min="0" value="${x.exp}"></div><div><label>コイン</label><input id="f5" type="number" min="0" value="${x.coin}"></div></div>
 <label>期限</label><input id="f6" type="date" value="${x.due}">
 <label>関連する上位クエスト</label><select id="f7"><option value="">なし</option>${ps.map(p=>`<option value="${p.id}" ${p.id===x.parent?'selected':''}>${TYPES[p.type]}：${esc(p.title)}</option>`).join('')}</select>
 <div class="row"><button onclick="dlg.close()">閉じる</button>${id?`<button class="dng" onclick="delQ('${id}')">削除</button>`:''}<button class="pri" onclick="saveQ('${id||''}')">保存</button></div>`;dlg.showModal()}
function saveQ(id){const t=q('#f1').value.trim();if(!t){toast('タイトルを入力してください');return}
 const o={title:t,type:q('#f2').value,cat:q('#f3').value,exp:Math.max(0,+q('#f4').value||0),coin:Math.max(0,+q('#f5').value||0),due:q('#f6').value,parent:q('#f7').value};
 const x=S.quests.find(v=>v.id===id);if(x)Object.assign(x,o);else S.quests.push({id:uid(),done:false,...o});save();dlg.close();render()}
function delQ(id){if(!confirm('削除しますか？'))return;S.quests=S.quests.filter(v=>v.id!==id);S.quests.forEach(v=>{if(v.parent===id)v.parent=''});save();dlg.close();render()}
function editR(id){const r=S.rewards.find(v=>v.id===id)||{name:'',cost:30};
 dlg.innerHTML=`<h3 style="margin-top:0">${id?'ごほうびを編集':'ごほうびを追加'}</h3><label>名前</label><input id="f1" value="${esc(r.name)}"><label>必要コイン</label><input id="f2" type="number" min="1" value="${r.cost}">
 <div class="row"><button onclick="dlg.close()">閉じる</button>${id?`<button class="dng" onclick="delR('${id}')">削除</button>`:''}<button class="pri" onclick="saveR('${id||''}')">保存</button></div>`;dlg.showModal()}
function saveR(id){const n=q('#f1').value.trim();if(!n){toast('名前を入力してください');return}const o={name:n,cost:Math.max(1,+q('#f2').value||1)};
 const r=S.rewards.find(v=>v.id===id);if(r)Object.assign(r,o);else S.rewards.push({id:uid(),...o});save();dlg.close();render()}
function delR(id){if(confirm('削除しますか？')){S.rewards=S.rewards.filter(v=>v.id!==id);save();dlg.close();render()}}
function buy(id){const r=S.rewards.find(v=>v.id===id);if(!r||S.coins<r.cost){toast('コインが足りません');return}
 S.coins-=r.cost;S.buys.push({name:r.name,cost:r.cost,at:new Date().toISOString()});checkAch();save();render();toast('交換しました: '+r.name)}
function exp_(){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='kyow-quest-'+today()+'.json';a.click()}
function imp(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.quests)||!Array.isArray(d.rewards))throw 0;
 if(!confirm('現在のデータを上書きして復元します。よろしいですか？'))return;S=d;S.done=S.done||{};S.log=S.log||[];S.buys=S.buys||[];save();render();toast('復元しました')}catch(e){toast('ファイルが正しくありません')}};r.readAsText(f)}
const SK='kyowquest.sync',SD='KYOW QUEST sync',getTk=()=>localStorage.getItem(SK)||'';
const gh=(p,o={})=>fetch('https://api.github.com'+p,{...o,headers:{Authorization:'Bearer '+getTk(),Accept:'application/vnd.github+json','Content-Type':'application/json'}}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
function setTk(){const t=prompt('GitHubのトークンを貼り付けてください',getTk());if(t!==null){localStorage.setItem(SK,t.trim());render()}}
const findG=async()=>{const l=await gh('/gists?per_page=100');const g=l.find(x=>x.description===SD);return g?g.id:null};
async function syncUp(){if(!getTk()){setTk();return}
 try{const body=JSON.stringify({description:SD,public:false,files:{'kyow-quest.json':{content:JSON.stringify(S)}}});const id=await findG();
 id?await gh('/gists/'+id,{method:'PATCH',body}):await gh('/gists',{method:'POST',body});toast('クラウドに保存しました')}catch(e){toast('失敗：トークンと通信を確認してください')}}
async function syncDown(){if(!getTk()){setTk();return}
 try{const id=await findG();if(!id){toast('クラウドにデータがありません');return}
 const f=(await gh('/gists/'+id)).files['kyow-quest.json'];const d=JSON.parse(f.truncated?await(await fetch(f.raw_url)).text():f.content);
 const t=v=>v?new Date(v).toLocaleString('ja-JP'):'不明';
 if(!confirm('クラウド（'+t(d.updated)+'）の内容で、この端末（'+t(S.updated)+'）を上書きします。よろしいですか？'))return;
 S=d;localStorage.setItem(KEY,JSON.stringify(S));render();toast('読み込みました')}catch(e){toast('失敗：トークンと通信を確認してください')}}
render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
