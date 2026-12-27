(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function copyText(str, cb) {
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      cb(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(function () { cb(true); }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  /* ---------- CV Page Interactions ---------- */
  var paperToggleBtn = document.getElementById('paperToggleBtn');
  var paperLabel = document.getElementById('paperLabel');
  if (paperToggleBtn && paperLabel) {
    paperToggleBtn.addEventListener('click', function () {
      var isPaper = document.body.classList.toggle('paper-mode');
      paperToggleBtn.setAttribute('aria-pressed', String(isPaper));
      paperLabel.textContent = isPaper ? 'Dark View' : 'Paper View';
    });
  }

  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  var copyCvBtn = document.getElementById('copyCvEmail');
  var copyNote = document.getElementById('cvCopyNote');
  if (copyCvBtn && copyNote) {
    copyCvBtn.addEventListener('click', function () {
      copyText('bokshiruhulamin@gmail.com', function () {
        copyNote.textContent = 'Copied!';
        setTimeout(function () { copyNote.textContent = ''; }, 1800);
      });
    });
  }

  var skillBtns = document.querySelectorAll('[data-skill-cat]');
  var skillGroups = document.querySelectorAll('[data-skill-group]');
  if (skillBtns.length && skillGroups.length) {
    skillBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-skill-cat');
        skillBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        skillGroups.forEach(function (g) {
          g.hidden = !(cat === 'all' || g.getAttribute('data-skill-group') === cat);
        });
      });
    });
  }

  /* ---------- 1. Mobile Navigation Drawer & Scrollspy ---------- */
  var navToggle = document.getElementById('navToggle');
  var mobileDrawer = document.getElementById('mobileDrawer');

  function closeMobileDrawer(restoreFocus) {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) navToggle.focus();
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('open', !expanded);
    });
    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeMobileDrawer(false); });
    });
    document.addEventListener('click', function (e) {
      if (mobileDrawer.classList.contains('open') && !mobileDrawer.contains(e.target) && !navToggle.contains(e.target)) {
        closeMobileDrawer(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && mobileDrawer.classList.contains('open')) {
        closeMobileDrawer(false);
      }
    });
  }

  var spyLinks = document.querySelectorAll('[data-spy]');
  var spySections = ['work', 'about', 'opensource', 'contact'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          spyLinks.forEach(function (a) {
            var active = a.getAttribute('data-spy') === id;
            a.classList.toggle('active', active);
            if (active) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    spySections.forEach(function (sec) { spyObserver.observe(sec); });
  }

  var backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 2. Scroll Reveal & Pointer Radial Glow ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.glow-surface').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- 3. ShieldDNS Live Resolver Engine ---------- */
  var dnsMode = 'strict';
  var recordType = 'A';
  var totalQueries = 0;
  var blockedQueries = 0;
  var latencySum = 0;
  var latencyHistory = [];
  var packetPulseCallback = null;

  var exactBlockedDomains = new Set([
    'doubleclick.net',
    'googlesyndication.com',
    'googleadservices.com',
    'graph.facebook.com',
    'app-measurement.com',
    'scorecardresearch.com'
  ]);
  var blockedLabelTokens = new Set([
    'ad', 'ads', 'adserver', 'adservice', 'track', 'tracker',
    'telemetry', 'analytics', 'pixel', 'metrics', 'doubleclick', 'googlesyndication'
  ]);

  var dnsLog = document.getElementById('dnsLog');
  var dnsForm = document.getElementById('dnsForm');
  var dnsInput = document.getElementById('dnsInput');
  var statTotal = document.getElementById('statTotal');
  var statBlocked = document.getElementById('statBlocked');
  var statRate = document.getElementById('statRate');
  var statLatency = document.getElementById('statLatency');
  var dnsSparkline = document.getElementById('dnsSparkline');

  function matchShieldDns(domain, mode, rtype) {
    var clean = String(domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/:\d+$/, '');
    if (!clean) return null;
    var labels = clean.split('.').filter(Boolean);
    var matchedRule = null;

    if (mode === 'strict') {
      exactBlockedDomains.forEach(function (d) {
        if (!matchedRule && (clean === d || clean.endsWith('.' + d))) {
          matchedRule = 'HaGeZi-Multi (' + d + ')';
        }
      });
      if (!matchedRule) {
        for (var i = 0; i < labels.length; i++) {
          if (blockedLabelTokens.has(labels[i])) {
            matchedRule = 'OISD-Full (label: ' + labels[i] + ')';
            break;
          }
        }
      }
    }

    var isBlocked = Boolean(matchedRule);
    var latency = isBlocked ? +(0.2 + Math.random() * 0.45).toFixed(2) : +(2.8 + Math.random() * 3.4).toFixed(2);
    var answer = isBlocked
      ? (rtype === 'AAAA' ? '::' : (rtype === 'HTTPS' ? '0 .' : '0.0.0.0'))
      : (rtype === 'AAAA' ? '2606:4700::6810:84e5' : (rtype === 'HTTPS' ? '1 . alpn="h2,h3"' : '140.82.121.4'));

    return {
      domain: clean,
      rtype: rtype,
      blocked: isBlocked,
      rule: matchedRule || 'Upstream DoH (1.1.1.1)',
      status: isBlocked ? 'NXDOMAIN' : 'NOERROR',
      answer: answer,
      latency: latency
    };
  }

  function renderSparkline() {
    if (!dnsSparkline) return;
    var bars = latencyHistory.slice(-16);
    var maxLat = 7.0;
    var html = '';
    for (var i = 0; i < bars.length; i++) {
      var item = bars[i];
      var h = Math.max(3, Math.min(20, Math.round((item.latency / maxLat) * 20)));
      var x = i * 9 + 1;
      var y = 22 - h;
      var fill = item.blocked ? '#f2b04e' : '#2ee6a8';
      html += '<rect x="' + x + '" y="' + y + '" width="6" height="' + h + '" rx="1.5" fill="' + fill + '"/>';
    }
    dnsSparkline.innerHTML = html;
  }

  function appendDnsResult(res, emitPulse) {
    if (!res || !dnsLog) return;
    totalQueries += 1;
    if (res.blocked) blockedQueries += 1;
    latencySum += res.latency;
    latencyHistory.push(res);
    if (latencyHistory.length > 16) latencyHistory.shift();

    if (statTotal) statTotal.textContent = String(totalQueries);
    if (statBlocked) statBlocked.textContent = String(blockedQueries);
    if (statRate) statRate.textContent = Math.round((blockedQueries / totalQueries) * 100) + '%';
    if (statLatency) statLatency.textContent = (latencySum / totalQueries).toFixed(1) + ' ms';
    renderSparkline();

    if (emitPulse && typeof packetPulseCallback === 'function') {
      packetPulseCallback(res.blocked);
    }

    var item = document.createElement('div');
    item.className = 'log-item';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'log-btn';
    btn.setAttribute('aria-expanded', 'false');

    var domSpan = document.createElement('span');
    domSpan.className = 'log-domain';
    domSpan.textContent = res.rtype + ' ' + res.domain;

    var statusSpan = document.createElement('span');
    statusSpan.className = 'log-status num-tabular ' + (res.blocked ? 'blocked' : 'allowed');
    statusSpan.textContent = (res.blocked ? 'BLOCKED · ' : 'ALLOWED · ') + res.latency.toFixed(1) + ' ms';

    var dig = document.createElement('pre');
    dig.className = 'dig-inspector';
    dig.hidden = true;
    dig.textContent =
      ';; ->>HEADER<<- opcode: QUERY, status: ' + res.status + '\n' +
      ';; QUESTION SECTION: ' + res.domain + '. IN ' + res.rtype + '\n' +
      ';; ANSWER SECTION: ' + res.domain + '. 60 IN ' + res.rtype + ' ' + res.answer + '\n' +
      ';; RULE: ' + res.rule + ' | Query time: ' + res.latency.toFixed(2) + ' msec';

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      dig.hidden = open;
      item.classList.toggle('inspected', !open);
    });

    btn.appendChild(domSpan);
    btn.appendChild(statusSpan);
    item.appendChild(btn);
    item.appendChild(dig);
    dnsLog.prepend(item);

    while (dnsLog.children.length > 4) {
      dnsLog.removeChild(dnsLog.lastElementChild);
    }
  }

  if (dnsLog) {
    ['github.com', 'adobe.com', 'telemetry.mozilla.org', 'ads.doubleclick.net'].forEach(function (d) {
      appendDnsResult(matchShieldDns(d, dnsMode, recordType), false);
    });
  }

  document.querySelectorAll('[data-dns-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      dnsMode = btn.getAttribute('data-dns-mode') || 'strict';
      document.querySelectorAll('[data-dns-mode]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (dnsInput && dnsInput.value) appendDnsResult(matchShieldDns(dnsInput.value, dnsMode, recordType), true);
    });
  });

  document.querySelectorAll('[data-rtype]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      recordType = btn.getAttribute('data-rtype') || 'A';
      document.querySelectorAll('[data-rtype]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (dnsInput && dnsInput.value) appendDnsResult(matchShieldDns(dnsInput.value, dnsMode, recordType), true);
    });
  });

  document.querySelectorAll('[data-domain]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dom = btn.getAttribute('data-domain');
      if (dnsInput) dnsInput.value = dom;
      appendDnsResult(matchShieldDns(dom, dnsMode, recordType), true);
    });
  });

  if (dnsForm) {
    dnsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (dnsInput) appendDnsResult(matchShieldDns(dnsInput.value, dnsMode, recordType), true);
    });
  }

  var burstBtn = document.getElementById('dnsBurstBtn');
  var burstQueue = [
    'ads.doubleclick.net', 'bangladesh.gov.bd', 'analytics.tiktok.com', 'kernel.org',
    'pixel.facebook.com', 'adobe.com', 'metrics.icloud.com', 'github.com',
    'adservice.google.com', 'go.dev'
  ];
  var burstRunning = false;
  if (burstBtn) {
    burstBtn.addEventListener('click', function () {
      if (burstRunning) return;
      burstRunning = true;
      burstBtn.disabled = true;
      var idx = 0;
      var timer = setInterval(function () {
        if (idx >= burstQueue.length) {
          clearInterval(timer);
          burstRunning = false;
          burstBtn.disabled = false;
          return;
        }
        appendDnsResult(matchShieldDns(burstQueue[idx], dnsMode, recordType), true);
        idx += 1;
      }, reduced ? 20 : 150);
    });
  }

  /* ---------- 4. Project Category Filter Reflow ---------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  var filterTargets = document.querySelectorAll('[data-category]');
  var interactiveSplit = document.getElementById('interactiveSplit');
  var workCount = document.getElementById('workCount');

  function applyProjectFilter(cat) {
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === cat));
    });
    var visibleTotal = 0;
    filterTargets.forEach(function (item) {
      var match = cat === 'all' || item.getAttribute('data-category') === cat;
      item.hidden = !match;
      if (match) visibleTotal += 1;
    });
    if (interactiveSplit) {
      var visiblePanels = interactiveSplit.querySelectorAll('.project-panel:not([hidden])').length;
      interactiveSplit.hidden = visiblePanels === 0;
      interactiveSplit.classList.toggle('single-col', visiblePanels === 1);
    }
    if (workCount) {
      var label = visibleTotal === 1 ? '1 project' : visibleTotal + ' projects';
      if (cat === 'security') label += ' (+ ShieldDNS flagship)';
      workCount.textContent = label;
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyProjectFilter(btn.getAttribute('data-filter'));
    });
  });

  /* ---------- 5. Tenda F6 Flash Memory Inspector & Night UI ---------- */
  var flashSegments = {
    boot: { range: '0x000000–0x01FFFF', title: 'U-Boot Stage 2 (128 KB)', desc: 'Uncompressed MIPS bootloader, GPIO LED initialization, and SPI flash partition table.' },
    kernel: { range: '0x020000–0x0B3FFF', title: 'LZMA RTOS Kernel (592 KB)', desc: 'Stripped IPv4/NAT stack, Wi-Fi driver, and minimal socket layer.' },
    ui: { range: '0x0B4000–0x0DCFFF', title: 'Gzipped Web UI (164 KB)', desc: 'Inlined HTML/CSS/JS control panel with OLED night mode and zero external CDN calls.' },
    dns: { range: '0x0DD000–0x0FFFFF', title: 'DNS Controls & NVRAM (140 KB)', desc: 'Custom resolver forwarder config, blocklist cache stub, and persistent router settings.' }
  };

  var flashInspector = document.getElementById('flashInspector');
  document.querySelectorAll('[data-seg]').forEach(function (el) {
    el.addEventListener('click', function () {
      var seg = el.getAttribute('data-seg');
      var info = flashSegments[seg];
      if (!info) return;
      document.querySelectorAll('[data-seg]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-seg') === seg));
      });
      if (flashInspector) {
        flashInspector.innerHTML = '<code>' + info.range + '</code> · <strong>' + info.title + '</strong> — ' + info.desc;
      }
    });
  });

  var nightToggle = document.getElementById('nightToggle');
  var routerDemo = document.getElementById('routerDemo');
  var nightLabel = document.getElementById('nightLabel');
  if (nightToggle && routerDemo && nightLabel) {
    nightToggle.addEventListener('click', function () {
      var isNight = routerDemo.classList.toggle('night');
      nightToggle.setAttribute('aria-pressed', String(isNight));
      nightLabel.textContent = isNight ? 'OLED Night UI: On' : 'OLED Night UI: Off';
    });
  }

  /* ---------- 6. SceneForge Procedural Timeline Lab ---------- */
  var sfStageSvg = document.getElementById('sfStageSvg');
  var sfPlayBtn = document.getElementById('sfPlayBtn');
  var sfPlayIcon = document.getElementById('sfPlayIcon');
  var sfScrubber = document.getElementById('sfScrubber');
  var sfScrubFill = document.getElementById('sfScrubFill');
  var sfTimecode = document.getElementById('sfTimecode');
  var beatBtns = document.querySelectorAll('[data-beat]');

  var sfPlaying = !reduced;
  var sfTime = 1.5;
  var sfRaf = null;
  var sfLastTs = 0;

  function renderSceneForgeFrame(t) {
    var beat = t < 4 ? 'hook' : (t < 18 ? 'diagram' : 'outro');
    beatBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-beat') === beat));
    });
    if (sfScrubFill) sfScrubFill.style.width = ((t / 24) * 100).toFixed(1) + '%';
    if (sfScrubber) sfScrubber.setAttribute('aria-valuenow', String(Math.floor(t)));
    if (sfTimecode) {
      var sec = String(Math.floor(t)).padStart(2, '0');
      sfTimecode.textContent = '00:' + sec + ' / 00:24';
    }
    if (!sfStageSvg) return;

    if (beat === 'hook') {
      var p = Math.min(1, t / 1.8);
      var ease = 1 - Math.pow(1 - p, 3);
      var yOffset = Math.round((1 - ease) * 18);
      sfStageSvg.innerHTML =
        '<rect x="18" y="18" width="284" height="144" rx="8" fill="none" stroke="#1e2a33"/>' +
        '<text x="34" y="' + (68 + yOffset) + '" fill="#f1f5f4" font-family="Bricolage Grotesque,sans-serif" font-size="22" font-weight="800" opacity="' + ease.toFixed(2) + '">Ship Fast Video.</text>' +
        '<text x="34" y="' + (92 + yOffset) + '" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="10.5" opacity="' + ease.toFixed(2) + '">ease-out · cubic-bezier(.23,1,.32,1)</text>' +
        '<rect x="34" y="114" width="' + Math.round(140 * ease) + '" height="4" rx="2" fill="#2ee6a8"/>';
    } else if (beat === 'diagram') {
      var phase = (t - 4) / 14;
      var pan = Math.sin(phase * Math.PI * 2) * 8;
      var dash = Math.round(-phase * 180);
      sfStageSvg.innerHTML =
        '<g transform="translate(' + pan.toFixed(1) + ',0)">' +
        '<path d="M72 90 C120 40, 200 40, 248 90" fill="none" stroke="#2ee6a8" stroke-width="2" stroke-dasharray="6 4" stroke-dashoffset="' + dash + '"/>' +
        '<path d="M72 90 C120 140, 200 140, 248 90" fill="none" stroke="#f2b04e" stroke-width="2" stroke-dasharray="6 4" stroke-dashoffset="' + (-dash) + '"/>' +
        '<rect x="40" y="72" width="64" height="36" rx="8" fill="#10171c" stroke="#2ee6a8"/>' +
        '<text x="72" y="94" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10">Script</text>' +
        '<rect x="128" y="26" width="64" height="32" rx="8" fill="#10171c" stroke="#2b3b47"/>' +
        '<text x="160" y="46" text-anchor="middle" fill="#a2b3af" font-family="JetBrains Mono,monospace" font-size="9.5">Parser</text>' +
        '<rect x="216" y="72" width="64" height="36" rx="8" fill="#10171c" stroke="#f2b04e"/>' +
        '<text x="248" y="94" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10">Render</text>' +
        '</g>';
    } else {
      var oPhase = (t - 18) / 6;
      var bars = '';
      for (var b = 0; b < 14; b++) {
        var bh = 8 + Math.abs(Math.sin(oPhase * 10 + b * 0.7)) * 28;
        bars += '<rect x="' + (68 + b * 13) + '" y="' + (124 - bh / 2).toFixed(1) + '" width="7" height="' + bh.toFixed(1) + '" rx="3.5" fill="' + (b % 3 === 0 ? '#f2b04e' : '#2ee6a8') + '"/>';
      }
      sfStageSvg.innerHTML =
        '<text x="160" y="64" text-anchor="middle" fill="#f1f5f4" font-family="Bricolage Grotesque,sans-serif" font-size="20" font-weight="800">Auto-Ducked Outro</text>' +
        bars;
    }
  }

  function sfTick(ts) {
    if (!sfPlaying) { sfRaf = null; return; }
    if (sfLastTs) {
      sfTime += (ts - sfLastTs) / 1000;
      if (sfTime >= 24) sfTime = 0;
    }
    sfLastTs = ts;
    renderSceneForgeFrame(sfTime);
    sfRaf = requestAnimationFrame(sfTick);
  }

  function syncPlayIcon() {
    if (!sfPlayBtn || !sfPlayIcon) return;
    sfPlayBtn.setAttribute('aria-pressed', String(sfPlaying));
    sfPlayBtn.setAttribute('aria-label', sfPlaying ? 'Pause timeline playback' : 'Play timeline playback');
    sfPlayIcon.innerHTML = sfPlaying
      ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
      : '<polygon points="6 4 20 12 6 20 6 4"/>';
  }

  if (sfStageSvg) {
    renderSceneForgeFrame(sfTime);
    syncPlayIcon();
    if ('IntersectionObserver' in window && !reduced) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && sfPlaying && !document.hidden) {
          sfLastTs = 0;
          if (!sfRaf) sfRaf = requestAnimationFrame(sfTick);
        } else if (sfRaf) {
          cancelAnimationFrame(sfRaf);
          sfRaf = null;
        }
      }).observe(sfStageSvg);
    }
  }

  if (sfPlayBtn) {
    sfPlayBtn.addEventListener('click', function () {
      sfPlaying = !sfPlaying;
      syncPlayIcon();
      if (sfPlaying && !sfRaf && !reduced) {
        sfLastTs = 0;
        sfRaf = requestAnimationFrame(sfTick);
      } else if (!sfPlaying && sfRaf) {
        cancelAnimationFrame(sfRaf);
        sfRaf = null;
      }
    });
  }

  beatBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-beat');
      sfTime = key === 'hook' ? 1.5 : (key === 'diagram' ? 6.0 : 19.5);
      renderSceneForgeFrame(sfTime);
    });
  });

  if (sfScrubber) {
    sfScrubber.addEventListener('click', function (e) {
      var r = sfScrubber.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      sfTime = ratio * 24;
      renderSceneForgeFrame(sfTime);
    });
    sfScrubber.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { sfTime = Math.min(24, sfTime + 2); renderSceneForgeFrame(sfTime); }
      if (e.key === 'ArrowLeft') { sfTime = Math.max(0, sfTime - 2); renderSceneForgeFrame(sfTime); }
    });
  }

  /* ---------- 7. sqlmap PR Toggle & Copy Email ---------- */
  var prToggle = document.getElementById('prToggle');
  var prDetails = document.getElementById('prDetails');
  if (prToggle && prDetails) {
    prToggle.addEventListener('click', function () {
      var expanded = prToggle.getAttribute('aria-expanded') === 'true';
      prToggle.setAttribute('aria-expanded', String(!expanded));
      prDetails.hidden = expanded;
    });
  }

  var copyBtn = document.getElementById('copyEmailBtn');
  var copyFeedback = document.getElementById('copyFeedback');
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', function () {
      copyText('bokshiruhulamin@gmail.com', function () {
        copyFeedback.textContent = 'Copied bokshiruhulamin@gmail.com';
      });
    });
  }

  /* ---------- 8. Focus-Trapped Overlays (Drawer, Command Palette, Terminal) ---------- */
  var backdrop = document.getElementById('overlayBackdrop');
  var caseDrawer = document.getElementById('caseDrawer');
  var cmdModal = document.getElementById('cmdModal');
  var termModal = document.getElementById('termModal');
  var activeOverlay = null;
  var lastFocusedEl = null;

  function getFocusables(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return !el.hidden && el.offsetParent !== null; });
  }

  function closeAllOverlays() {
    [caseDrawer, cmdModal, termModal].forEach(function (ov) {
      if (!ov) return;
      ov.classList.remove('open');
      ov.setAttribute('aria-hidden', 'true');
    });
    if (backdrop) backdrop.classList.remove('open');
    document.body.classList.remove('modal-open');
    activeOverlay = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  function openOverlay(el, focusTarget) {
    if (!el) return;
    if (activeOverlay && activeOverlay !== el) closeAllOverlays();
    lastFocusedEl = document.activeElement;
    activeOverlay = el;
    if (backdrop) backdrop.classList.add('open');
    document.body.classList.add('modal-open');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (!cmdModal) return;
      e.preventDefault();
      if (activeOverlay === cmdModal) closeAllOverlays();
      else openCommandPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (activeOverlay) { e.preventDefault(); closeAllOverlays(); }
      else if (mobileDrawer && mobileDrawer.classList.contains('open')) closeMobileDrawer(true);
      return;
    }
    if (e.key === 'Tab' && activeOverlay) {
      var list = getFocusables(activeOverlay);
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  if (backdrop) backdrop.addEventListener('click', closeAllOverlays);

  /* Case-Study Drawer Data */
  var caseStudies = {
    shielddns: {
      tag: 'DNS Firewall · Go',
      title: 'ShieldDNS',
      problem: 'Browser ad-blockers leave smart TVs, mobile apps, and IoT devices exposed. Existing network sinks felt heavy to deploy on low-power Linux boxes.',
      diagram: '<svg viewBox="0 0 420 90" width="100%" aria-hidden="true"><rect x="8" y="25" width="90" height="40" rx="8" fill="#10171c" stroke="#2b3b47"/><text x="53" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="11">LAN :53</text><path d="M98 45 H155" stroke="#2ee6a8" stroke-width="2"/><rect x="155" y="20" width="120" height="50" rx="8" fill="#10171c" stroke="#2ee6a8"/><text x="215" y="43" text-anchor="middle" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="11">Radix Trie</text><text x="215" y="58" text-anchor="middle" fill="#a2b3af" font-family="JetBrains Mono,monospace" font-size="9.5">425k+ Rules</text><path d="M275 34 H325" stroke="#f2b04e" stroke-width="2"/><path d="M275 56 H325" stroke="#2ee6a8" stroke-width="2"/><text x="372" y="37" text-anchor="middle" fill="#f2b04e" font-family="JetBrains Mono,monospace" font-size="10">0.0.0.0</text><text x="372" y="60" text-anchor="middle" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="10">Upstream DoH</text></svg>',
      decisions: [
        'In-memory radix/hash lookup delivers sub-millisecond block decisions.',
        'Auto-syncing blocklist daemon updates without dropping active UDP/TCP listeners.',
        'Single static Go binary with zero external runtime dependencies.'
      ],
      snippet: 'git clone https://github.com/ruhul-amin-xxl/shielddns\ncd shielddns && go run ./cmd/shielddns serve --port 53',
      repo: 'https://github.com/ruhul-amin-xxl/shielddns'
    },
    tendaf6: {
      tag: 'Embedded · 1 MB Flash',
      title: 'Tenda F6 Custom Firmware',
      problem: 'Budget routers ship with 1 MB SPI flash and cluttered legacy web interfaces. Adding dark mode and DNS controls required ruthless byte budgeting.',
      diagram: '<svg viewBox="0 0 420 90" width="100%" aria-hidden="true"><rect x="10" y="25" width="70" height="40" rx="6" fill="#475569"/><text x="45" y="49" text-anchor="middle" fill="#fff" font-family="JetBrains Mono,monospace" font-size="10">Boot</text><rect x="86" y="25" width="160" height="40" rx="6" fill="#0ea5e9"/><text x="166" y="49" text-anchor="middle" fill="#04120c" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">LZMA Kernel (592K)</text><rect x="252" y="25" width="80" height="40" rx="6" fill="#2ee6a8"/><text x="292" y="49" text-anchor="middle" fill="#04120c" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">UI (164K)</text><rect x="338" y="25" width="72" height="40" rx="6" fill="#f2b04e"/><text x="374" y="49" text-anchor="middle" fill="#04120c" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">DNS (140K)</text></svg>',
      decisions: [
        'Gzip-compressed single-file management UI under 164 KB.',
        'Dedicated OLED night theme designed for low-light bedrooms.',
        'Custom DNS forwarder toggle exposed right inside the main status pane.'
      ],
      snippet: '# Inspect flash layout & verify checksum before SPI write\nbinwalk tenda-f6-custom.bin && mtd write tenda-f6-custom.bin firmware',
      repo: 'https://github.com/ruhul-amin-xxl/customwifi-tenda-f6'
    },
    sceneforge: {
      tag: 'Creator Tooling · Motion',
      title: 'SceneForge',
      problem: 'Daily creators lose hours hand-keyframing repetitive explainer callouts in heavy NLE timelines.',
      diagram: '<svg viewBox="0 0 420 90" width="100%" aria-hidden="true"><rect x="12" y="25" width="105" height="40" rx="8" fill="#10171c" stroke="#2b3b47"/><text x="64" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10.5">JSON Script</text><path d="M117 45 H158" stroke="#2ee6a8" stroke-width="2"/><rect x="158" y="25" width="110" height="40" rx="8" fill="#10171c" stroke="#2ee6a8"/><text x="213" y="49" text-anchor="middle" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="10.5">Beat Engine</text><path d="M268 45 H308" stroke="#f2b04e" stroke-width="2"/><rect x="308" y="25" width="100" height="40" rx="8" fill="#10171c" stroke="#f2b04e"/><text x="358" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10.5">1080p60 MP4</text></svg>',
      decisions: [
        'Deterministic easing curves ensure consistent motion pacing across scenes.',
        'Automated audio ducking aligns voiceover peaks with visual transitions.',
        'Modular beat templates allow instant script-to-render iterations.'
      ],
      snippet: 'sceneforge render --script explainer.json --fps 60 --out final.mp4',
      repo: 'https://github.com/ruhul-amin-xxl/sceneforge'
    },
    pexels: {
      tag: 'Web Tool · Media API',
      title: 'pexels-video-downloader',
      problem: 'Editors hunting B-roll waste time navigating multi-page modals just to download clean HD/4K MP4 streams.',
      diagram: '<svg viewBox="0 0 420 90" width="100%" aria-hidden="true"><rect x="16" y="25" width="110" height="40" rx="8" fill="#10171c" stroke="#2b3b47"/><text x="71" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10.5">Query / URL</text><path d="M126 45 H170" stroke="#2ee6a8" stroke-width="2"/><rect x="170" y="25" width="105" height="40" rx="8" fill="#10171c" stroke="#2ee6a8"/><text x="222" y="49" text-anchor="middle" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="10.5">Stream Ranker</text><path d="M275 45 H315" stroke="#2ee6a8" stroke-width="2"/><rect x="315" y="25" width="90" height="40" rx="8" fill="#10171c" stroke="#2b3b47"/><text x="360" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10.5">Direct MP4</text></svg>',
      decisions: [
        'Selects highest-bitrate progressive stream automatically.',
        'Clean zero-bloat interface built for keyboard-first editors.',
        'Predictable filename sanitization for instant NLE import.'
      ],
      snippet: 'git clone https://github.com/ruhul-amin-xxl/pexels-video-downloader\npython downloader.py --query "cyberpunk city" --hd',
      repo: 'https://github.com/ruhul-amin-xxl/pexels-video-downloader'
    },
    wifihack: {
      tag: 'Security · Pentesting',
      title: 'Wifi_Hack',
      problem: 'Many legacy SOHO routers ship with WPS PIN vulnerabilities enabled by default, leaving owners unaware of exposure.',
      diagram: '<svg viewBox="0 0 420 90" width="100%" aria-hidden="true"><rect x="14" y="25" width="110" height="40" rx="8" fill="#10171c" stroke="#f2b04e"/><text x="69" y="49" text-anchor="middle" fill="#f2b04e" font-family="JetBrains Mono,monospace" font-size="10.5">Monitor Mode</text><path d="M124 45 H168" stroke="#f2b04e" stroke-width="2"/><rect x="168" y="25" width="115" height="40" rx="8" fill="#10171c" stroke="#2b3b47"/><text x="225" y="49" text-anchor="middle" fill="#f1f5f4" font-family="JetBrains Mono,monospace" font-size="10.5">WPS Audit</text><path d="M283 45 H322" stroke="#2ee6a8" stroke-width="2"/><rect x="322" y="25" width="84" height="40" rx="8" fill="#10171c" stroke="#2ee6a8"/><text x="364" y="49" text-anchor="middle" fill="#2ee6a8" font-family="JetBrains Mono,monospace" font-size="10.5">Report</text></svg>',
      decisions: [
        'Automated interface check for monitor-mode readiness on GNU/Linux.',
        'Clear lock-out detection to prevent bricking target AP radios.',
        'Intended strictly for authorized security verification of owned networks.'
      ],
      snippet: 'git clone https://github.com/ruhul-amin-xxl/Wifi_Hack\nsudo python3 wifi_hack.py --interface wlan0mon --audit',
      repo: 'https://github.com/ruhul-amin-xxl/Wifi_Hack'
    }
  };

  var drawerCloseBtn = document.getElementById('drawerCloseBtn');
  var drawerTag = document.getElementById('drawerTag');
  var drawerTitle = document.getElementById('drawerTitle');
  var drawerProblem = document.getElementById('drawerProblem');
  var drawerDiagram = document.getElementById('drawerDiagram');
  var drawerDecisions = document.getElementById('drawerDecisions');
  var drawerSnippet = document.getElementById('drawerSnippet');
  var drawerRepoLink = document.getElementById('drawerRepoLink');
  var drawerCopyBtn = document.getElementById('drawerCopyBtn');

  function openCaseDrawer(key) {
    var data = caseStudies[key];
    if (!data || !caseDrawer) return;
    drawerTag.textContent = data.tag;
    drawerTitle.textContent = data.title;
    drawerProblem.textContent = data.problem;
    drawerDiagram.innerHTML = data.diagram;
    drawerDecisions.innerHTML = data.decisions.map(function (d) { return '<li>' + d + '</li>'; }).join('');
    drawerSnippet.textContent = data.snippet;
    drawerRepoLink.href = data.repo;
    if (drawerCopyBtn) drawerCopyBtn.textContent = 'Copy';
    openOverlay(caseDrawer, drawerCloseBtn);
  }

  document.querySelectorAll('[data-case]').forEach(function (btn) {
    btn.addEventListener('click', function () { openCaseDrawer(btn.getAttribute('data-case')); });
  });
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeAllOverlays);
  if (drawerCopyBtn) {
    drawerCopyBtn.addEventListener('click', function () {
      copyText(drawerSnippet.textContent, function (ok) {
        drawerCopyBtn.textContent = ok ? 'Copied!' : 'Copy failed';
        setTimeout(function () { drawerCopyBtn.textContent = 'Copy'; }, 1800);
      });
    });
  }

  /* Command Palette */
  var cmdInput = document.getElementById('cmdInput');
  var cmdList = document.getElementById('cmdList');
  var cmdOpenBtn = document.getElementById('cmdOpenBtn');
  var cmdCloseBtn = document.getElementById('cmdCloseBtn');
  var mobileCmdBtn = document.getElementById('mobileCmdBtn');
  var cmdSelectedIdx = 0;
  var filteredCommands = [];

  var commands = [
    { label: 'Jump to Selected Work', hint: '#work', run: function () { location.hash = '#work'; } },
    { label: 'Jump to About & Stack', hint: '#about', run: function () { location.hash = '#about'; } },
    { label: 'Jump to Open Source (sqlmap #6209)', hint: '#opensource', run: function () { location.hash = '#opensource'; } },
    { label: 'Jump to Contact', hint: '#contact', run: function () { location.hash = '#contact'; } },
    { label: 'Open Curriculum Vitae (CV)', hint: 'cv.html', run: function () { location.href = 'cv.html'; } },
    { label: 'Open Interactive Terminal (ruhul@linux)', hint: 'shell', run: function () { openTerminalModal(); } },
    { label: 'Deep Dive: ShieldDNS', hint: 'Go · DNS', run: function () { openCaseDrawer('shielddns'); } },
    { label: 'Deep Dive: Tenda F6 Firmware', hint: '1 MB Flash', run: function () { openCaseDrawer('tendaf6'); } },
    { label: 'Deep Dive: SceneForge', hint: 'Video Engine', run: function () { openCaseDrawer('sceneforge'); } },
    { label: 'Deep Dive: pexels-video-downloader', hint: 'Media API', run: function () { openCaseDrawer('pexels'); } },
    { label: 'Deep Dive: Wifi_Hack', hint: 'Security', run: function () { openCaseDrawer('wifihack'); } },
    { label: 'Filter Projects: Embedded', hint: 'filter', run: function () { location.hash = '#work'; applyProjectFilter('embedded'); } },
    { label: 'Filter Projects: Security', hint: 'filter', run: function () { location.hash = '#work'; applyProjectFilter('security'); } },
    { label: 'Filter Projects: All', hint: 'filter', run: function () { location.hash = '#work'; applyProjectFilter('all'); } },
    { label: 'Copy Email (bokshiruhulamin@gmail.com)', hint: 'clipboard', run: function () { copyText('bokshiruhulamin@gmail.com', function () { if (copyFeedback) copyFeedback.textContent = 'Copied bokshiruhulamin@gmail.com'; }); } },
    { label: 'Open GitHub (@ruhul-amin-xxl)', hint: 'external', run: function () { window.open('https://github.com/ruhul-amin-xxl', '_blank', 'noopener'); } }
  ];

  function renderCmdList() {
    if (!cmdList) return;
    var q = (cmdInput ? cmdInput.value : '').trim().toLowerCase();
    filteredCommands = commands.filter(function (c) {
      return c.label.toLowerCase().indexOf(q) !== -1 || c.hint.toLowerCase().indexOf(q) !== -1;
    });
    if (cmdSelectedIdx >= filteredCommands.length) cmdSelectedIdx = 0;
    cmdList.innerHTML = '';
    if (!filteredCommands.length) {
      var emptyLi = document.createElement('li');
      emptyLi.className = 'palette-empty';
      emptyLi.textContent = 'No matching commands';
      cmdList.appendChild(emptyLi);
      return;
    }
    filteredCommands.forEach(function (cmd, idx) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === cmdSelectedIdx));
      btn.innerHTML = '<span>' + cmd.label + '</span><span class="hint">' + cmd.hint + '</span>';
      btn.addEventListener('click', function () {
        closeAllOverlays();
        cmd.run();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCommandPalette() {
    if (cmdInput) cmdInput.value = '';
    cmdSelectedIdx = 0;
    renderCmdList();
    openOverlay(cmdModal, cmdInput);
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCommandPalette);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeAllOverlays);
  if (mobileCmdBtn) mobileCmdBtn.addEventListener('click', function () { closeMobileDrawer(false); openCommandPalette(); });

  if (cmdInput) {
    cmdInput.addEventListener('input', function () { cmdSelectedIdx = 0; renderCmdList(); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdSelectedIdx = (cmdSelectedIdx + 1) % Math.max(1, filteredCommands.length);
        renderCmdList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdSelectedIdx = (cmdSelectedIdx - 1 + Math.max(1, filteredCommands.length)) % Math.max(1, filteredCommands.length);
        renderCmdList();
      } else if (e.key === 'Enter' && filteredCommands[cmdSelectedIdx]) {
        e.preventDefault();
        var chosen = filteredCommands[cmdSelectedIdx];
        closeAllOverlays();
        chosen.run();
      }
    });
  }

  /* Interactive Terminal Modal */
  var termCloseBtn = document.getElementById('termCloseBtn');
  var termOutput = document.getElementById('termOutput');
  var termForm = document.getElementById('termForm');
  var termInput = document.getElementById('termInput');
  var heroTermBtn = document.getElementById('heroTermBtn');
  var mobileTermBtn = document.getElementById('mobileTermBtn');
  var termHistory = [];
  var termHistIdx = -1;

  function writeTermLine(text, cls) {
    if (!termOutput) return;
    var span = document.createElement('div');
    if (cls) span.className = cls;
    span.textContent = text;
    termOutput.appendChild(span);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function openTerminalModal() {
    if (termOutput && !termOutput.children.length) {
      writeTermLine('Ruhul Amin Bokshi — Systems Shell (type "help" for commands)', 'ok');
    }
    openOverlay(termModal, termInput);
  }

  if (heroTermBtn) heroTermBtn.addEventListener('click', openTerminalModal);
  if (mobileTermBtn) mobileTermBtn.addEventListener('click', function () { closeMobileDrawer(false); openTerminalModal(); });
  if (termCloseBtn) termCloseBtn.addEventListener('click', closeAllOverlays);

  if (termForm && termInput) {
    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = termInput.value.trim();
      termInput.value = '';
      if (!raw) return;
      termHistory.unshift(raw);
      termHistIdx = -1;
      writeTermLine('ruhul@linux:~$ ' + raw);

      var parts = raw.split(/\s+/);
      var cmd = parts[0].toLowerCase();
      var arg = parts[1] || '';

      if (cmd === 'help') {
        writeTermLine('Available: help, whoami, ls, cat <project>, dig <domain>, skills, oss, contact, clear');
      } else if (cmd === 'whoami') {
        writeTermLine('Ruhul Amin Bokshi — 20yo Full-Stack & Systems Developer from Bangladesh (GNU/Linux daily driver).', 'ok');
      } else if (cmd === 'ls') {
        writeTermLine('shielddns/   customwifi-tenda-f6/   sceneforge/   pexels-video-downloader/   wifi_hack/');
      } else if (cmd === 'skills') {
        writeTermLine('Systems: Go, GNU/Linux, DNS | Embedded: 1 MB Router Firmware | Web: Full-Stack | Video: SceneForge');
      } else if (cmd === 'oss') {
        writeTermLine('sqlmapproject/sqlmap#6209 (MERGED) | 4 GitHub achievement badges | 25+ public repositories', 'ok');
      } else if (cmd === 'contact') {
        writeTermLine('Email: bokshiruhulamin@gmail.com | GitHub: @ruhul-amin-xxl');
      } else if (cmd === 'clear') {
        termOutput.innerHTML = '';
      } else if (cmd === 'cat') {
        var map = {
          shielddns: caseStudies.shielddns,
          'customwifi-tenda-f6': caseStudies.tendaf6,
          tendaf6: caseStudies.tendaf6,
          sceneforge: caseStudies.sceneforge,
          'pexels-video-downloader': caseStudies.pexels,
          pexels: caseStudies.pexels,
          wifi_hack: caseStudies.wifihack,
          wifihack: caseStudies.wifihack
        };
        var proj = map[arg.toLowerCase()];
        if (proj) writeTermLine(proj.title + ' — ' + proj.problem + '\nQuick Start: ' + proj.snippet);
        else writeTermLine('cat: unknown target "' + arg + '". Try: ls', 'warn');
      } else if (cmd === 'dig') {
        if (!arg) {
          writeTermLine('Usage: dig <domain>', 'warn');
        } else {
          var res = matchShieldDns(arg, 'strict', 'A');
          writeTermLine(';; status: ' + res.status + ' | ' + res.domain + ' -> ' + res.answer + ' (' + res.latency.toFixed(2) + ' ms) [' + res.rule + ']', res.blocked ? 'warn' : 'ok');
        }
      } else {
        writeTermLine('bash: ' + cmd + ': command not found (try "help")', 'warn');
      }
    });

    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && termHistory.length) {
        e.preventDefault();
        termHistIdx = Math.min(termHistory.length - 1, termHistIdx + 1);
        termInput.value = termHistory[termHistIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (termHistIdx <= 0) { termHistIdx = -1; termInput.value = ''; }
        else { termHistIdx -= 1; termInput.value = termHistory[termHistIdx]; }
      }
    });
  }

  /* ---------- 9. Hero DNS Packet Field Canvas (Interactive + Telemetry Pulses) ---------- */
  (function () {
    var canvas = document.getElementById('packets');
    if (!canvas || reduced) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, packets = [], pulses = [], raf = null, running = true;
    var cursor = { x: -9999, y: -9999 };
    var DPR = Math.min(window.devicePixelRatio || 1, 2);

    function spawn(anywhere) {
      return {
        x: anywhere ? Math.random() * W : -40,
        y: Math.random() * H,
        v: 0.45 + Math.random() * 1.25,
        len: 28 + Math.random() * 54,
        blocked: Math.random() < 0.28,
        wob: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var count = Math.max(14, Math.min(36, Math.floor(W / 38)));
      packets = [];
      for (var i = 0; i < count; i++) packets.push(spawn(true));
    }

    packetPulseCallback = function (isBlocked) {
      pulses.push({
        x: W * 0.25,
        y: H * 0.72,
        r: 8,
        alpha: 0.75,
        col: isBlocked ? '242,176,78' : '46,230,168'
      });
    };

    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      cursor.x = e.clientX - r.left;
      cursor.y = e.clientY - r.top;
    });

    function frame(t) {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < packets.length; i++) {
        var p = packets[i];
        p.x += p.v;
        var y = p.y + Math.sin(t / 950 + p.wob) * 5;
        var dist = Math.hypot(p.x - cursor.x, y - cursor.y);
        var boost = dist < 130 ? (1 - dist / 130) * 0.45 : 0;
        var grad = ctx.createLinearGradient(p.x - p.len, y, p.x, y);
        var col = p.blocked ? '242,176,78' : '46,230,168';
        grad.addColorStop(0, 'rgba(' + col + ',0)');
        grad.addColorStop(1, 'rgba(' + col + ',' + (0.42 + boost).toFixed(2) + ')');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4 + boost * 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x - p.len, y);
        ctx.lineTo(p.x, y);
        ctx.stroke();
        ctx.fillStyle = 'rgba(' + col + ',' + Math.min(1, 0.8 + boost).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(p.x, y, 1.7 + boost * 1.2, 0, Math.PI * 2);
        ctx.fill();
        if (p.x - p.len > W + 40) packets[i] = spawn(false);
      }
      for (var j = pulses.length - 1; j >= 0; j--) {
        var pl = pulses[j];
        pl.r += 3.5;
        pl.alpha -= 0.02;
        if (pl.alpha <= 0) { pulses.splice(j, 1); continue; }
        ctx.strokeStyle = 'rgba(' + pl.col + ',' + pl.alpha.toFixed(2) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

    resize();
    start();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) start(); else stop();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting && !document.hidden;
        if (running) start(); else stop();
      }).observe(canvas);
    }
  })();

  /* ---------- 10. Fault-Tolerant Live GitHub Hydration (1h sessionStorage cache) ---------- */
  (function () {
    if (!document.getElementById('publicRepoMetric') && !document.getElementById('shieldStars')) return;
    var cacheKey = 'ruhul_gh_sync_v1';
    var ttl = 3600 * 1000;

    function applyGitHubData(data) {
      if (!data) return;
      var repoEl = document.getElementById('publicRepoMetric');
      if (repoEl && typeof data.publicRepos === 'number' && data.publicRepos > 0) {
        repoEl.textContent = data.publicRepos + '+';
      }
      var shieldStars = document.getElementById('shieldStars');
      if (shieldStars && typeof data.shieldStars === 'number' && data.shieldStars > 0) {
        shieldStars.textContent = data.shieldStars + ' GitHub ★';
      }
    }

    try {
      var cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && (Date.now() - parsed.ts < ttl)) {
          applyGitHubData(parsed.data);
          return;
        }
      }
    } catch (_) {}

    if (typeof fetch !== 'function') return;
    Promise.all([
      fetch('https://api.github.com/users/ruhul-amin-xxl').then(function (r) { return r.ok ? r.json() : null; }),
      fetch('https://api.github.com/repos/ruhul-amin-xxl/shielddns').then(function (r) { return r.ok ? r.json() : null; })
    ]).then(function (results) {
      var user = results[0];
      var shield = results[1];
      if (!user && !shield) return;
      var payload = {
        publicRepos: user && typeof user.public_repos === 'number' ? user.public_repos : null,
        shieldStars: shield && typeof shield.stargazers_count === 'number' ? shield.stargazers_count : null
      };
      applyGitHubData(payload);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: payload }));
      } catch (_) {}
    }).catch(function () {});
  })();
})();
