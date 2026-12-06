document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-current-year]').forEach(function (year) {
    year.textContent = String(new Date().getFullYear());
  });

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.site-menu-toggle');
  const siteNav = document.querySelector('.site-nav');
  const menuLabel = menuToggle && menuToggle.querySelector('[data-menu-label]');

  if (header && menuToggle && siteNav) {
    function closeMenu() {
      header.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      if (menuLabel) menuLabel.textContent = 'Menu';
    }

    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      header.classList.toggle('is-open', !isOpen);
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      if (menuLabel) menuLabel.textContent = isOpen ? 'Menu' : 'Close';
    });

    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.matchMedia('(min-width: 70rem)').matches) closeMenu();
    });
  }

  const filters = document.querySelectorAll('[data-program-filter]');
  const programSections = document.querySelectorAll('[data-program-category]');
  const filterStatus = document.querySelector('[data-program-filter-status]');

  filters.forEach(function (filter) {
    filter.addEventListener('click', function () {
      const selectedCategory = filter.dataset.programFilter;
      let visibleCount = 0;

      filters.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button === filter));
      });

      programSections.forEach(function (section) {
        const isVisible = selectedCategory === 'all' || section.dataset.programCategory === selectedCategory;
        section.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = selectedCategory === 'all'
          ? 'Showing all program areas.'
          : `Showing ${visibleCount} program area.`;
      }
    });
  });

  const canReveal = 'IntersectionObserver' in window
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canReveal) {
    const revealItems = document.querySelectorAll('.pillar-card, .profile-card, .feature-card');
    if (revealItems.length) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      document.body.classList.add('has-scroll-reveal');
      revealItems.forEach(function (item) {
        item.dataset.reveal = '';
        observer.observe(item);
      });
    }
  }

  // 1. Top Scroll Progress Bar & Floating Back-to-Top Button
  const progressBar = document.createElement('div');
  progressBar.className = 'site-scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  const backToTopBtn = document.createElement('button');
  backToTopBtn.type = 'button';
  backToTopBtn.className = 'back-to-top';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  backToTopBtn.innerHTML = '<span aria-hidden="true">↑</span><span>Top</span>';
  document.body.appendChild(backToTopBtn);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + '%';
    backToTopBtn.classList.toggle('is-visible', scrollTop > 360);
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  backToTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 2. Toast Notification Helper
  const toastEl = document.createElement('div');
  toastEl.className = 'site-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // 3. One-Click Copy Chips for Contact Links
  document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const text = btn.dataset.copyText;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied: ' + text);
      } catch (e) {
        showToast('Copy not supported in this browser');
      }
    });
  });

  // 4. Interactive Image Lightbox for Field & Lab Photography
  const lightboxImages = document.querySelectorAll('main img[src*="activity-"], section img[src*="activity-"]');
  if (lightboxImages.length) {
    const lightbox = document.createElement('div');
    lightbox.className = 'site-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Image preview');
    lightbox.innerHTML =
      '<div class="site-lightbox-dialog">' +
      '<button type="button" class="site-lightbox-close" aria-label="Close image preview">×</button>' +
      '<img src="" alt="">' +
      '<p class="site-lightbox-caption"></p>' +
      '</div>';
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('img');
    const lbCaption = lightbox.querySelector('.site-lightbox-caption');
    const lbClose = lightbox.querySelector('.site-lightbox-close');

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    lightboxImages.forEach(function (img) {
      img.classList.add('lightbox-zoomable');
      img.setAttribute('title', 'Click to enlarge');
      img.addEventListener('click', function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || 'EASE AFRICA field photo';
        lbCaption.textContent = img.alt || '';
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  // 5. Quick Inquiry Topic Pills (Home & Consultancy)
  document.querySelectorAll('[data-quick-topic]').forEach(function (pill) {
    pill.addEventListener('click', function () {
      const targetId = pill.dataset.targetInput;
      const value = pill.dataset.quickTopic;
      const input = targetId ? document.getElementById(targetId) : null;

      pill.parentElement.querySelectorAll('[data-quick-topic]').forEach(function (other) {
        other.classList.remove('is-active');
      });
      pill.classList.add('is-active');

      if (input) {
        input.value = value;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        const scrollTarget = pill.dataset.scrollTarget ? document.querySelector(pill.dataset.scrollTarget) : input;
        if (scrollTarget) scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Selected: ' + value);
      }
    });
  });

  // 6. HEPAI Interactive FIB-4 & APRI Triage Sandbox (ai-solutions.html)
  const hepaiSandbox = document.getElementById('hepai-sandbox');
  if (hepaiSandbox) {
    const ageInput = document.getElementById('sandbox-age');
    const astInput = document.getElementById('sandbox-ast');
    const altInput = document.getElementById('sandbox-alt');
    const pltInput = document.getElementById('sandbox-plt');

    const ageVal = document.getElementById('sandbox-age-val');
    const astVal = document.getElementById('sandbox-ast-val');
    const altVal = document.getElementById('sandbox-alt-val');
    const pltVal = document.getElementById('sandbox-plt-val');

    const fib4Out = document.getElementById('sandbox-fib4');
    const apriOut = document.getElementById('sandbox-apri');
    const riskBadge = document.getElementById('sandbox-risk-badge');
    const guidanceOut = document.getElementById('sandbox-guidance');

    function updateHepaiSandbox() {
      const age = Number(ageInput.value);
      const ast = Number(astInput.value);
      const alt = Number(altInput.value);
      const plt = Number(pltInput.value);

      ageVal.textContent = age + ' yrs';
      astVal.textContent = ast + ' U/L';
      altVal.textContent = alt + ' U/L';
      pltVal.textContent = plt + ' ×10⁹/L';

      // Standard clinical formulas: APRI (ULN AST = 40 U/L), FIB-4
      const apri = ((ast / 40) / plt) * 100;
      const fib4 = (age * ast) / (plt * Math.sqrt(Math.max(alt, 1)));

      apriOut.textContent = apri.toFixed(2);
      fib4Out.textContent = fib4.toFixed(2);

      riskBadge.className = 'risk-badge';
      if (apri >= 2.0 || fib4 >= 3.25) {
        riskBadge.classList.add('risk-badge--high');
        riskBadge.textContent = 'High Risk • Cirrhosis / Priority Antiviral Review';
        guidanceOut.textContent = 'Elevated non-invasive fibrosis markers (APRI ≥ 2.0 or FIB-4 ≥ 3.25). HEPAI flags this case for immediate specialist hub review and antiviral eligibility assessment.';
      } else if (apri >= 0.5 || fib4 >= 1.45) {
        riskBadge.classList.add('risk-badge--moderate');
        riskBadge.textContent = 'Indeterminate • Confirmatory Staging Recommended';
        guidanceOut.textContent = 'Borderline fibrosis scores. HEPAI recommends pairing with HBV DNA viral load, ALT trend monitoring, and regional hub tele-consultation.';
      } else {
        riskBadge.classList.add('risk-badge--low');
        riskBadge.textContent = 'Low Fibrosis Risk • Routine Primary Monitoring';
        guidanceOut.textContent = 'Low probability of advanced fibrosis (APRI < 0.5 and FIB-4 < 1.45). HEPAI schedules automated local-language follow-up and household screening reminders.';
      }
    }

    [ageInput, astInput, altInput, pltInput].forEach(function (el) {
      el.addEventListener('input', updateHepaiSandbox);
    });

    hepaiSandbox.querySelectorAll('[data-hepai-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.dataset.hepaiPreset.split(',');
        if (parts.length === 4) {
          ageInput.value = parts[0];
          astInput.value = parts[1];
          altInput.value = parts[2];
          pltInput.value = parts[3];
          updateHepaiSandbox();
        }
      });
    });

    updateHepaiSandbox();
  }

  // 7. Multilingual Health Bot Interactive Previewer (ai-solutions.html)
  const nlpPreview = document.getElementById('nlp-preview');
  if (nlpPreview) {
    const scenarios = {
      amharic: {
        label: 'Amharic (አማርኛ)',
        region: 'National Primary Care & Urban/Rural Clinics',
        userMsg: 'የደም ግፊት መድኃኒቴን ዛሬ ጠዋት መውሰድ ረሳሁ፤ ምን ላድርግ?',
        userGloss: '"I forgot to take my blood pressure medicine this morning — what should I do?"',
        botMsg: 'ያስታወሱት አሁን ከሆነ እና ቀጣዩ ሰዓት ገና ካልደረሰ አሁኑኑ ይውሰዱ። ነገር ግን ቀጣዩ ሰዓት ከቀረበ ሁለት ጊዜ በአንድነት አይውሰዱ።',
        botGloss: '"Take the missed dose now unless it is almost time for your next scheduled dose. Never double up doses. Would you like an IVR reminder set for tomorrow?"'
      },
      oromoo: {
        label: 'Afaan Oromoo',
        region: 'Oromia Regional Healthcare Delivery',
        userMsg: 'Qoricha TB ji’a 4ffaa irra jira, garuu amma natti fooyya’eera. Dhaabuu danda’aa?',
        userGloss: '"I am in month 4 of TB treatment and feel better now. Can I stop taking it?"',
        botMsg: 'Lakki, qoricha TB osoo hin xumurin dhaabuun dhukkubichi akka deebi’uufi qorichaaf akka didu (MDR-TB) taasisa. Ji’oota hafan hunda xumuri.',
        botGloss: '"No — stopping TB therapy early can cause relapse and drug-resistant TB (MDR-TB). Please complete the full course; your HEW can check in with you this week."'
      },
      anywaa: {
        label: 'Anywaa (Dha Anywaa)',
        region: 'Gambella & Cross-Border Communities',
        userMsg: 'Cïëëp piny ke cïëëp wïï, ka ango ma nyalo tïïc ki pïï ma lïïc?',
        userGloss: '"Where can I get confidential youth health & HIV self-test counseling nearby?"',
        botMsg: 'I nyalo bino ka clinic ma cïëgï, ki wäc ma pïï ma lïïc (confidential) ki pïï ma nyïïthï (OraQuick) ma tïïc ki piny.',
        botGloss: '"You can visit the nearest youth-friendly health post for private counseling and free OraQuick oral HIV self-testing with a trained peer navigator."'
      },
      nuer: {
        label: 'Nuer (Thok Naath)',
        region: 'Refugee & Host Community Settings',
        userMsg: 'Cäŋ ni kä mi dït, kä bïï guöpä mi bärä keekä?',
        userGloss: '"I have a clinic refill date coming up, how do I get a voice reminder?"',
        botMsg: 'Kä rëëp pïïth (IVR) bä lät thok Naath ke cäŋ ma bïï, bä cïï smartphone pïïth.',
        botGloss: '"Our Ethio Telecom IVR voice bridge sends a free Thok Naath reminder call 24 hours before your clinic refill — no internet or smartphone needed."'
      }
    };

    const langBtns = nlpPreview.querySelectorAll('[data-nlp-lang]');
    const regionEl = document.getElementById('nlp-region');
    const userEl = document.getElementById('nlp-user-msg');
    const userGlossEl = document.getElementById('nlp-user-gloss');
    const botEl = document.getElementById('nlp-bot-msg');
    const botGlossEl = document.getElementById('nlp-bot-gloss');

    function renderNlpLang(key) {
      const data = scenarios[key];
      if (!data) return;
      langBtns.forEach(function (b) {
        b.setAttribute('aria-selected', String(b.dataset.nlpLang === key));
      });
      regionEl.textContent = data.region;
      userEl.textContent = data.userMsg;
      userGlossEl.textContent = data.userGloss;
      botEl.textContent = data.botMsg;
      botGlossEl.textContent = data.botGloss;
    }

    langBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderNlpLang(btn.dataset.nlpLang);
      });
    });

    renderNlpLang('amharic');
  }

  // 8. About & Governance: Leadership Filter, Search & Bio Modal
  const leadershipToolbar = document.getElementById('leadership-toolbar');
  if (leadershipToolbar) {
    const filterBtns = leadershipToolbar.querySelectorAll('[data-leader-filter]');
    const searchInput = document.getElementById('leadership-search');
    const statusEl = document.getElementById('leadership-status');
    const boardSection = document.getElementById('board-section');
    const execSection = document.getElementById('executive-section');
    const cards = document.querySelectorAll('.profile-card[data-leader-group]');
    let currentGroup = 'all';

    function applyLeadershipFilter() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visible = 0;

      cards.forEach(function (card) {
        const groupMatch = currentGroup === 'all' || card.dataset.leaderGroup === currentGroup;
        const textMatch = !q || card.textContent.toLowerCase().includes(q);
        const show = groupMatch && textMatch;
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });

      if (boardSection) {
        const hasBoard = Array.from(boardSection.querySelectorAll('.profile-card')).some(function (c) {
          return c.style.display !== 'none';
        });
        boardSection.style.display = hasBoard ? '' : 'none';
      }

      if (execSection) {
        const hasExec = Array.from(execSection.querySelectorAll('.profile-card')).some(function (c) {
          return c.style.display !== 'none';
        });
        execSection.style.display = hasExec ? '' : 'none';
      }

      if (statusEl) {
        statusEl.textContent = visible === 0
          ? 'No leadership profiles match your search.'
          : 'Showing ' + visible + ' leadership profile' + (visible === 1 ? '' : 's') + '.';
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentGroup = btn.dataset.leaderFilter;
        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        applyLeadershipFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyLeadershipFilter);
    }

    // Profile Bio Modal
    const modal = document.createElement('div');
    modal.className = 'profile-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'profile-modal-name');
    modal.innerHTML =
      '<div class="profile-modal-card">' +
      '<button type="button" class="site-lightbox-close" style="top:0.75rem;right:0.75rem;" aria-label="Close profile">×</button>' +
      '<div class="flex items-center gap-4 p-6 bg-[#f8fafc] border-b border-border">' +
      '<img id="profile-modal-img" src="" alt="" class="w-20 h-20 rounded-2xl object-cover object-top border border-border shrink-0">' +
      '<div>' +
      '<span id="profile-modal-role" class="badge-pill bg-emerald-50 text-emerald-800 border border-emerald-200 mb-1.5"></span>' +
      '<h3 id="profile-modal-name" class="text-xl font-bold text-[#0f4044]"></h3>' +
      '</div>' +
      '</div>' +
      '<div class="p-6 space-y-3">' +
      '<p id="profile-modal-focus" class="text-sm text-slate-600 leading-relaxed"></p>' +
      '<p id="profile-modal-group" class="text-xs font-semibold uppercase tracking-wider text-slate-400"></p>' +
      '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const mImg = document.getElementById('profile-modal-img');
    const mRole = document.getElementById('profile-modal-role');
    const mName = document.getElementById('profile-modal-name');
    const mFocus = document.getElementById('profile-modal-focus');
    const mGroup = document.getElementById('profile-modal-group');
    const mClose = modal.querySelector('.site-lightbox-close');

    function closeProfileModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    cards.forEach(function (card) {
      card.dataset.interactiveProfile = 'true';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');

      function openCard() {
        const img = card.querySelector('img');
        const role = card.querySelector('.badge-pill');
        const name = card.querySelector('h4');
        const focus = card.querySelector('p');
        mImg.src = img ? img.src : '';
        mImg.alt = name ? name.textContent : '';
        mRole.textContent = role ? role.textContent : '';
        mName.textContent = name ? name.textContent : '';
        mFocus.textContent = focus ? focus.textContent : '';
        mGroup.textContent = card.dataset.leaderGroup === 'board'
          ? 'EASE AFRICA • Board of Directors (Fiduciary Governance)'
          : 'EASE AFRICA • Executive Leadership Team';
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        mClose.focus();
      }

      card.addEventListener('click', openCard);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });
    });

    mClose.addEventListener('click', closeProfileModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeProfileModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeProfileModal();
    });
  }

  // 9. Shared AJAX Form Handler (replaces duplicated inline form scripts)
  function bindAjaxForm(formId, config) {
    const form = document.getElementById(formId);
    if (!form) return;
    const btn = document.getElementById(config.btnId);
    const status = document.getElementById(config.statusId);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!btn || !status) return;
      const origBtnHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="animate-pulse">' + config.loadingText + '</span>';
      status.className = 'hidden';

      const payload = {};
      new FormData(form).forEach(function (val, key) {
        payload[key] = val;
      });

      try {
        const res = await fetch(form.getAttribute('action') || config.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          status.className = 'block p-4 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200';
          status.innerHTML = '<strong>Success!</strong> ' + data.message;
          form.reset();
          showToast(config.toastSuccess || 'Submitted successfully');
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (err) {
        status.className = 'block p-4 rounded-xl text-sm font-medium bg-rose-50 text-rose-800 border border-rose-200';
        status.innerHTML = '<strong>' + config.errorPrefix + ':</strong> ' + err.message +
          '. You can reach us at <a href="mailto:admin@easeafrica.org.et" class="underline font-semibold">admin@easeafrica.org.et</a>.';
      } finally {
        btn.disabled = false;
        btn.innerHTML = origBtnHtml;
      }
    });
  }

  bindAjaxForm('contact-form', {
    btnId: 'contact-submit-btn',
    statusId: 'contact-form-status',
    endpoint: '/api/contact',
    loadingText: 'Transmitting message...',
    errorPrefix: 'Unable to send',
    toastSuccess: 'Message sent to EASE AFRICA'
  });

  bindAjaxForm('demo-form', {
    btnId: 'demo-submit-btn',
    statusId: 'demo-form-status',
    endpoint: '/api/demo-request',
    loadingText: 'Submitting request...',
    errorPrefix: 'Request error',
    toastSuccess: 'Demo request received'
  });

  bindAjaxForm('cons-form', {
    btnId: 'cons-submit-btn',
    statusId: 'cons-form-status',
    endpoint: '/api/consultancy-inquiry',
    loadingText: 'Transmitting ToR inquiry...',
    errorPrefix: 'Submission error',
    toastSuccess: 'Consultancy RFQ submitted'
  });

  bindAjaxForm('newsletter-form', {
    btnId: 'newsletter-submit-btn',
    statusId: 'newsletter-form-status',
    endpoint: '/api/newsletter',
    loadingText: 'Subscribing...',
    errorPrefix: 'Subscription error',
    toastSuccess: 'Subscribed to quarterly briefings'
  });

  // 10. Lightweight EN / Amharic Toggle on Home Page
  const langToggleBtn = document.querySelector('[data-lang-toggle]');
  if (langToggleBtn) {
    let currentLang = 'en';
    langToggleBtn.addEventListener('click', function () {
      currentLang = currentLang === 'en' ? 'am' : 'en';
      document.documentElement.lang = currentLang === 'am' ? 'am' : 'en';
      langToggleBtn.textContent = currentLang === 'am' ? 'EN / አማ' : 'አማ / EN';
      langToggleBtn.setAttribute('aria-pressed', String(currentLang === 'am'));

      document.querySelectorAll('[data-i18n-am]').forEach(function (el) {
        if (!el.dataset.i18nEn) {
          el.dataset.i18nEn = el.textContent;
        }
        el.textContent = currentLang === 'am' ? el.dataset.i18nAm : el.dataset.i18nEn;
      });
      showToast(currentLang === 'am' ? 'ቋንቋ ወደ አማርኛ ተቀይሯል' : 'Language switched to English');
    });
  }

  // 11. Printable Capabilities Brief Trigger (consultancy.html)
  document.querySelectorAll('[data-print-brief]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.print();
    });
  });

  // 12. Real Video Frame Cover (Auto-Poster) Extractor
  document.querySelectorAll('video[data-auto-poster]').forEach(function (video) {
    let captured = false;

    function captureFrame() {
      if (captured || video.videoWidth === 0 || video.videoHeight === 0) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (dataUrl && dataUrl.length > 100) {
          video.setAttribute('poster', dataUrl);
          captured = true;
        }
      } catch (e) {
        // Ignore if tainted or unsupported
      } finally {
        if (!video.paused) return;
        video.currentTime = 0;
      }
    }

    video.addEventListener('loadedmetadata', function () {
      if (captured) return;
      const targetTime = video.duration && isFinite(video.duration)
        ? Math.min(1.5, video.duration * 0.15)
        : 1.0;
      video.currentTime = targetTime;
    }, { once: true });

    video.addEventListener('seeked', function () {
      if (!captured) captureFrame();
    }, { once: true });
  });

  // 13. Combined TB-Guard Video + Amharic IVR Audio Sync
  const tbVideo = document.getElementById('tbguard-video');
  const ivrAudio = document.getElementById('amharic-ivr-audio');
  const ivrToggle = document.getElementById('tbguard-ivr-toggle');

  if (tbVideo && ivrAudio && ivrToggle) {
    let syncEnabled = true;

    function updateSyncUI() {
      ivrToggle.setAttribute('aria-pressed', String(syncEnabled));
      ivrToggle.classList.toggle('is-active', syncEnabled);
      ivrToggle.textContent = syncEnabled ? 'Sync Amharic IVR Audio: ON' : 'Sync Amharic IVR Audio: OFF';
      tbVideo.muted = syncEnabled;
    }

    ivrToggle.addEventListener('click', function () {
      syncEnabled = !syncEnabled;
      updateSyncUI();
      if (!syncEnabled && !ivrAudio.paused) {
        ivrAudio.pause();
      } else if (syncEnabled && !tbVideo.paused) {
        ivrAudio.currentTime = tbVideo.currentTime % (ivrAudio.duration || 1);
        ivrAudio.play().catch(function () {});
      }
      showToast(syncEnabled ? 'Amharic IVR voiceover synced with TB-Guard video' : 'IVR voiceover unlinked');
    });

    tbVideo.addEventListener('play', function () {
      if (!syncEnabled) return;
      tbVideo.muted = true;
      if (ivrAudio.duration && isFinite(ivrAudio.duration)) {
        ivrAudio.currentTime = tbVideo.currentTime % ivrAudio.duration;
      }
      ivrAudio.play().catch(function () {});
    });

    tbVideo.addEventListener('pause', function () {
      if (syncEnabled && !ivrAudio.paused) ivrAudio.pause();
    });

    tbVideo.addEventListener('ended', function () {
      if (syncEnabled && !ivrAudio.paused) ivrAudio.pause();
    });

    tbVideo.addEventListener('seeked', function () {
      if (syncEnabled && ivrAudio.duration && isFinite(ivrAudio.duration)) {
        ivrAudio.currentTime = tbVideo.currentTime % ivrAudio.duration;
      }
    });

    updateSyncUI();
  }

  // 14. Interactive 5-Domain Consultancy Explorer (consultancy.html)
  const consExplorer = document.getElementById('consultancy-explorer');
  if (consExplorer) {
    const domainsData = [
      {
        badge: 'Practice Domain 01',
        title: 'Digital Health Architecture & Software Engineering',
        desc: 'Design, development, and deployment of enterprise-grade clinical software architectures tailored for low-bandwidth and high-volume public and private healthcare facilities.',
        bullets: [
          '<strong>• EMR Integrations:</strong> Module requirement design and longitudinal workflows for national platforms (Ethio-EMR/EthiOHRI).',
          '<strong>• Interoperability Bridges:</strong> HL7/FHIR-compliant health data pipelines linking hospital labs with national surveillance.',
          '<strong>• Mobile Job-Aids:</strong> Custom diagnostic mobile toolkits for field health workers and community outreach teams.'
        ],
        img: './Ease Africa_files/activity-dhis2-emr-architecture.jpg',
        alt: 'Hospital software architecture and digital health integration',
        selectVal: 'Digital Health Architecture & Systems Integration'
      },
      {
        badge: 'Practice Domain 02',
        title: 'Health Data Science & Predictive Analytics',
        desc: 'Translating complex health datasets into actionable foresight through advanced biostatistics, survival modeling, and spatial disease mapping.',
        bullets: [
          '<strong>• Advanced Biostatistics:</strong> Cox proportional hazards, time-series disease forecasting, and causal inference.',
          '<strong>• National Survey Processing:</strong> In-depth micro-data analysis of EDHS, SPA, and complex multi-stage cluster surveys.',
          '<strong>• Spatial Epidemiology (GIS):</strong> Disease cluster detection, hotspot vulnerability mapping, and health facility catchment analysis.'
        ],
        img: './Ease Africa_files/activity-biostatistics-modeling.jpg',
        alt: 'Epidemiological laboratory and predictive biostatistics',
        selectVal: 'Health Data Science, Biostatistics & Advanced Modeling'
      },
      {
        badge: 'Practice Domain 03',
        title: 'Third-Party Program Evaluation & M&E',
        desc: 'Independent, rigorous evaluations ensuring global health donors, UN agencies, and non-profits make data-to-action decisions with total confidence.',
        bullets: [
          '<strong>• Life-Cycle Evaluations:</strong> Baseline surveys, mid-term reviews (MTR), and endline impact assessments.',
          '<strong>• Data Quality Audits (DQA):</strong> Primary source verification, system assessment, and continuous quality improvement (CQI).',
          '<strong>• Cost-Effectiveness Studies:</strong> DALY calculations, intervention efficiency metrics, and budget impact modeling.'
        ],
        img: './Ease Africa_files/activity-community-outreach-fsw.jpg',
        alt: 'Field survey evaluation and community program audit in Ethiopia',
        selectVal: 'Third-Party Program Evaluation, DQA & Baseline Studies'
      },
      {
        badge: 'Practice Domain 04',
        title: 'Healthcare AI & Machine Learning Engineering',
        desc: 'Custom development and clinical validation of algorithmic models designed to augment diagnostic accuracy in resource-limited clinical environments.',
        bullets: [
          '<strong>• Biomedical Signal Digitization:</strong> Converting scanned paper ECGs and ultrasound waveforms into 1D digital voltage traces using deep learning.',
          '<strong>• Clinical Decision Support (CDSS):</strong> Guideline-anchored diagnostic triage algorithms for clinical officers and GPs.',
          '<strong>• Localized NLP Chatbots:</strong> Natural language processing assistants fine-tuned on indigenous Ethiopian language corpora.'
        ],
        img: './Ease Africa_files/activity-sovereign-ai-clinical.jpg',
        alt: 'Clinical artificial intelligence and data science consultation',
        selectVal: 'Healthcare AI / ML Engineering & Sovereign Deployment'
      },
      {
        badge: 'Practice Domain 05',
        title: 'Professional Capacity Building & Short Courses',
        desc: 'Accredited corporate training and institutional short courses equipping organizational teams with modern computational data science tools.',
        bullets: [
          '<strong>• Python & R for Healthcare:</strong> Hands-on data cleaning, epidemiological visualization, and statistical modeling.',
          '<strong>• Clinical Data Management:</strong> Secure electronic data capture (KoboCollect, REDCap) and audit-trail governance.',
          '<strong>• Ethical AI in Resource-Limited Settings:</strong> Regulatory guardrails, bias mitigation, and patient privacy compliance.'
        ],
        img: './Ease Africa_files/activity-hero-capacity-building.jpg',
        alt: 'Professional training and capacity building lecture in Addis Ababa',
        selectVal: 'Professional Capacity Building & Institutional Training'
      }
    ];

    let activeDomainIdx = 0;
    const tabs = consExplorer.querySelectorAll('[data-domain-tab]');
    const dBadge = document.getElementById('domain-badge');
    const dTitle = document.getElementById('domain-title');
    const dDesc = document.getElementById('domain-desc');
    const dBullets = document.getElementById('domain-bullets');
    const dImg = document.getElementById('domain-img');
    const dReqBtn = document.getElementById('domain-request-btn');

    function renderDomain(idx) {
      const item = domainsData[idx];
      if (!item) return;
      activeDomainIdx = idx;
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', String(i === idx));
      });
      dBadge.textContent = item.badge;
      dTitle.textContent = item.title;
      dDesc.textContent = item.desc;
      dBullets.innerHTML = item.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('');
      dImg.src = item.img;
      dImg.alt = item.alt;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderDomain(Number(tab.dataset.domainTab));
      });
    });

    if (dReqBtn) {
      dReqBtn.addEventListener('click', function () {
        const domainSelect = document.getElementById('cons-domain');
        const item = domainsData[activeDomainIdx];
        if (domainSelect && item) {
          domainSelect.value = item.selectVal;
          domainSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
          showToast('Pre-selected: ' + item.badge);
        }
      });
    }
  }

  // 15. Homepage Flagship Platform Spotlight Switcher (index.html)
  const homeSpotlight = document.getElementById('home-platform-spotlight');
  if (homeSpotlight) {
    const platforms = [
      {
        tag: 'Flagship Clinical AI · Hepatitis B & C',
        title: 'HEPAI: Automated Fibrosis Staging & Hub-and-Spoke Linkage',
        desc: 'Synthesizes HBsAg, HBV DNA viral load, ALT, and platelets into APRI & FIB-4 triage scores against WHO and Ethiopian guidelines — connecting rural clinics with referral hospitals.',
        metrics: ['APRI & FIB-4 Auto-Scoring', 'Hub-and-Spoke Tele-Consult', 'Birth-Dose HepB Tracking'],
        ctaText: 'Try Live HEPAI Calculator',
        ctaHref: 'ai-solutions.html#hepai-sandbox',
        img: './Ease Africa_files/activity-clinical-research-ai-lab.jpg',
        alt: 'Ethiopia AI Health Innovation Lab'
      },
      {
        tag: 'Predictive Adherence · Ethio Telecom IVR',
        title: 'SmartCare Adhere-ET & TB-Guard Default Prevention',
        desc: 'Flags patients at risk of missing TB, HIV, or chronic NCD refills using Medication Possession Ratio (MPR) analytics and dispatches automated Amharic IVR voice calls without internet.',
        metrics: ['Predictive MPR Risk Alerts', 'No-Smartphone IVR Voice Calls', 'MDR-TB Prevention'],
        ctaText: 'Watch TB-Guard + IVR Demo',
        ctaHref: 'ai-solutions.html#showcase',
        img: './Ease Africa_files/activity-community-outreach-fsw.jpg',
        alt: 'Community health outreach and adherence support'
      },
      {
        tag: 'Indigenous NLP · 4 Ethiopian Languages',
        title: 'Offline-Ready Multilingual Health Bots',
        desc: 'Private, culturally grounded clinical triage and adolescent SRHR counseling in Amharic, Afaan Oromoo, Anywaa, and Nuer — built for rural health extension workers.',
        metrics: ['Amharic & Afaan Oromoo', 'Anywaa & Nuer Support', 'Offline-Capable Job Aids'],
        ctaText: 'Preview 4-Language Bot',
        ctaHref: 'ai-solutions.html#nlp-preview',
        img: './Ease Africa_files/activity-sovereign-ai-clinical.jpg',
        alt: 'Clinician and data scientist reviewing local-language AI tablet'
      }
    ];

    const tabs = homeSpotlight.querySelectorAll('[data-home-tab]');
    const tagEl = document.getElementById('home-spot-tag');
    const titleEl = document.getElementById('home-spot-title');
    const descEl = document.getElementById('home-spot-desc');
    const metricsEl = document.getElementById('home-spot-metrics');
    const ctaEl = document.getElementById('home-spot-cta');
    const imgEl = document.getElementById('home-spot-img');

    function renderHomeSpot(idx) {
      const p = platforms[idx];
      if (!p) return;
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', String(i === idx));
      });
      tagEl.textContent = p.tag;
      titleEl.textContent = p.title;
      descEl.textContent = p.desc;
      metricsEl.innerHTML = p.metrics.map(function (m) {
        return '<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-[#0f4044] border border-amber-300/60 text-[11px] font-semibold">' + m + '</span>';
      }).join('');
      ctaEl.href = p.ctaHref;
      ctaEl.textContent = p.ctaText + ' →';
      imgEl.src = p.img;
      imgEl.alt = p.alt;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderHomeSpot(Number(tab.dataset.homeTab));
      });
    });
  }

  // 16. AI & Digital Health Solutions Directory Filter (ai-solutions.html)
  const dirFilters = document.querySelectorAll('[data-dir-filter]');
  const dirCards = document.querySelectorAll('[data-dir-cat]');
  if (dirFilters.length && dirCards.length) {
    dirFilters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cat = btn.dataset.dirFilter;
        dirFilters.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        dirCards.forEach(function (card) {
          card.style.display = (cat === 'all' || card.dataset.dirCat === cat) ? '' : 'none';
        });
      });
    });
  }

  // 17. Animated Achievements Count-Up & Staggered Reveal (index.html)
  const achievementsSection = document.getElementById('achievements');
  if (achievementsSection) {
    const achievementCards = achievementsSection.querySelectorAll('.achievement-card');
    const counters = achievementsSection.querySelectorAll('[data-count-target]');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animated = false;

    function runAchievementsAnimation() {
      if (animated) return;
      animated = true;

      achievementCards.forEach(function (card) {
        card.classList.add('is-revealed');
      });

      if (prefersReduced) return;

      counters.forEach(function (el) {
        const target = Number(el.dataset.countTarget);
        const prefix = el.dataset.countPrefix || '';
        const suffix = el.dataset.countSuffix || '';
        if (!isFinite(target)) return;

        const duration = 1350;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(target * eased);
          el.textContent = prefix + current.toLocaleString('en-US') + suffix;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = prefix + target.toLocaleString('en-US') + suffix;
          }
        }

        requestAnimationFrame(tick);
      });
    }

    if ('IntersectionObserver' in window && !prefersReduced) {
      const achObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runAchievementsAnimation();
            achObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      achObserver.observe(achievementsSection);
    } else {
      runAchievementsAnimation();
    }
  }

  // 18. Interactive Ethiopia Regional Footprint Map (programs.html)
  const regionSection = document.getElementById('regional-footprint');
  if (regionSection) {
    const regions = {
      addis: {
        badge: 'National Hub & Municipal Pre-MoU',
        title: 'Addis Ababa',
        short: 'TB-Guard Pre-MoU (AACAHB), AAU AI Training, MoH/AHRI/AI Institute & Mental Health Campaigns',
        desc: 'Headquarters, SmartCare Adhere-ET & TB-Guard pilot (pre-MoU with AACAHB), Graduate AI & Health Informatics trainings with Addis Ababa University (AAU), national policy & AI validation with MoH, AHRI, Ethiopian AI Institute, Africa CDC, and annual Mental Health & Substance Abuse awareness campaigns.',
        tags: ['TB-Guard Pre-MoU', 'AAU Graduate AI', 'Mental Health Campaign', '400+ Social Campaigns'],
        partners: 'AACAHB, MoH, AHRI, Ethiopian AI Institute, Africa CDC, Addis Ababa University',
        langs: 'Languages: Amharic, Afaan Oromoo'
      },
      debre_birhan: {
        badge: 'North Shewa · Chronic Care & Training',
        title: 'Debre Birhan & North Shewa (Epherata Gidem)',
        short: '5 Tsebel Care Re-Integration Sites, Epherata Gidem COVID-19 Eval & Victory College',
        desc: 'Integrated community health promotion & chronic care re-integration across 5 Tsebel sites around Debre Birhan (DM, HIV, Mental Health care interrupters), Epherata Gidem COVID-19 end-project evaluation, and Victory College of Health Science training.',
        tags: ['5 Tsebel Sites', 'Epherata Gidem Eval', 'Victory College Debre Birhan', 'Bulga AMR'],
        partners: 'Victory College of Health Science, North Shewa Health Facilities',
        langs: 'Languages: Amharic'
      },
      dessie: {
        badge: 'Academic & Health Informatics Training',
        title: 'Dessie',
        short: 'Graduate AI & Health Informatics Training at Victory College of Health Science',
        desc: 'Delivered AI & Health Informatics capacity building and clinical data science trainings with Victory College of Health Science (Dessie campus), equipping regional healthcare professionals.',
        tags: ['Victory College Dessie', 'AI for Healthcare Professionals'],
        partners: 'Victory College of Health Science (Dessie)',
        langs: 'Languages: Amharic'
      },
      debre_markos: {
        badge: '4-Year Mental Health Initiative',
        title: 'Debre Markos',
        short: 'Substance Abuse & Mental Health Awareness Campaign & Panel Discussions',
        desc: 'Annual month-long Substance Abuse and Mental Health Awareness campaign featuring community panel discussions, youth engagement, and social media outreach.',
        tags: ['Mental Health Campaign', 'Youth & Substance Abuse'],
        partners: 'Regional Health & Community Networks',
        langs: 'Languages: Amharic'
      },
      gonder: {
        badge: '4-Year Mental Health Initiative',
        title: 'Gonder',
        short: 'Substance Abuse & Mental Health Awareness Campaign',
        desc: 'Part of EASE AFRICA’s 4 consecutive years of annual Substance Abuse and Mental Health Awareness campaigns combining social media mobilization and panel discussions.',
        tags: ['Mental Health Campaign', 'Panel Discussions'],
        partners: 'Regional Academic & Community Partners',
        langs: 'Languages: Amharic'
      },
      afar: {
        badge: 'Regional Clinical AI Pilots',
        title: 'Afar Region',
        short: 'HEPAI Hepatitis AI & TB-Guard Adherence Pilots with Afar RHB',
        desc: 'Active regional pilots for both HEPAI (Hepatitis Comprehensive Care Hub-and-Spoke CDSS) and TB-Guard adherence & IVR escalation in collaboration with the Afar Regional Health Bureau.',
        tags: ['HEPAI Pilot', 'TB-Guard Pilot', 'Chronic Care Adherence'],
        partners: 'Afar Regional Health Bureau (RHB)',
        langs: 'Languages: Amharic, Regional Outreach'
      },
      gambella: {
        badge: '5 Refugee Camps & Indigenous NLP',
        title: 'Gambella Region (5 Refugee Camps)',
        short: '5-Camp Nutrition/Health Screening, Anywaa & Nuer Bots, Mental Health Campaign',
        desc: 'Mass nutrition & health screening, specialized service integration, and surveillance across 5 Gambella Refugee Camps; deployment of Anywaa & Nuer local-language health bots; and mental health awareness campaigns.',
        tags: ['5 Refugee Camps', 'Nutrition & Health Screening', 'Anywaa & Nuer NLP', 'Mental Health Campaign'],
        partners: 'Gambella Regional Health Bureau (RHB), Refugees and Returnees Service (RRS)',
        langs: 'Languages: Anywaa, Nuer, Amharic'
      },
      assosa: {
        badge: '4-Year Mental Health Initiative',
        title: 'Assosa (Benishangul-Gumuz)',
        short: 'Substance Abuse & Mental Health Awareness Campaign',
        desc: 'Annual Substance Abuse and Mental Health Awareness campaign engaging youth, community leaders, and health workers through panel discussions and digital outreach.',
        tags: ['Mental Health Campaign', 'Community Outreach'],
        partners: 'Regional Health & Youth Networks',
        langs: 'Languages: Amharic'
      },
      southwest: {
        badge: 'South West Ethiopia · Clinical AI & AMR',
        title: 'Mizan, Bonga & South West Ethiopia',
        short: 'HEPAI Hepatitis AI Pilot & Private-Sector AMR Stewardship (Mizan, Bonga)',
        desc: 'Active clinical pilot of the HEPAI Hub-and-Spoke Hepatitis AI CDSS in South West Ethiopia, alongside 3-week private health sector Antimicrobial Resistance (AMR) stewardship in Mizan and Bonga.',
        tags: ['HEPAI Pilot (South West)', 'AMR: Mizan & Bonga', 'One Health AMR Tool'],
        partners: 'South West Regional Health Hubs & Private Clinics',
        langs: 'Languages: Amharic, Regional Languages'
      },
      south_central: {
        badge: 'Sidama, Central & South Ethiopia',
        title: 'Sidama, Central & South Ethiopia',
        short: 'AMR Stewardship (Sidama) & Mental Health Campaigns (Central & South Ethiopia)',
        desc: 'Private-sector AMR stewardship campaign and One Health early-warning deployment in Sidama, paired with annual Mental Health & Substance Abuse awareness campaigns in Central and South Ethiopia.',
        tags: ['AMR: Sidama', 'Central Ethiopia Campaign', 'South Ethiopia Campaign'],
        partners: 'Regional Health Bureaus & Private Health Sector',
        langs: 'Languages: Amharic, Regional Languages'
      },
      oromia_south: {
        badge: 'Oromia South · One Health AMR',
        title: 'Bale & Yabelo',
        short: '3-Week Private-Sector AMR Stewardship & One Health Early-Warning',
        desc: 'Antimicrobial Resistance (AMR) stewardship campaign across private health providers in Bale and Yabelo, supported by EASE AFRICA’s digital One Health AMR early-warning tool.',
        tags: ['AMR: Bale & Yabelo', 'One Health Early-Warning'],
        partners: 'Private Health Sector & Local Health Offices',
        langs: 'Languages: Afaan Oromoo, Amharic'
      },
      east: {
        badge: 'Eastern Ethiopia · Dire Dawa, Harar & Chiro',
        title: 'Dire Dawa, Harar & Chiro (with Bulga)',
        short: 'Dire Dawa HB, Haramaya Univ, Mental Health Campaigns & AMR (Harar, Chiro, Bulga)',
        desc: 'Institutional collaboration with Dire Dawa Health Bureau and Haramaya University; Mental Health & Substance Abuse campaigns in Harar and Dire Dawa; and AMR stewardship across Harar, Chiro, and Bulga.',
        tags: ['Dire Dawa HB', 'Haramaya University', 'AMR: Harar, Chiro, Bulga', 'Mental Health Campaign'],
        partners: 'Dire Dawa Health Bureau (HB), Haramaya University',
        langs: 'Languages: Afaan Oromoo, Amharic'
      }
    };

    const mapContainer = document.getElementById('eth-map-container');
    const tooltip = document.getElementById('eth-map-tooltip');
    const pins = regionSection.querySelectorAll('[data-map-pin]');
    const rBadge = document.getElementById('region-badge');
    const rTitle = document.getElementById('region-title');
    const rDesc = document.getElementById('region-desc');
    const rTags = document.getElementById('region-tags');
    const rPartners = document.getElementById('region-partners');
    const rLangs = document.getElementById('region-langs');

    function renderRegion(key, pinEl, showTip) {
      const data = regions[key];
      if (!data) return;
      pins.forEach(function (p) {
        p.classList.toggle('is-active', p.dataset.mapPin === key);
      });
      rBadge.textContent = data.badge;
      rTitle.textContent = data.title;
      rDesc.textContent = data.desc;
      rTags.innerHTML = data.tags.map(function (tag) {
        return '<span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-semibold">' + tag + '</span>';
      }).join('');
      rPartners.textContent = data.partners;
      rLangs.textContent = data.langs;

      if (showTip && pinEl && tooltip && mapContainer) {
        const containerRect = mapContainer.getBoundingClientRect();
        const circle = pinEl.querySelector('circle:nth-of-type(2)') || pinEl;
        const pinRect = circle.getBoundingClientRect();
        const left = pinRect.left - containerRect.left + pinRect.width / 2;
        const top = pinRect.top - containerRect.top;
        tooltip.innerHTML = '<strong style="color:#fde68a;display:block;margin-bottom:2px;">' + data.title + '</strong>' + data.short;
        tooltip.style.left = Math.max(90, Math.min(containerRect.width - 90, left)) + 'px';
        tooltip.style.top = Math.max(55, top) + 'px';
        tooltip.classList.add('is-visible');
      }
    }

    pins.forEach(function (pin) {
      const key = pin.dataset.mapPin;
      pin.addEventListener('mouseenter', function () {
        renderRegion(key, pin, true);
      });
      pin.addEventListener('focus', function () {
        renderRegion(key, pin, true);
      });
      pin.addEventListener('click', function () {
        renderRegion(key, pin, true);
      });
      pin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderRegion(key, pin, true);
        }
      });
    });

    if (mapContainer && tooltip) {
      mapContainer.addEventListener('mouseleave', function () {
        tooltip.classList.remove('is-visible');
      });
    }

    renderRegion('addis', regionSection.querySelector('[data-map-pin="addis"]'), false);
  }

  // 19. Resource & Knowledge Hub Filter (programs.html)
  const resFilters = document.querySelectorAll('[data-res-filter]');
  const resCards = document.querySelectorAll('[data-res-cat]');
  if (resFilters.length && resCards.length) {
    resFilters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cat = btn.dataset.resFilter;
        resFilters.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        resCards.forEach(function (card) {
          card.style.display = (cat === 'all' || card.dataset.resCat === cat) ? '' : 'none';
        });
      });
    });
  }
});
