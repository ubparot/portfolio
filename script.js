const dot = document.querySelector(".cursor-dot");
const ring = document.querySelector(".cursor-ring");
const interactives = document.querySelectorAll("a, button");
const heroIllustration = document.querySelector(".hero-illustration");
const headRig = document.querySelector(".character-head-rig");
const headSource = { x: 790, y: 12, width: 370, height: 360, centerX: 975, centerY: 192 };
let headCurrent = { x: 0, y: 0, rotate: 0, lookX: 0, lookY: 0 };
let headTarget = { x: 0, y: 0, rotate: 0, lookX: 0, lookY: 0 };
let headFrame;

const positionHeadRig = () => {
  if (!heroIllustration?.naturalWidth || !headRig) return;

  const bounds = heroIllustration.getBoundingClientRect();
  const scale = Math.max(
    bounds.width / heroIllustration.naturalWidth,
    bounds.height / heroIllustration.naturalHeight,
  );
  const renderedWidth = heroIllustration.naturalWidth * scale;
  const renderedHeight = heroIllustration.naturalHeight * scale;
  const horizontalPosition = window.innerWidth <= 760 ? 0.57 : 0.5;
  const offsetX = bounds.left + (bounds.width - renderedWidth) * horizontalPosition;
  const offsetY = bounds.top + (bounds.height - renderedHeight) * 0.5;

  headRig.style.left = `${offsetX + headSource.x * scale}px`;
  headRig.style.top = `${offsetY + headSource.y * scale}px`;
  headRig.style.width = `${headSource.width * scale}px`;
  headRig.style.height = `${headSource.height * scale}px`;
  headRig.dataset.centerX = `${offsetX + headSource.centerX * scale}`;
  headRig.dataset.centerY = `${offsetY + headSource.centerY * scale}`;
  headRig.classList.add("is-ready");
};

const animateHead = () => {
  headCurrent.x += (headTarget.x - headCurrent.x) * 0.085;
  headCurrent.y += (headTarget.y - headCurrent.y) * 0.085;
  headCurrent.rotate += (headTarget.rotate - headCurrent.rotate) * 0.075;
  headCurrent.lookX += (headTarget.lookX - headCurrent.lookX) * 0.11;
  headCurrent.lookY += (headTarget.lookY - headCurrent.lookY) * 0.11;

  headRig?.style.setProperty("--head-shift-x", `${headCurrent.x.toFixed(2)}px`);
  headRig?.style.setProperty("--head-shift-y", `${headCurrent.y.toFixed(2)}px`);
  headRig?.style.setProperty("--head-rotate", `${headCurrent.rotate.toFixed(2)}deg`);
  headRig?.style.setProperty("--look-left", `${Math.max(0, -headCurrent.lookX).toFixed(3)}`);
  headRig?.style.setProperty("--look-right", `${Math.max(0, headCurrent.lookX).toFixed(3)}`);
  headRig?.style.setProperty("--look-up", `${Math.max(0, -headCurrent.lookY).toFixed(3)}`);
  headRig?.style.setProperty("--look-down", `${Math.max(0, headCurrent.lookY).toFixed(3)}`);

  if (
    Math.abs(headTarget.x - headCurrent.x) > 0.02 ||
    Math.abs(headTarget.y - headCurrent.y) > 0.02 ||
    Math.abs(headTarget.rotate - headCurrent.rotate) > 0.01 ||
    Math.abs(headTarget.lookX - headCurrent.lookX) > 0.005 ||
    Math.abs(headTarget.lookY - headCurrent.lookY) > 0.005
  ) {
    headFrame = window.requestAnimationFrame(animateHead);
  } else {
    headFrame = undefined;
  }
};

const updateHeadPose = (event) => {
  const centerX = Number.parseFloat(headRig?.dataset.centerX) || window.innerWidth * 0.58;
  const centerY = Number.parseFloat(headRig?.dataset.centerY) || window.innerHeight * 0.2;
  const normalizedX = Math.max(-1, Math.min(1, (event.clientX - centerX) / (window.innerWidth * 0.42)));
  const normalizedY = Math.max(-1, Math.min(1, (event.clientY - centerY) / (window.innerHeight * 0.55)));

  headTarget.x = normalizedX * 4.5;
  headTarget.y = normalizedY * 2.8;
  headTarget.rotate = normalizedX * 2.6 + normalizedY * 0.45;
  headTarget.lookX = normalizedX * 0.3;
  headTarget.lookY = normalizedY * 0.22;
  if (!headFrame) headFrame = window.requestAnimationFrame(animateHead);
};

window.addEventListener("pointermove", (event) => {
  if (!dot || !ring) return;
  dot.style.left = `${event.clientX}px`;
  dot.style.top = `${event.clientY}px`;
  ring.animate(
    { left: `${event.clientX}px`, top: `${event.clientY}px` },
    { duration: 320, fill: "forwards" },
  );
  updateHeadPose(event);
});

document.documentElement.addEventListener("pointerleave", () => {
  headTarget = { x: 0, y: 0, rotate: 0, lookX: 0, lookY: 0 };
  if (!headFrame) headFrame = window.requestAnimationFrame(animateHead);
});

const blink = () => {
  if (!headRig || document.body.classList.contains("view-open")) return;
  headRig.classList.add("blink-half");
  window.setTimeout(() => {
    headRig.classList.remove("blink-half");
    headRig.classList.add("blink-closed");
  }, 72);
  window.setTimeout(() => {
    headRig.classList.remove("blink-closed");
    headRig.classList.add("blink-half");
  }, 145);
  window.setTimeout(() => headRig.classList.remove("blink-half"), 215);
};

const scheduleBlink = () => {
  window.setTimeout(() => {
    blink();
    scheduleBlink();
  }, 3600 + Math.random() * 3800);
};

heroIllustration?.addEventListener("load", positionHeadRig);
window.addEventListener("resize", positionHeadRig);
if (heroIllustration?.complete) positionHeadRig();
scheduleBlink();

interactives.forEach((element) => {
  element.addEventListener("pointerenter", () => ring?.classList.add("active"));
  element.addEventListener("pointerleave", () => ring?.classList.remove("active"));
});

document.querySelectorAll(".magnetic").forEach((element) => {
  element.addEventListener("pointermove", (event) => {
    const bounds = element.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    element.style.translate = `${x * 0.12}px ${y * 0.12}px`;
  });
  element.addEventListener("pointerleave", () => {
    element.style.translate = "";
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${index * 100}ms`;
  revealObserver.observe(element);
});

const routeContent = {
  projects: {
    index: "01",
    title: "Projects",
    accent: "#c92d4a",
    album: "Sisterhood",
    track: "Full album",
    video: "oewiNMKxbZA",
    description: "Selected systems, games, and experiments.",
    html: `
      <header class="view-hero"><p>Selected work / 2024–2026</p><h2>Projects</h2><strong>Software, electronics, games, and useful systems.</strong></header>
      <div class="project-grid">
        <article class="project-card project-lead"><span>01 / National Qualifier</span><h3>AQUAScan</h3><p>Autonomous RC boat for Chesapeake Bay telemetry with a custom PCB probe, 6+ environmental sensors, live tracking, Unity visualization, and ML-assisted hypoxia analysis.</p><footer><b>Electronics</b><b>Programming</b><b>Unity</b></footer></article>
        <article class="project-card project-lead"><span>02 / National Qualifier</span><h3>VESSLE</h3><p>Space exploration game blending generated planets, modern sci-fi adventure, and retro arcade combat. Lead development, visual art, and original music.</p><footer><b>Unity</b><b>C#</b><b>Art + Music</b></footer></article>
        <a class="project-card has-media" href="https://github.com/ubparot/Stroke-Of-Luck" target="_blank" rel="noreferrer" style="--project-image:url('assets/projects/stroke-of-luck.png')"><span>03 / Hardware Game</span><h3>Stroke of Luck</h3><p>Two-player physical slot machine using Arduino, RFID credits, six stepper-driven reels, sensors, LCD feedback, and audio.</p><footer><b>C++</b><b>Arduino</b><b>RFID</b></footer></a>
        <a class="project-card has-media" href="https://github.com/ubparot/Webmaster2026" target="_blank" rel="noreferrer" style="--project-image:url('assets/projects/local-signal.png')"><span>04 / Interactive Web</span><h3>Local Signal</h3><p>A Three.js alley-style community resource guide with camera movement, searchable resources, filters, and interactive 3D markers.</p><footer><b>Three.js</b><b>JavaScript</b><b>UI/UX</b></footer></a>
        <a class="project-card has-media" href="https://github.com/ubparot/Volleyball-Superstars" target="_blank" rel="noreferrer" style="--project-image:url('assets/projects/volleyball-superstars.png')"><span>05 / VR Multiplayer</span><h3>Volleyball Superstars</h3><p>Physics-driven VR volleyball with multiplayer serving, bump/set/spike interactions, haptics, progression, and Quest support.</p><footer><b>Unity</b><b>C#</b><b>OpenXR</b></footer></a>
        <a class="project-card has-media" href="https://github.com/ubparot/LinkedIn-Shame-App" target="_blank" rel="noreferrer" style="--project-image:url('assets/projects/linkedin-shamer.png')"><span>06 / Desktop Utility</span><h3>LinkedIn Shamer</h3><p>An Electron productivity utility that detects inactivity or blacklisted apps and responds with randomized recruiter-style notifications.</p><footer><b>Electron</b><b>Node.js</b><b>Windows</b></footer></a>
      </div>`,
  },
  about: {
    index: "02",
    title: "About Me",
    accent: "#e58aa3",
    album: "Fête de vanille",
    track: "Amy / full EP",
    video: "8_dk143Ac2U",
    description: "Builder of worlds, tools, and physical systems.",
    html: `
      <div class="about-layout">
        <header class="view-hero"><p>Character file / Aven Mitchell</p><h2>About</h2><strong>I build systems that connect software, electronics, design, and real-world usefulness.</strong></header>
        <div class="about-copy"><p>I am a developer and engineering student from Chesapeake, Virginia. I learn by building: gameplay frameworks, client websites, sensor platforms, animatronics, music, and physical prototypes.</p><p>My work began in playable worlds and grew toward tools that help people interact, learn, and see information differently. The through-line is curiosity, technical ownership, and a preference for making ideas tangible.</p><a class="view-action" href="assets/Aven-Mitchell-Resume.pdf" target="_blank">Open Resume <span>↗</span></a></div>
        <div class="stat-strip"><div><b>2.5M+</b><span>Roblox visits</span></div><div><b>3</b><span>Web clients</span></div><div><b>2×</b><span>TSA game national qualifier</span></div><div><b>4.2</b><span>GPA</span></div></div>
        <div class="timeline">
          <article><span>2024—Now</span><h3>Freelance Developer</h3><p>Responsive web work and scalable Roblox gameplay systems used by large player communities.</p></article>
          <article><span>2025</span><h3>Stanford Pre-Collegiate</h3><p>Selected as one of 16 international students for Business Strategies.</p></article>
          <article><span>2025—Now</span><h3>AQUAScan + VESSLE</h3><p>National-level engineering and game design work across electronics, programming, art, and music.</p></article>
        </div>
      </div>`,
  },
  skills: {
    index: "03",
    title: "Skills",
    accent: "#d88698",
    album: "Unmusique",
    track: "Full album",
    video: "3MZ7RcMwb2Q",
    description: "Tools, technology, and creative expertise.",
    html: `
      <header class="view-hero skill-heading"><p>Capability wheel / Current stack</p><h2>Skills</h2><strong>Technical range grounded in shipped, playable, and physical work.</strong></header>
      <div class="skill-wheel">
        <div class="skill-orbit" aria-hidden="true"></div>
        <div class="skill-core"><b>LB</b><span>build / play / solve</span></div>
        <article class="skill-wedge skill-wedge-1"><div><span>01 / Code</span><h3>Programming</h3><p>JavaScript, Luau, C#, Java, Arduino C++, .NET, Git, and Vite.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
        <article class="skill-wedge skill-wedge-2"><div><span>02 / Play</span><h3>Game Systems</h3><p>Unity, Roblox Studio, multiplayer, physics, progression, and procedural systems.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
        <article class="skill-wedge skill-wedge-3"><div><span>03 / Spatial</span><h3>Interactive Web</h3><p>Responsive interfaces, Three.js scenes, motion, filters, and expressive UX.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
        <article class="skill-wedge skill-wedge-4"><div><span>04 / Physical</span><h3>Electronics</h3><p>Arduino, sensors, PCB probes, RFID, servos, pneumatics, and stepper motors.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
        <article class="skill-wedge skill-wedge-5"><div><span>05 / Form</span><h3>Visual Design</h3><p>Photoshop, Fusion 360, Blender, Aseprite, branding, and interface composition.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
        <article class="skill-wedge skill-wedge-6"><div><span>06 / Sound</span><h3>Audio + Motion</h3><p>FL Studio, Premiere Pro, game audio, original music, and motion-led storytelling.</p><footer><i></i><i></i><i></i><i></i><i></i></footer></div></article>
      </div>
      <div class="award-band"><p>Awards + certifications</p><div><span>Unity Certified Programmer</span><span>Unity Certified VR Developer</span><span>PLTW Digital Electronics Certified</span><span>Top 5 Virginia Animatronic</span><span>ODU DSC 2nd Place</span><span>William T. Reed Top 0.35%</span></div></div>`,
  },
  contact: {
    index: "04",
    title: "Contact",
    accent: "#79bfff",
    album: "Tether / Egobreak",
    track: "Squad",
    video: "oKJNcFIrmos",
    description: "Open a line and start something memorable.",
    html: `
      <div class="contact-layout">
        <header class="view-hero"><p>Open channel / Available for selected work</p><h2>Contact</h2><strong>For collaborations, technical projects, and ambitious experiments.</strong></header>
        <div class="contact-links">
          <a href="mailto:am.mitchell225@k12cpschools.com"><span>01 / Email</span><b>am.mitchell225@k12cpschools.com</b><i>↗</i></a>
          <a href="https://github.com/ubparot" target="_blank" rel="noreferrer"><span>02 / GitHub</span><b>github.com/ubparot</b><i>↗</i></a>
          <a href="assets/Aven-Mitchell-Resume.pdf" target="_blank"><span>03 / Resume</span><b>View experience + credentials</b><i>↗</i></a>
        </div>
        <div class="contact-note"><span>Based in</span><b>Chesapeake, Virginia</b><p>Developer · Designer · Builder</p></div>
      </div>`,
  },
};

const homeSoundtrack = {
  album: "Fête de la Vanille",
  track: "Full EP",
  video: "8_dk143Ac2U",
};

const transition = document.querySelector(".scene-transition");
const transitionTitle = transition?.querySelector("strong");
const transitionLabel = transition?.querySelector(".transition-title-frame span");
const routeView = document.querySelector(".route-view");
const viewIndex = routeView?.querySelector(".route-view-index span");
const viewContent = routeView?.querySelector(".route-view-content");
const routeBack = routeView?.querySelector(".route-view-back");
const soundtrack = routeView?.querySelector(".route-soundtrack");
const soundtrackButton = soundtrack?.querySelector("button");
const soundtrackStatus = soundtrack?.querySelector("small");
const soundtrackLabel = soundtrack?.querySelector("b");
const soundtrackLink = soundtrack?.querySelector("a");
const soundtrackFrame = soundtrack?.querySelector("iframe");
let transitionLocked = false;
let soundtrackPlaying = false;
let soundtrackReady = false;
let soundtrackUnlocked = false;
let currentSoundtrackVideo = "";
let soundtrackVolume = 65;
let volumeStatusTimeout;

const sendSoundtrackCommand = (command, args = []) => {
  soundtrackFrame?.contentWindow?.postMessage(
    JSON.stringify({ event: "command", func: command, args }),
    "*",
  );
};

const showSoundtrackVolume = () => {
  if (!soundtrackStatus) return;
  soundtrackStatus.textContent = `volume ${soundtrackVolume}%`;
  window.clearTimeout(volumeStatusTimeout);
  volumeStatusTimeout = window.setTimeout(() => {
    volumeStatusTimeout = undefined;
    soundtrackStatus.textContent = soundtrackPlaying ? "now playing" : "click for sound";
  }, 1000);
};

const setSoundtrackVolume = (volume) => {
  soundtrackVolume = Math.max(0, Math.min(100, volume));
  sendSoundtrackCommand("setVolume", [soundtrackVolume]);
  showSoundtrackVolume();
};

const requestSoundtrackPlayback = () => {
  sendSoundtrackCommand("unMute");
  sendSoundtrackCommand("setVolume", [soundtrackVolume]);
  sendSoundtrackCommand("setLoop", [true]);
  sendSoundtrackCommand("playVideo");
};

const retrySoundtrackPlayback = () => {
  requestSoundtrackPlayback();
  window.setTimeout(requestSoundtrackPlayback, 160);
  window.setTimeout(requestSoundtrackPlayback, 520);
  window.setTimeout(requestSoundtrackPlayback, 1100);
};

const setSoundtrackPlaying = (playing) => {
  soundtrackPlaying = playing;
  soundtrackButton?.classList.toggle("is-playing", playing);
  soundtrackButton?.setAttribute("aria-label", playing ? "Pause route soundtrack" : "Play route soundtrack");
  if (soundtrackStatus && !volumeStatusTimeout) {
    soundtrackStatus.textContent = playing ? "now playing" : "click for sound";
  }
  const icon = soundtrackButton?.querySelector("span");
  if (icon) icon.textContent = playing ? "II" : "\u25B6";
};

const playSfx = (kind = "tick") => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = playSfx.context || (playSfx.context = new AudioContextClass());
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const settings = {
    tick: [520, 0.025, 0.018],
    launch: [115, 0.12, 0.07],
    return: [240, 0.09, 0.05],
  }[kind];

  oscillator.type = kind === "launch" ? "sawtooth" : "square";
  oscillator.frequency.setValueAtTime(settings[0], now);
  oscillator.frequency.exponentialRampToValueAtTime(settings[0] * (kind === "return" ? 0.55 : 1.8), now + settings[1]);
  gain.gain.setValueAtTime(settings[2], now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + settings[1]);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + settings[1]);
};

const stopSoundtrack = () => {
  sendSoundtrackCommand("pauseVideo");
  setSoundtrackPlaying(false);
  soundtrackButton?.querySelector("span")?.replaceChildren("▶");
};

const startSoundtrack = (video) => {
  if (!soundtrackFrame || !video) return;
  currentSoundtrackVideo = video;
  if (soundtrackFrame.getAttribute("src") && soundtrackReady) {
    sendSoundtrackCommand("loadVideoById", [video]);
    retrySoundtrackPlayback();
    return;
  }
  soundtrackReady = false;
  const origin = encodeURIComponent(window.location.origin);
  soundtrackFrame.src = `https://www.youtube.com/embed/${video}?autoplay=1&loop=1&playlist=${video}&controls=0&playsinline=1&enablejsapi=1&origin=${origin}`;
  setSoundtrackPlaying(true);
  soundtrackButton?.querySelector("span")?.replaceChildren("Ⅱ");
};

soundtrackFrame?.addEventListener("load", () => {
  soundtrackReady = true;
  soundtrackFrame.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "route-soundtrack" }), "*");
  if (soundtrackPlaying) {
    retrySoundtrackPlayback();
  }
});

window.addEventListener("message", (event) => {
  if (!event.origin.includes("youtube")) return;
  let payload = event.data;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      return;
    }
  }
  const playerState = payload?.info?.playerState;
  if (playerState === 1) setSoundtrackPlaying(true);
  if (playerState === 2 || playerState === 5) setSoundtrackPlaying(false);
});

const configureSoundtrack = ({ album, track, video }) => {
  if (soundtrackLabel) soundtrackLabel.textContent = `${album} / ${track}`;
  if (soundtrackLink) soundtrackLink.href = `https://www.youtube.com/watch?v=${video}`;
  soundtrack.dataset.video = video;
};

const startConfiguredSoundtrack = (content) => {
  configureSoundtrack(content);
  startSoundtrack(content.video);
  if (soundtrackUnlocked) retrySoundtrackPlayback();
};

const startHomeSoundtrack = () => {
  startConfiguredSoundtrack(homeSoundtrack);
};

soundtrackButton?.addEventListener("click", () => {
  playSfx("tick");
  if (!soundtrackFrame?.getAttribute("src")) {
    startSoundtrack(soundtrack.dataset.video);
  } else if (soundtrackPlaying) {
    stopSoundtrack();
  } else {
    soundtrackUnlocked = true;
    if (soundtrackReady) {
      retrySoundtrackPlayback();
    } else {
      startSoundtrack(soundtrack.dataset.video);
      window.setTimeout(retrySoundtrackPlayback, 500);
    }
    setSoundtrackPlaying(true);
  }
});

window.addEventListener(
  "wheel",
  (event) => {
    if (!event.deltaY) return;
    setSoundtrackVolume(soundtrackVolume + (event.deltaY < 0 ? 5 : -5));
  },
  { passive: true },
);

document.querySelectorAll(".route-card-wrap").forEach((wrap) => {
  wrap.addEventListener("pointerenter", () => wrap.classList.add("is-hovered"));
  wrap.addEventListener("pointerleave", () => wrap.classList.remove("is-hovered"));
});

document.querySelectorAll(".route-card").forEach((card) => {
  card.addEventListener("click", () => {
    if (transitionLocked) return;
    transitionLocked = true;

    const route = card.dataset.route;
    const content = routeContent[route];
    const { index, title, html } = content;
    document.documentElement.style.setProperty("--transition-accent", content.accent);
    if (transitionLabel) transitionLabel.textContent = "open file";
    document.querySelectorAll(".route-card").forEach((item) => item.classList.remove("is-selected"));
    card.classList.add("is-selected", "is-launching");

    if (transitionTitle) transitionTitle.textContent = title;
    playSfx("launch");
    transition?.classList.add("is-running");

    if (viewIndex) viewIndex.textContent = index;
    if (viewContent) viewContent.innerHTML = html;
    routeView.dataset.route = route;
    routeView.dataset.album = content.album.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
    startConfiguredSoundtrack(content);

    window.setTimeout(() => {
      routeView?.classList.add("is-open");
      document.body.classList.add("view-open");
    }, 420);

    window.setTimeout(() => {
      routeView?.classList.add("is-settled");
      if (routeView) {
        routeView.style.animation = "none";
        routeView.style.transition = "none";
        routeView.style.clipPath = "polygon(0 0, 100% 0, 100% 100%, 0 100%)";
      }
    }, 980);

    window.setTimeout(() => {
      transition?.classList.remove("is-running");
      card.classList.remove("is-selected", "is-launching");
      transitionLocked = false;
    }, 1320);
  });
});

routeBack?.addEventListener("click", () => {
  if (transitionLocked) return;
  transitionLocked = true;
  const activeRoute = routeView?.dataset.route;
  const returnCard = document.querySelector(`.route-card[data-route="${activeRoute}"]`);
  playSfx("return");
  startHomeSoundtrack();
  if (transitionLabel) transitionLabel.textContent = "return to";
  if (transitionTitle) transitionTitle.textContent = "Home";
  returnCard?.classList.add("is-return-target");
  routeView?.classList.remove("is-settled");
  if (routeView) {
    routeView.style.animation = "";
    routeView.style.transition = "";
    routeView.style.clipPath = "";
  }
  transition?.classList.add("is-returning");

  window.setTimeout(() => {
    routeView?.classList.add("is-closing");
  }, 120);

  window.setTimeout(() => {
    document.body.classList.remove("view-open");
    document.body.classList.add("is-home-arriving");
  }, 440);

  window.setTimeout(() => {
    routeView?.classList.remove("is-open", "is-closing", "is-settled");
  }, 550);

  window.setTimeout(() => {
    transition?.classList.remove("is-returning");
    document.body.classList.remove("is-home-arriving");
    returnCard?.classList.remove("is-return-target");
    transitionLocked = false;
  }, 1180);
});

document.addEventListener("pointerdown", () => {
  soundtrackUnlocked = true;
  if (soundtrackFrame?.getAttribute("src")) retrySoundtrackPlayback();
});

startHomeSoundtrack();

document.addEventListener("pointerover", (event) => {
  if (event.target.closest?.("button, a") && !event.relatedTarget?.closest?.("button, a")) playSfx("tick");
});

document.addEventListener("pointerover", (event) => {
  const skillContent = event.target.closest?.(".skill-wedge > div");
  skillContent?.parentElement?.classList.add("is-hovered");
});

document.addEventListener("pointerout", (event) => {
  const skillContent = event.target.closest?.(".skill-wedge > div");
  const wedge = skillContent?.parentElement;
  if (wedge && !wedge.contains(event.relatedTarget)) wedge.classList.remove("is-hovered");
});
