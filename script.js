const nav = document.querySelector(".slide-nav");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = [...document.querySelectorAll(".slide-nav a")];
const sections = [...document.querySelectorAll(".section-anchor")];

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Close" : "Menu";
});

navLinks.forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "Menu";
}));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
    else if (window.matchMedia("(max-width:820px)").matches) entry.target.classList.remove("visible");
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sections.forEach(section => section.classList.remove("active-frame"));
    entry.target.classList.add("active-frame");
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
sections.forEach(section => sectionObserver.observe(section));

const track = document.querySelector(".project-track");
const cards = [...document.querySelectorAll(".project-card")];
const projectCount = document.querySelector("#project-count");
const projectAutoplay = document.querySelector("#project-autoplay");
const projectsSection = document.querySelector("#projects");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let projectIndex = 0;
let touchStartX = 0;
let autoRotateEnabled = !prefersReducedMotion.matches;
let projectSectionVisible = false;

function getProjectStarts() {
  const visibleCards = window.matchMedia("(min-width:821px) and (min-aspect-ratio:5/4)").matches ? 2 : 1;
  const lastStart = Math.max(0, cards.length - visibleCards);
  const starts = [];
  for (let index = 0; index <= lastStart; index += visibleCards) starts.push(index);
  if (starts[starts.length - 1] !== lastStart) starts.push(lastStart);
  return starts;
}

function stepProjectCarousel(direction, wrap = false) {
  const starts = getProjectStarts();
  const currentPage = starts.indexOf(projectIndex);
  const targetPage = (currentPage < 0 ? 0 : currentPage) + direction;
  const nextPage = wrap
    ? (targetPage + starts.length) % starts.length
    : Math.max(0, Math.min(starts.length - 1, targetPage));
  projectIndex = starts[nextPage];
  updateProjectCarousel();
}

function updateAutoplayControl() {
  const label = `${autoRotateEnabled ? "Pause" : "Resume"} automatic project rotation`;
  projectAutoplay.setAttribute("aria-label", "Automatic project rotation");
  projectAutoplay.setAttribute("aria-pressed", String(autoRotateEnabled));
  projectAutoplay.title = label;
  projectAutoplay.textContent = autoRotateEnabled ? "Ⅱ" : "▶";
}

function canAutoRotate() {
  return autoRotateEnabled
    && projectSectionVisible
    && !document.querySelector("dialog[open]")
    && document.visibilityState === "visible";
}

projectAutoplay.addEventListener("click", () => {
  autoRotateEnabled = !autoRotateEnabled;
  updateAutoplayControl();
});

new IntersectionObserver(entries => {
  projectSectionVisible = entries.some(entry => entry.isIntersecting);
}, { threshold: 0.2 }).observe(projectsSection);
prefersReducedMotion.addEventListener("change", event => {
  if (event.matches) autoRotateEnabled = false;
  updateAutoplayControl();
});
document.addEventListener("visibilitychange", updateAutoplayControl);
updateAutoplayControl();
window.setInterval(() => {
  if (canAutoRotate()) stepProjectCarousel(1, true);
}, 5000);

function updateProjectCarousel() {
  const visibleCards = window.matchMedia("(min-width:821px) and (min-aspect-ratio:5/4)").matches ? 2 : 1;
  projectIndex = Math.min(projectIndex, Math.max(0, cards.length - visibleCards));
  const cardWidth = cards[0].getBoundingClientRect().width;
  const gap = parseFloat(getComputedStyle(track).gap) || 20;
  track.style.transform = `translateX(-${projectIndex * (cardWidth + gap)}px)`;
  if (visibleCards === 2) {
    const first = projectIndex + 1;
    const last = Math.min(projectIndex + 2, cards.length);
    projectCount.textContent = `${String(first).padStart(2, "0")}-${String(last).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
  } else {
    projectCount.textContent = `${String(projectIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
  }
}

document.querySelector("#project-prev").addEventListener("click", () => stepProjectCarousel(-1));
document.querySelector("#project-next").addEventListener("click", () => stepProjectCarousel(1));

track.parentElement.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches("input, textarea, select"))) return;
  event.preventDefault();
  stepProjectCarousel(event.key === "ArrowRight" ? 1 : -1);
});

track.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
track.addEventListener("touchend", event => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) < 45) return;
  stepProjectCarousel(distance < 0 ? 1 : -1);
}, { passive: true });
window.addEventListener("resize", updateProjectCarousel);
updateProjectCarousel();

const projects = {
  abhimanyu:{category:"HACKATHON PROJECT / VOIDHACKS 8.0 / 2026",title:"Abhimanyu — Financial-Transaction Investigation Platform",description:"A locally run investigation platform for transaction analysis, account intelligence, anomaly review, graph tracing, risk scoring, and case-report preparation.",details:["FastAPI","React","Transaction analysis","Account intelligence","Graph-based tracing","Risk scoring","Local evidence processing","Investigation report preparation","4th place among 200+ teams","Best Safer India Innovation Award","Team of four","2M+ transactions"]},
  fraud:{category:"CYBER-FRAUD INVESTIGATION PROTOTYPE / 2026",title:"Cyber Fraud Correlator",description:"A cyber-fraud evidence correlation prototype designed to support structured investigation and analysis.",details:["Entity resolution","Relationship graphs","Fund-flow reconstruction","Explainable risk indicators","SHA-256 evidence fingerprinting","Case-chain integrity tracking","JSON outputs","PDF outputs"]},
  ids:{category:"INTRUSION DETECTION / 2026",title:"AI-IDS-Blockchain",description:"An ML-based intrusion detection workflow for network traffic analysis using CICIDS-style datasets.",details:["Network flow processing","Intrusion classification","Monitoring dashboard","Blockchain-backed alert recording"]},
  homelab:{category:"VIRTUAL SECURITY LAB / 2026",title:"Virtual Cybersecurity Homelab",description:"A virtual cybersecurity lab built to practise network security configuration, scanning, and packet analysis.",details:["pfSense","Kali Linux","Ubuntu","Firewall configuration","DHCP setup","SSH configuration","Internal networking","Nmap scanning","Wireshark packet analysis"]},
  siem:{category:"SECURITY MONITORING / 2025",title:"SIEM — Elastic Stack",description:"A SIEM environment using the Elastic Stack to collect and monitor logs for basic threat detection.",details:["Elasticsearch","Logstash","Kibana","Log collection","Log monitoring","Security event analysis","Basic threat detection"]}
};

const dialog = document.querySelector(".project-dialog");
document.querySelectorAll("[data-project]").forEach(button => {
  button.addEventListener("click", () => {
    const project = projects[button.dataset.project];
    document.querySelector("#project-dialog-category").textContent = project.category;
    document.querySelector("#project-dialog-title").textContent = project.title;
    document.querySelector("#project-dialog-description").textContent = project.description;
    document.querySelector("#project-dialog-details").innerHTML = project.details.map(detail => `<span>${detail}</span>`).join("");
    dialog.showModal();
  });
});
document.querySelector("#close-project").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

const securityLab = document.querySelector("#security-lab");
const labInput = document.querySelector("#lab-input");
const labOutput = document.querySelector("#lab-output");
const labRunButton = document.querySelector("#run-lab-tool");
let labMode = "hash";

document.querySelector("#open-security-lab").addEventListener("click", () => securityLab.showModal());
document.querySelector("#close-security-lab").addEventListener("click", () => securityLab.close());
securityLab.addEventListener("click", event => {
  if (event.target === securityLab) securityLab.close();
});

document.querySelectorAll("[data-lab-mode]").forEach(button => {
  button.addEventListener("click", () => {
    labMode = button.dataset.labMode;
    document.querySelectorAll("[data-lab-mode]").forEach(modeButton => {
      modeButton.setAttribute("aria-pressed", String(modeButton === button));
    });
    labRunButton.textContent = {
      hash: "Generate SHA-256",
      encode: "Encode with Base64",
      decode: "Decode Base64"
    }[labMode];
    labInput.value = labMode === "decode" ? "U2lnbmFsXzAx" : "SIGNAL_DEMO_01";
    labOutput.hidden = true;
  });
});

document.querySelector("#lab-example").addEventListener("click", () => {
  labInput.value = labMode === "decode" ? "U2lnbmFsXzAx" : "SIGNAL_DEMO_01";
  labOutput.hidden = true;
  labInput.focus();
});

labRunButton.addEventListener("click", async () => {
  labOutput.hidden = false;
  const value = labInput.value;
  if (!value.length) {
    labOutput.textContent = "Enter sample text to continue.";
    return;
  }

  labOutput.textContent = "Processing locally…";
  try {
    if (labMode === "hash") {
      if (!globalThis.crypto?.subtle) throw new Error("Web Crypto is unavailable.");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
      labOutput.textContent = `SHA-256 · ${[...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("")}`;
    } else if (labMode === "encode") {
      const bytes = new TextEncoder().encode(value);
      const binary = [...bytes].map(byte => String.fromCharCode(byte)).join("");
      labOutput.textContent = btoa(binary);
    } else {
      const binary = atob(value.trim());
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      labOutput.textContent = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
  } catch {
    labOutput.textContent = labMode === "decode"
      ? "That is not valid Base64 text. Try the example."
      : "This browser could not run the requested operation.";
  }
});
