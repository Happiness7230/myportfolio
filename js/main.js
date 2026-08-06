// ==========================================================================
// Portfolio JavaScript Logic — Obochi Happiness Adah
// Features: Interactive Canvas Particles, Terminal Search & Readonly Shell Viewer,
// Skill Grid with Actual SVG Icons, Project Browser, Socials Page, Theme Toggle, & Form Handler
// ==========================================================================

const DATA_URL = 'data/content.json';

async function loadContent() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error('Could not fetch content.json');
    return await res.json();
  } catch (err) {
    console.error('Failed to load content:', err);
    return null;
  }
}

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

/* ---------------------------------------------------------------------- */
/* Canvas Particle Starfield Background Animation                         */
/* ---------------------------------------------------------------------- */
function initParticleCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = [];
  const particleCount = Math.min(Math.floor(width / 22), 50);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 1.5 + 0.8,
      alpha: Math.random() * 0.4 + 0.1,
    });
  }

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function render() {
    ctx.clearRect(0, 0, width, height);

    const isLight = document.documentElement.classList.contains('light-mode');
    const color = isLight ? '156, 46, 148' : '215, 161, 210';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 120) * 0.08})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(render);
  }

  render();
}

/* ---------------------------------------------------------------------- */
/* Theme Switcher                                                         */
/* ---------------------------------------------------------------------- */
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.add('light-mode');
  }

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('light-mode');
      const isLight = document.documentElement.classList.contains('light-mode');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
  }
}

/* ---------------------------------------------------------------------- */
/* Navigation Logic                                                       */
/* ---------------------------------------------------------------------- */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      menu.classList.toggle('open');
    });
  }

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    } else {
      a.classList.remove('active');
    }
  });
}

/* ---------------------------------------------------------------------- */
/* Hero Role Typing Animation                                            */
/* ---------------------------------------------------------------------- */
function initRoleTyping(roles) {
  const target = document.querySelector('[data-role-typing]');
  if (!target || !roles || !roles.length) return;

  let roleIdx = 0, charIdx = 0, isDeleting = false;
  const textSpan = target.querySelector('.role-text');
  if (!textSpan) return;

  function tick() {
    const current = roles[roleIdx];
    if (!isDeleting) {
      charIdx++;
      textSpan.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tick, 1600);
        return;
      }
    } else {
      charIdx--;
      textSpan.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }
    setTimeout(tick, isDeleting ? 40 : 75);
  }
  tick();
}

/* ---------------------------------------------------------------------- */
/* Interactive Terminal Emulator & Readonly Shell Search Viewer            */
/* ---------------------------------------------------------------------- */
function initTerminal(data) {
  const body = document.querySelector('[data-terminal-body]');
  if (!body || !data) return;

  const { profile, skills, experience, projects, about } = data;

  const inputRow = body.querySelector('.terminal-input-row');
  const input = inputRow ? inputRow.querySelector('input') : null;
  if (!input) return;

  function printLine(htmlText, cls) {
    const line = el('div', 'line' + (cls ? ' ' + cls : ''), htmlText);
    body.insertBefore(line, inputRow);
  }

  function handleCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const parts = trimmed.split(' ');
    const mainCmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    // Check for "cat <topic>" or "view <topic>" or direct topic name
    let targetTopic = mainCmd;
    if ((mainCmd === 'cat' || mainCmd === 'view' || mainCmd === 'read' || mainCmd === 'open') && arg) {
      targetTopic = arg.toLowerCase();
    }

    if (mainCmd === 'clear' || mainCmd === 'cls') {
      body.querySelectorAll('.line').forEach(line => line.remove());
      return;
    }

    if (mainCmd === 'help' || mainCmd === '?') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== PORTFOLIO TERMINAL SHELL HELP ===</span>`);
      printLine(`• <span style="color:#28c840">search &lt;keyword&gt;</span> : Search projects, skills, and bio`);
      printLine(`• <span style="color:#28c840">cat &lt;page&gt;</span>       : Print page content in shell readonly format (about, projects, skills, work, socials, contact)`);
      printLine(`• <span style="color:#28c840">ls</span>               : List available readable pages`);
      printLine(`• <span style="color:#28c840">whoami</span>           : Print developer profile summary`);
      printLine(`• <span style="color:#28c840">resume</span>           : Open resume PDF`);
      printLine(`• <span style="color:#28c840">clear</span>            : Clear terminal screen`);
      return;
    }

    if (mainCmd === 'ls' || mainCmd === 'dir') {
      printLine(`<span style="color:var(--accent)">Available read-only documents:</span>`);
      printLine(`  about.txt      projects.json    skills.md`);
      printLine(`  experience.log socials.link     contact.vcf`);
      printLine(`Type 'cat about', 'cat projects', 'cat skills', 'cat work', or 'search python'`);
      return;
    }

    if (mainCmd === 'whoami') {
      printLine(`<span style="color:var(--accent);font-weight:700">${profile.name}</span> — ${profile.roles.join(' | ')}`);
      printLine(`Location: ${profile.location} | Email: ${profile.email}`);
      printLine(`Tagline: ${profile.tagline}`);
      return;
    }

    if (mainCmd === 'resume') {
      printLine(`Opening resume PDF link (${profile.resumeUrl})...`);
      window.open(profile.resumeUrl, '_blank');
      return;
    }

    // Search command
    if (mainCmd === 'search' || mainCmd === 'grep' || mainCmd === 'find') {
      const query = arg.toLowerCase();
      if (!query) {
        printLine(`Usage: search <keyword> (e.g. 'search python', 'search flask', 'search mongo')`);
        return;
      }

      printLine(`<span style="color:var(--accent)">=== SEARCH RESULTS FOR "${query}" ===</span>`);
      let matchesCount = 0;

      // Search projects
      projects.forEach(p => {
        const fullTxt = `${p.name} ${p.title} ${p.summary} ${p.problem} ${p.approach} ${p.tech.join(' ')}`.toLowerCase();
        if (fullTxt.includes(query)) {
          matchesCount++;
          printLine(`• <span style="color:#28c840">[Project] ${p.title}</span> (${p.tech.join(', ')})`);
          printLine(`  Summary: ${p.summary}`);
          if (p.repo) printLine(`  Repo: ${p.repo}`);
        }
      });

      // Search skills
      const matchedSkills = skills.filter(s => s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query));
      if (matchedSkills.length > 0) {
        matchesCount += matchedSkills.length;
        printLine(`• <span style="color:#28c840">[Skills]</span>: ${matchedSkills.map(s => s.name).join(' · ')}`);
      }

      // Search experience
      experience.forEach(job => {
        const fullTxt = `${job.title} ${job.company} ${job.description} ${job.tech.join(' ')}`.toLowerCase();
        if (fullTxt.includes(query)) {
          matchesCount++;
          printLine(`• <span style="color:#28c840">[Experience] ${job.title} @ ${job.company}</span>`);
          printLine(`  ${job.description}`);
        }
      });

      if (matchesCount === 0) {
        printLine(`No matches found for "${query}". Try 'search python', 'search node', 'search backend', or 'cat projects'.`);
      }
      return;
    }

    // CAT / READONLY PAGE VIEWER
    if (targetTopic === 'about' || targetTopic === 'about.txt' || targetTopic === 'bio') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== ABOUT: ${profile.name} ===</span>`);
      printLine(about.intro);
      printLine(`HOW IT STARTED:`);
      printLine(about.howItStarted);
      if (about.cards) {
        printLine(`CORE PILLARS:`);
        about.cards.forEach(c => printLine(` [${c.eyebrow}] ${c.title} — ${c.body}`));
      }
      return;
    }

    if (targetTopic === 'projects' || targetTopic === 'projects.json' || targetTopic === 'work' || targetTopic === 'work.html') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== FEATURED PROJECTS (READONLY SHELL FORMAT) ===</span>`);
      projects.forEach((p, idx) => {
        printLine(`<span style="color:#28c840">[${idx + 1}] ${p.title}</span> | ${p.tags.join(' · ')}`);
        printLine(`  Summary  : ${p.summary}`);
        printLine(`  Problem  : ${p.problem}`);
        printLine(`  Approach : ${p.approach}`);
        printLine(`  Stack    : ${p.tech.join(', ')}`);
        if (p.repo) printLine(`  GitHub   : ${p.repo}`);
        printLine(`--------------------------------------------------`);
      });
      return;
    }

    if (targetTopic === 'skills' || targetTopic === 'skills.md' || targetTopic === 'stack') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== TECHNICAL SKILLS & TOOLKIT ===</span>`);
      const byCat = {};
      skills.forEach(s => {
        byCat[s.category] = byCat[s.category] || [];
        byCat[s.category].push(s.name);
      });
      Object.keys(byCat).forEach(cat => {
        printLine(`• <span style="color:#28c840;text-transform:uppercase">${cat}</span>: ${byCat[cat].join(' · ')}`);
      });
      return;
    }

    if (targetTopic === 'socials' || targetTopic === 'socials.link' || targetTopic === 'links') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== SOCIALS & BEYOND TECH CHANNELS ===</span>`);
      if (profile.socialLinks) {
        profile.socialLinks.forEach(s => {
          printLine(`• <span style="color:#28c840">${s.platform}</span> (${s.tag})`);
          printLine(`  URL: ${s.url}`);
        });
      }
      printLine(`Type 'socials.html' in browser URL or click 'Socials' in nav bar to open full page.`);
      return;
    }

    if (targetTopic === 'contact' || targetTopic === 'contact.vcf') {
      printLine(`<span style="color:var(--accent);font-weight:700">=== CONTACT INFORMATION ===</span>`);
      printLine(`Name     : ${profile.name}`);
      printLine(`Email    : ${profile.email}`);
      printLine(`Phone    : ${profile.phone}`);
      printLine(`Location : ${profile.location}`);
      printLine(`GitHub   : ${profile.github}`);
      printLine(`LinkedIn : ${profile.linkedin}`);
      return;
    }

    printLine(`command not found: ${rawInput}. Type 'help', 'ls', 'search python', or 'cat projects'.`, 'out');
  }

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const rawVal = input.value;
    if (!rawVal.trim()) return;

    printLine(`<span class="terminal-prompt">➜</span> <span class="terminal-tilde">~</span> ${rawVal}`, 'cmd');
    handleCommand(rawVal);
    input.value = '';
    body.scrollTop = body.scrollHeight;
  });
}

/* ---------------------------------------------------------------------- */
/* Socials Page Renderer                                                 */
/* ---------------------------------------------------------------------- */
function renderSocialsPage(profile) {
  if (!profile) return;

  const summaryNode = document.querySelector('[data-beyond-summary]');
  const pillarsWrap = document.querySelector('[data-beyond-pillars]');
  const cardsWrap = document.querySelector('[data-social-cards]');

  const story = profile.beyondTech || {};

  if (summaryNode && story.summary) {
    summaryNode.textContent = story.summary;
  }

  if (pillarsWrap && story.pillars) {
    pillarsWrap.innerHTML = '';
    story.pillars.forEach(p => {
      const card = el('div', 'beyond-pillar-card');
      card.innerHTML = `<h4>${p.title}</h4><p style="font-size:0.9rem;line-height:1.6;color:var(--dim)">${p.desc}</p>`;
      pillarsWrap.appendChild(card);
    });
  }

  if (cardsWrap && profile.socialLinks) {
    cardsWrap.innerHTML = '';
    profile.socialLinks.forEach(s => {
      const card = el('a', 'social-card-item');
      card.href = s.url;
      card.target = '_blank';
      card.rel = 'noopener';
      card.innerHTML = `
        <div class="social-card-icon">
          <img src="${s.icon}" alt="${s.platform}" loading="lazy" onerror="this.style.display='none'">
        </div>
        <div class="social-card-info">
          <span class="social-card-name">${s.platform}</span>
          <span class="social-card-tag">${s.tag}</span>
          <span class="social-card-handle">${s.handle}</span>
        </div>
      `;
      cardsWrap.appendChild(card);
    });
  }
}

/* ---------------------------------------------------------------------- */
/* Skill Section with Actual SVG Icons                                    */
/* ---------------------------------------------------------------------- */
function renderSkills(skills) {
  const grid = document.querySelector('[data-skills-grid]');
  const filterRow = document.querySelector('[data-skills-filter]');
  if (!grid || !skills) return;

  const categories = [
    { key: 'all', label: 'All' },
    { key: 'frontend', label: 'Frontend' },
    { key: 'backend', label: 'Backend' },
    { key: 'cloud', label: 'Cloud & DevOps' },
    { key: 'tools', label: 'Tools' },
  ];

  function getCount(cat) {
    return cat === 'all' ? skills.length : skills.filter(s => s.category === cat).length;
  }

  function drawGrid(activeCat) {
    grid.innerHTML = '';
    const list = activeCat === 'all' ? skills : skills.filter(s => s.category === activeCat);

    list.forEach(skill => {
      const chip = el('div', 'skill-chip');
      const iconBox = el('span', 'skill-icon-box');

      if (skill.icon) {
        const img = document.createElement('img');
        img.src = skill.icon;
        img.alt = skill.name;
        img.loading = 'lazy';
        img.onerror = () => {
          iconBox.innerHTML = `<span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:var(--accent)">${skill.name.slice(0,2)}</span>`;
        };
        iconBox.appendChild(img);
      } else {
        iconBox.innerHTML = `<span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:var(--accent)">${skill.name.slice(0,2)}</span>`;
      }

      chip.appendChild(iconBox);
      chip.appendChild(el('span', 'skill-name', skill.name));
      grid.appendChild(chip);
    });
  }

  if (filterRow) {
    filterRow.innerHTML = '';
    categories.forEach((c, idx) => {
      const btn = el('button', 'skills-filter-btn' + (idx === 0 ? ' active' : ''), `${c.label} <span class="count">${getCount(c.key)}</span>`);
      btn.addEventListener('click', () => {
        filterRow.querySelectorAll('.skills-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        drawGrid(c.key);
      });
      filterRow.appendChild(btn);
    });
  }

  drawGrid('all');
}

/* ---------------------------------------------------------------------- */
/* Stats Rendering                                                        */
/* ---------------------------------------------------------------------- */
function renderStats(stats) {
  const wrap = document.querySelector('[data-stats]');
  if (!wrap || !stats) return;
  wrap.innerHTML = '';
  stats.forEach(s => {
    const box = el('div', 'stat-item');
    box.innerHTML = `<div class="stat-val">${s.value}</div><div class="stat-label">${s.label}</div>`;
    wrap.appendChild(box);
  });
}

/* ---------------------------------------------------------------------- */
/* Featured Projects                                                      */
/* ---------------------------------------------------------------------- */
function renderProjects(projects) {
  const grid = document.querySelector('[data-featured-projects]');
  if (!grid || !projects) return;
  grid.innerHTML = '';
  projects.forEach(p => {
    const card = el('div', 'project-card');
    card.innerHTML = `
      <div class="project-bar">
        <span class="dot red"></span>
        <span class="dot yellow"></span>
        <span class="dot green"></span>
        <span style="margin-left:6px;font-family:var(--font-mono);font-size:11px;color:var(--dim)">${p.name}</span>
      </div>
      <div class="project-body">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <h3>${p.title}</h3>
          <div class="tag-row">${p.tags.map(t => `<span class="tag pink">${t}</span>`).join('')}</div>
        </div>
        <p>${p.summary}</p>
        <div class="tag-row" style="margin-top:6px">${p.tech.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        ${p.repo ? `<a class="project-link" href="${p.repo}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ---------------------------------------------------------------------- */
/* Experience Timeline                                                    */
/* ---------------------------------------------------------------------- */
function renderExperience(experience) {
  const wrap = document.querySelector('[data-experience]');
  if (!wrap || !experience) return;
  wrap.innerHTML = '';
  experience.forEach(job => {
    const item = el('div', 'timeline-item');
    item.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h3>${job.title}</h3>
        ${job.tags.map(t => `<span class="tag pink">${t}</span>`).join('')}
      </div>
      <div style="font-family:var(--font-heading);font-weight:600;font-size:14px;color:var(--accent);margin:4px 0 8px">${job.company} · ${job.location}</div>
      <p style="max-width:65ch">${job.description}</p>
      <div class="tag-row" style="margin-top:12px">${job.tech.map(t => `<span class="tag">${t}</span>`).join('')}</div>
    `;
    wrap.appendChild(item);
  });
}

/* ---------------------------------------------------------------------- */
/* Contact Form Handling                                                  */
/* ---------------------------------------------------------------------- */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const msg = form.querySelector('.form-msg');
  const btn = form.querySelector('.submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      if (msg) {
        msg.textContent = 'Please fill out all fields.';
        msg.style.color = '#f87171';
      }
      return;
    }

    if (btn) btn.disabled = true;
    if (msg) msg.textContent = 'Sending message...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      if (res.ok) {
        if (msg) {
          msg.textContent = 'Message sent! Thank you for reaching out.';
          msg.style.color = '#34d399';
        }
        form.reset();
      } else {
        const err = await res.json().catch(() => ({}));
        if (msg) {
          msg.textContent = err.error || 'Message failed to send. Please email directly.';
          msg.style.color = '#f87171';
        }
      }
    } catch (err) {
      if (msg) {
        msg.textContent = 'Network error. Please try emailing directly.';
        msg.style.color = '#f87171';
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

/* ---------------------------------------------------------------------- */
/* Profile Logo Lightbox/Expand Logic                                     */
/* ---------------------------------------------------------------------- */
function initLogoLightbox() {
  const pfpLogo = document.getElementById('logo-pfp');
  if (!pfpLogo) return;

  // Create overlay container dynamically if it doesn't exist
  let overlay = document.querySelector('.pfp-lightbox-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'pfp-lightbox-overlay';
    overlay.innerHTML = `
      <button class="pfp-lightbox-close" aria-label="Close lightbox">&times;</button>
      <img class="pfp-lightbox-content" src="" alt="Obochi Happiness Expanded Profile Picture">
    `;
    document.body.appendChild(overlay);
  }

  const lightboxImg = overlay.querySelector('.pfp-lightbox-content');
  const closeBtn = overlay.querySelector('.pfp-lightbox-close');

  function openLightbox() {
    lightboxImg.src = pfpLogo.src;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling
  }

  function closeLightbox() {
    overlay.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
    // Clear src after transition to avoid flash on next open
    setTimeout(() => {
      if (!overlay.classList.contains('active')) {
        lightboxImg.src = '';
      }
    }, 300);
  }

  pfpLogo.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox();
  });

  closeBtn.addEventListener('click', closeLightbox);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target === lightboxImg) {
      closeLightbox();
    }
  });

  // Also support Escape key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeLightbox();
    }
  });
}

/* ---------------------------------------------------------------------- */
/* App Initialization                                                     */
/* ---------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', async () => {
  initParticleCanvas();
  initTheme();
  initNav();
  initLogoLightbox();

  const data = await loadContent();
  if (!data) return;

  const { profile, skills, experience, projects, about } = data;

  // Bind profile data to DOM elements
  document.querySelectorAll('[data-profile-name]').forEach(node => {
    node.innerHTML = `${profile.firstName} <span class="text-gradient">${profile.lastName}</span>`;
  });

  document.querySelectorAll('[data-profile-tagline]').forEach(node => {
    node.textContent = profile.tagline;
  });

  document.querySelectorAll('[data-resume-link]').forEach(node => {
    node.setAttribute('href', profile.resumeUrl);
  });

  document.querySelectorAll('[data-mailto]').forEach(node => {
    node.setAttribute('href', `mailto:${profile.email}`);
  });

  const getIconHtml = (platform, fallbackAlt) => {
    const linkObj = profile.socialLinks.find(s => s.platform.toLowerCase() === platform.toLowerCase());
    return linkObj ? `<img src="${linkObj.icon}" alt="${fallbackAlt}" loading="lazy">` : fallbackAlt;
  };

  document.querySelectorAll('[data-github-link]').forEach(node => {
    node.setAttribute('href', profile.github);
  });
  document.querySelectorAll('.social-row [data-github-link]').forEach(node => {
    node.innerHTML = getIconHtml('github', 'GH');
  });

  document.querySelectorAll('[data-linkedin-link]').forEach(node => {
    node.setAttribute('href', profile.linkedin);
  });
  document.querySelectorAll('.social-row [data-linkedin-link]').forEach(node => {
    node.innerHTML = getIconHtml('linkedin', 'in');
  });

  document.querySelectorAll('[data-medium-link]').forEach(node => {
    node.setAttribute('href', profile.medium);
  });
  document.querySelectorAll('.social-row [data-medium-link]').forEach(node => {
    node.innerHTML = getIconHtml('medium', 'M');
  });

  document.querySelectorAll('[data-linktree-link]').forEach(node => {
    node.setAttribute('href', profile.linktree);
  });
  document.querySelectorAll('.social-row [data-linktree-link]').forEach(node => {
    node.innerHTML = getIconHtml('linktree', 'LT');
  });

  // Hero Components
  initRoleTyping(profile.roles);
  initTerminal(data);

  // Socials Page
  renderSocialsPage(profile);

  // Stats & Skills
  renderStats(profile.stats);
  renderSkills(skills);

  // Projects & Experience
  renderProjects(projects);
  renderExperience(experience);

  // Contact Form
  initContactForm();
});
