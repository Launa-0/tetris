(() => {
  'use strict';
  const W = 10, H = 20, COLORS = { I:'#43e8ee', O:'#ffd166', T:'#bd83ff', S:'#62e6a6', Z:'#ff6b82', J:'#638dff', L:'#ff9c62' };
  const SHAPES = { I:[[0,0],[1,0],[2,0],[3,0]], O:[[0,0],[1,0],[0,1],[1,1]], T:[[1,0],[0,1],[1,1],[2,1]], S:[[1,0],[2,0],[0,1],[1,1]], Z:[[0,0],[1,0],[1,1],[2,1]], J:[[0,0],[0,1],[1,1],[2,1]], L:[[2,0],[0,1],[1,1],[2,1]] };
  const $ = id => document.getElementById(id);
  const boardEl = $('game-board'), overlay = $('overlay'), button = $('primary-button');
  let board, current, next, hold, holdUsed, bag = [], state = 'ready', score = 0, lines = 0, level = 1, lastTime = 0, dropTime = 0, raf = 0;
  let best = Number(localStorage.getItem('neon-blocks-best') || 0);
  const format = n => String(n).padStart(6, '0');
  $('best').textContent = format(best);
  const shuffleBag = () => { bag = Object.keys(SHAPES); for (let i=bag.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [bag[i],bag[j]]=[bag[j],bag[i]]; } };
  const randomType = () => { if (!bag.length) shuffleBag(); return bag.pop(); };
  const piece = type => ({ type, cells: SHAPES[type].map(([x,y])=>[x,y]), x: Math.floor((W-4)/2), y: 0 });
  const collides = (p, dx=0, dy=0, cells=p.cells) => cells.some(([x,y]) => { const nx=p.x+x+dx, ny=p.y+y+dy; return nx<0||nx>=W||ny>=H||(ny>=0&&board[ny][nx]); });
  const setPiece = (el, type) => { el.replaceChildren(); el.style.setProperty('--piece-color', COLORS[type] || '#263149'); for(let i=0;i<16;i++){const cell=document.createElement('span');cell.className='mini-cell';const x=i%4,y=Math.floor(i/4);if(type&&SHAPES[type].some(([sx,sy])=>sx===x&&sy===y))cell.classList.add('filled');el.append(cell);} };
  function render(){
    const cells = Array.from({length:W*H},()=>{const el=document.createElement('div');el.className='cell';return el;});
    const put=(x,y,type,cls='filled')=>{if(x>=0&&x<W&&y>=0&&y<H){const el=cells[y*W+x];el.className='cell '+cls;el.style.setProperty('--piece-color',COLORS[type]);}};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(board[y][x])put(x,y,board[y][x]);
    if(current&&state==='playing'){
      let ghostY=current.y;while(!collides({...current,y:ghostY},0,1))ghostY++;
      current.cells.forEach(([x,y])=>put(current.x+x,ghostY+y,current.type,'ghost'));
      current.cells.forEach(([x,y])=>put(current.x+x,current.y+y,current.type));
    }
    boardEl.replaceChildren(...cells); $('score').textContent=format(score);$('level').textContent=String(level).padStart(2,'0');$('level-caption').textContent=String(level).padStart(2,'0');$('lines').textContent=String(lines).padStart(2,'0');
    setPiece($('next-piece'),next?.type);setPiece($('hold-piece'),hold);
  }
  function lock(){ current.cells.forEach(([x,y])=>{const px=current.x+x,py=current.y+y;if(py<0){finish();return;}board[py][px]=current.type;});if(state!=='playing')return;
    let cleared=0;for(let y=H-1;y>=0;){if(board[y].every(Boolean)){board.splice(y,1);board.unshift(Array(W).fill(null));cleared++;}else y--;}
    if(cleared){const points=[0,100,300,500,800][cleared]||800;score+=points*level;lines+=cleared;level=Math.floor(lines/10)+1;}
    current=next;next=piece(randomType());holdUsed=false;if(collides(current)){finish();return;}render();
  }
  function finish(){state='over';if(score>best){best=score;localStorage.setItem('neon-blocks-best',String(best));$('best').textContent=format(best);}showOverlay('GAME OVER','최종 점수 '+format(score),'다시 도전하기','↻');render();}
  function showOverlay(kicker,title,buttonText,icon='✳'){ $('overlay-kicker').textContent=kicker;$('overlay-title').textContent=title;$('primary-button').innerHTML=buttonText+' <span>→</span>';$('overlay-icon').textContent=icon;overlay.classList.remove('hidden'); }
  function hideOverlay(){overlay.classList.add('hidden');}
  function start(){cancelAnimationFrame(raf);board=Array.from({length:H},()=>Array(W).fill(null));bag=[];score=0;lines=0;level=1;hold=null;holdUsed=false;next=piece(randomType());current=piece(randomType());state='playing';dropTime=0;lastTime=performance.now();hideOverlay();render();raf=requestAnimationFrame(tick);}
  function pause(){if(state==='playing'){state='paused';cancelAnimationFrame(raf);showOverlay('TAKE A BREATHER','일시정지','계속하기','Ⅱ');}else if(state==='paused'){state='playing';hideOverlay();lastTime=performance.now();raf=requestAnimationFrame(tick);}}
  function tick(time){if(state!=='playing')return;const delta=Math.min(time-lastTime,100);lastTime=time;dropTime+=delta;if(dropTime>=Math.max(85,800-(level-1)*65)){dropTime=0;if(!collides(current,0,1))current.y++;else lock();render();}raf=requestAnimationFrame(tick);}
  function move(dx,dy=0){if(state!=='playing')return;if(!collides(current,dx,dy)){current.x+=dx;current.y+=dy;if(dy){score++;$('score').textContent=format(score);}render();}else if(dy===1)lock();}
  function rotate(){if(state!=='playing'||current.type==='O')return;const rotated=current.cells.map(([x,y])=>[3-y,x]);const minX=Math.min(...rotated.map(c=>c[0])),minY=Math.min(...rotated.map(c=>c[1]));const norm=rotated.map(([x,y])=>[x-minX,y-minY]);for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]])if(!collides(current,dx,dy,norm)){current.x+=dx;current.y+=dy;current.cells=norm;render();return;}}
  function hardDrop(){if(state!=='playing')return;let distance=0;while(!collides(current,0,1)){current.y++;distance++;}score+=distance*2;lock();}
  function doHold(){if(state!=='playing'||holdUsed)return;const old=hold;hold=current.type;current=old?piece(old):next;if(!old)next=piece(randomType());holdUsed=true;if(collides(current))finish();render();}
  document.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(e.key))e.preventDefault();if(key==='enter'&&(state==='ready'||state==='over'))start();else if(key==='p'||key==='escape'){if(state==='playing'||state==='paused')pause();}else if(key==='r')start();else if(state==='playing'){if(key==='arrowleft'||key==='a')move(-1);else if(key==='arrowright'||key==='d')move(1);else if(key==='arrowdown'||key==='s')move(0,1);else if(key==='arrowup'||key==='w'||key==='x')rotate();else if(key===' ')hardDrop();else if(key==='c'||key==='shift')doHold();}});
  button.addEventListener('click',()=>{if(state==='paused')pause();else start();});
  $('overlay').addEventListener('click',e=>{if(e.target===overlay&&state==='paused')pause();});
  board=Array.from({length:H},()=>Array(W).fill(null));next=piece(randomType());render();showOverlay('READY PLAYER ONE?','게임 시작','게임 시작');
})();
