// resume is a real relative file — no embedding needed
  const resumeHref = "resume.pdf";

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fineHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  // ---------- boot loader sequence ----------
  (function boot(){
    const fill = document.getElementById('bootFill');
    const pct = document.getElementById('bootPct');
    const msg = document.getElementById('bootMsg');
    const loader = document.getElementById('bootLoader');
    const skip = document.getElementById('bootSkip');
    const steps = [
      {p:18, m:'resolving dns'},
      {p:42, m:'negotiating tls'},
      {p:66, m:'authenticating session'},
      {p:88, m:'rendering interface'},
      {p:100, m:'connection established'}
    ];
    let i = 0;
    function finish(){ loader.classList.add('hide'); document.body.style.overflow=''; }
    if(reduceMotion){ finish(); return; }
    document.body.style.overflow = 'hidden';
    function step(){
      if(i >= steps.length){ setTimeout(finish, 260); return; }
      const s = steps[i];
      fill.style.width = s.p + '%';
      pct.textContent = s.p + '%';
      msg.textContent = s.m;
      i++;
      setTimeout(step, 260);
    }
    setTimeout(step, 200);
    skip.addEventListener('click', finish);
    setTimeout(finish, 2600);
  })();

  // ---------- scroll-reveal with stagger ----------
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {threshold:0.12});
  revealEls.forEach(el=>io.observe(el));

  document.querySelectorAll('.skills-grid, .cert-grid, .stack-list').forEach(grid=>{
    [...grid.children].forEach((child,i)=>{ child.style.transitionDelay = (i*70) + 'ms'; });
  });

  // ---------- smooth nav / dot-nav scroll ----------
  function jumpTo(id){
    const target = document.querySelector(id);
    if(target) target.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'});
  }
  document.querySelectorAll('#dotNav a').forEach(link=>{
    link.addEventListener('click', (e)=>{ e.preventDefault(); jumpTo(link.getAttribute('href')); });
  });

  // ---------- scroll progress bar + dot-nav active state ----------
  const progressBar = document.getElementById('scrollProgress');
  const dotLinks = [...document.querySelectorAll('#dotNav a')];
  const trackedSections = dotLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function onScroll(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressBar.style.width = scrolled + '%';

    let currentIdx = -1;
    trackedSections.forEach((sec, idx)=>{
      const r = sec.getBoundingClientRect();
      if(r.top <= window.innerHeight*0.4) currentIdx = idx;
    });
    dotLinks.forEach((a,idx)=> a.classList.toggle('active', idx===currentIdx));
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // ---------- terminal typing sequence ----------
  const typeTarget = document.getElementById('typeTarget');
  const termBody = document.getElementById('termBody');
  const script = [
    {cmd:'whoami'},
    {out:'vishal-charlie-pranesh'},
    {cmd:'cat status.log'},
    {out:'[OK] aws-cloud-practitioner ..... certified'},
    {out:'[OK] infra-as-code ............. terraform / cfn'},
    {out:'[OK] cicd-pipelines ............ jenkins / actions'},
    {cmd:'echo $AVAILABILITY'},
    {out:'open-to-work :: junior-devops / cloud-engineer'}
  ];

  function typeLine(text, el, speed, cb){
    let i = 0;
    if(reduceMotion){ el.textContent = text; cb && cb(); return; }
    (function step(){
      el.textContent = text.slice(0,i);
      i++;
      if(i <= text.length){ setTimeout(step, speed); }
      else cb && cb();
    })();
  }

  function runScript(idx){
    if(idx >= script.length){ return; }
    const item = script[idx];
    if(item.cmd){
      typeLine(item.cmd, typeTarget, 55, ()=>{
        setTimeout(()=>{
          const line = document.createElement('div');
          line.className = 'term-line';
          line.innerHTML = '<span class="prompt">root@vishal</span>:<span class="path2">~</span>$ ' + item.cmd;
          termBody.insertBefore(line, termBody.lastElementChild);
          typeTarget.textContent = '';
          runScript(idx+1);
        }, 220);
      });
    } else {
      const line = document.createElement('div');
      line.className = 'term-line';
      line.textContent = item.out;
      line.style.color = 'var(--green)';
      termBody.insertBefore(line, termBody.lastElementChild);
      setTimeout(()=>runScript(idx+1), 260);
    }
  }
  setTimeout(()=>runScript(0), 2600);

  // ---------- cursor spotlight (ambient) ----------
  if(!reduceMotion){
    window.addEventListener('pointermove', (e)=>{
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
    }, {passive:true});
  }

  // ---------- custom cursor (ring + dot) ----------
  if(fineHover && !reduceMotion){
    document.body.classList.add('custom-cursor-on');
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let rx=innerWidth/2, ry=innerHeight/2;
    window.addEventListener('pointermove', (e)=>{
      dot.style.left = e.clientX+'px'; dot.style.top = e.clientY+'px';
      rx = e.clientX; ry = e.clientY;
    }, {passive:true});
    (function loop(){
      const cur = ring.getBoundingClientRect();
      const cx = cur.left + cur.width/2, cy = cur.top + cur.height/2;
      const nx = cx + (rx-cx)*0.22, ny = cy + (ry-cy)*0.22;
      ring.style.left = nx+'px'; ring.style.top = ny+'px';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .tilt, input, .palette-item').forEach(el=>{
      el.addEventListener('mouseenter', ()=>ring.classList.add('active'));
      el.addEventListener('mouseleave', ()=>ring.classList.remove('active'));
    });
  }

  // ---------- drifting particle canvas ----------
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resizeCanvas(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  function initParticles(){
    const count = Math.min(60, Math.floor(window.innerWidth/26));
    particles = Array.from({length:count}, ()=>({
      x: Math.random()*canvas.width, y: Math.random()*canvas.height,
      r: Math.random()*1.6 + 0.6,
      vx: (Math.random()-0.5)*0.15, vy: (Math.random()-0.5)*0.15 - 0.05,
      a: Math.random()*0.5 + 0.15
    }));
  }
  function drawParticles(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0) p.x = canvas.width; if(p.x > canvas.width) p.x = 0;
      if(p.y < 0) p.y = canvas.height; if(p.y > canvas.height) p.y = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(47,216,255,${p.a})`; ctx.fill();
    });
    requestAnimationFrame(drawParticles);
  }
  resizeCanvas(); initParticles();
  window.addEventListener('resize', ()=>{ resizeCanvas(); initParticles(); });
  if(!reduceMotion){ drawParticles(); }

  // ---------- 3D tilt + shine tracking on cards ----------
  if(fineHover && !reduceMotion){
    document.querySelectorAll('.tilt').forEach(card=>{
      card.addEventListener('mousemove', (e)=>{
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left)/r.width - 0.5;
        const y = (e.clientY - r.top)/r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-4px)`;
        card.style.setProperty('--sx', (x+0.5)*100 + '%');
        card.style.setProperty('--sy', (y+0.5)*100 + '%');
      });
      card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });
    });
  }

  // ---------- hero node-map parallax ----------
  const archwrap = document.querySelector('.archwrap');
  if(archwrap && fineHover && !reduceMotion){
    const svg = archwrap.querySelector('svg');
    archwrap.addEventListener('mousemove', (e)=>{
      const r = archwrap.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - 0.5;
      const y = (e.clientY - r.top)/r.height - 0.5;
      svg.style.transform = `perspective(1000px) rotateY(${x*6}deg) rotateX(${-y*6}deg)`;
    });
    archwrap.addEventListener('mouseleave', ()=>{ svg.style.transform = ''; });
    svg.style.transition = 'transform .3s ease';
  }

  // ---------- animated count-up stats ----------
  const statEls = document.querySelectorAll('.stat-num');
  const statIO = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const el = entry.target;
        const target = parseInt(el.dataset.count,10);
        const span = el.querySelector('span');
        if(reduceMotion){ span.textContent = target; statIO.unobserve(el); return; }
        const dur = 1100; const start = performance.now();
        function tick(now){
          const p = Math.min(1, (now-start)/dur);
          const eased = 1 - Math.pow(1-p, 3);
          span.textContent = Math.round(target*eased);
          if(p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        statIO.unobserve(el);
      }
    });
  }, {threshold:0.4});
  statEls.forEach(el=>statIO.observe(el));

  // ---------- copy email micro-interaction ----------
  const emailBtn = document.getElementById('emailBtn');
  const copyToast = document.getElementById('copyToast');
  if(emailBtn){
    emailBtn.addEventListener('click', (e)=>{
      if(navigator.clipboard){
        e.preventDefault();
        navigator.clipboard.writeText('vishalcharlie13@gmail.com').then(()=>{
          copyToast.classList.add('show');
          setTimeout(()=>copyToast.classList.remove('show'), 1400);
          setTimeout(()=>{ window.location.href = 'mailto:vishalcharlie13@gmail.com'; }, 350);
        });
      }
    });
  }

  // ---------- command palette ----------
  const paletteOverlay = document.getElementById('paletteOverlay');
  const paletteInput = document.getElementById('paletteInput');
  const paletteList = document.getElementById('paletteList');
  const paletteTrigger = document.getElementById('paletteTrigger');
  const commands = [
    {label:'Go to profile', tag:'EC2', action:()=>jumpTo('#profile')},
    {label:'Go to skills', tag:'IAM', action:()=>jumpTo('#skills')},
    {label:'Go to projects', tag:'S3', action:()=>jumpTo('#projects')},
    {label:'Go to experience', tag:'PIPELINE', action:()=>jumpTo('#experience')},
    {label:'Go to certifications', tag:'CLOUDWATCH', action:()=>jumpTo('#certs')},
    {label:'Go to education', tag:'RDS', action:()=>jumpTo('#education-sec')},
    {label:'Go to contact', tag:'ROUTE53', action:()=>jumpTo('#contact')},
    {label:'Download résumé (PDF)', tag:'GET', action:()=>{ const a=document.createElement('a'); a.href=resumeHref; a.download='Vishal_Charlie_Pranesh_Resume.pdf'; a.click(); }},
    {label:'Email vishalcharlie13@gmail.com', tag:'MAIL', action:()=>{ window.location.href='mailto:vishalcharlie13@gmail.com'; }},
    {label:'Open LinkedIn', tag:'LINK', action:()=>window.open('https://linkedin.com/in/vishalcharlie','_blank')},
    {label:'Open GitHub', tag:'LINK', action:()=>window.open('https://github.com/CYBERDEMON13','_blank')}
  ];
  let selIdx = 0;
  function renderPalette(filter=''){
    const f = filter.toLowerCase();
    const filtered = commands.filter(c=>c.label.toLowerCase().includes(f));
    paletteList.innerHTML = '';
    filtered.forEach((c,i)=>{
      const div = document.createElement('div');
      div.className = 'palette-item' + (i===selIdx ? ' sel' : '');
      div.innerHTML = `<span>${c.label}</span><span class="pi-tag">${c.tag}</span>`;
      div.addEventListener('click', ()=>{ c.action(); closePalette(); });
      paletteList.appendChild(div);
    });
    return filtered;
  }
  function openPalette(){
    paletteOverlay.classList.add('open');
    paletteInput.value=''; selIdx=0; renderPalette();
    setTimeout(()=>paletteInput.focus(), 50);
  }
  function closePalette(){ paletteOverlay.classList.remove('open'); }
  paletteTrigger.addEventListener('click', openPalette);
  paletteOverlay.addEventListener('click', (e)=>{ if(e.target===paletteOverlay) closePalette(); });
  document.addEventListener('keydown', (e)=>{
    if(e.key==='/' && document.activeElement.tagName!=='INPUT'){ e.preventDefault(); openPalette(); }
    if(e.key==='Escape'){ closePalette(); }
    if(paletteOverlay.classList.contains('open')){
      const items = [...paletteList.children];
      if(e.key==='ArrowDown'){ e.preventDefault(); selIdx=Math.min(selIdx+1, items.length-1); renderPalette(paletteInput.value); }
      if(e.key==='ArrowUp'){ e.preventDefault(); selIdx=Math.max(selIdx-1, 0); renderPalette(paletteInput.value); }
      if(e.key==='Enter'){ const f=renderPalette(paletteInput.value); if(f[selIdx]){ f[selIdx].action(); closePalette(); } }
    }
  });
  paletteInput.addEventListener('input', ()=>{ selIdx=0; renderPalette(paletteInput.value); });
