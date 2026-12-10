import { awards, leadership, patents } from "./content.js";

const CERT_META = [
  {
    face: "sponsor",
    badge: "C / C++",
    issuer: "Udemy",
    tags: ["Memory", "Pointers", "Systems"],
    highlights: ["Embedded C/C++", "Data Structures", "Manual Memory Model"],
    description:
      "Verified coursework covering C/C++ memory management, pointers, modular algorithms, and bare-metal programming foundations.",
  },
  {
    face: "foundry",
    badge: "IBM",
    issuer: "IBM Skills",
    tags: ["Node.js", "Express", "REST APIs"],
    highlights: ["Express Routing", "Middleware Pipelines", "Auth & JSON APIs"],
    description:
      "Server-side application engineering with Node.js and Express, covering structured routing, middleware, and production API patterns.",
  },
  {
    face: "audio",
    badge: "WATSONX",
    issuer: "IBM Skills",
    tags: ["Generative AI", "WatsonX", "Prompting"],
    highlights: ["Foundation Models", "Prompt Engineering", "AI Workflows"],
    description:
      "Applied generative AI development using IBM WatsonX foundation models, prompt design patterns, and agentic reasoning pipelines.",
  },
  {
    face: "clinic",
    badge: "IOT",
    issuer: "Internshala",
    tags: ["Sensors", "Telemetry", "Cloud"],
    highlights: [
      "Microcontroller Interfacing",
      "MQTT Telemetry",
      "Hardware Prototyping",
    ],
    description:
      "End-to-end connected hardware training spanning sensor acquisition, microcontroller communication protocols, and cloud dashboards.",
  },
];

function parseCertLabel(raw) {
  const match = raw.match(/^(.*)\(([^)]+)\)\s*$/);
  if (!match) return { title: raw, issuer: "Verified" };
  return { title: match[1].trim(), issuer: match[2].trim() };
}

/** 01. Indian Patent Publication records */
export const patentPublicationRecords = patents.map((p, idx) => ({
  id: p.id,
  groupId: "patents",
  groupLabel: "01 · Indian Patent Publications",
  category: "Indian Patent Publication",
  title: p.title,
  headline: p.title,
  brand: "INDIAN PATENT PUBLICATION",
  badge: p.status.replace(/^Indian Patent (Application|Publication)\s+/i, ""),
  identifier: p.status,
  statusTag: p.role,
  date: p.date,
  issuer: p.role,
  face: idx === 0 ? "terminal" : "mesh",
  tags: [p.role, p.date, "Edge IoT"],
  highlights:
    idx === 0
      ? ["Wearable I2C Sensing", "Edge ML Fall Inference", "MQTT Caregiver Alerts"]
      : [
          "Dual-ESP Architecture",
          "Environmental Hazard Sensors",
          "Voice-Assisted Navigation",
        ],
  description: p.description,
  kindLabel: "Indian Patent Publication",
}));

/** 02. Hackathon & technical achievement records */
export const achievementRecords = awards.map((a, idx) => ({
  id: `award-${idx}`,
  groupId: "achievements",
  groupLabel: "02 · Achievements",
  category: "Achievement",
  title: a.title,
  headline: a.title,
  headlinePrefix: `${a.detail.split("|")[0].trim()} `,
  headlineAccent: a.title,
  brand: idx === 0 ? "YANTRA CENTRAL HACK '26" : "IEEE COMSOC & PCS",
  badge: idx === 0 ? "1ST PRIZE" : "1ST PLACE",
  identifier: a.detail,
  date: a.date,
  issuer: "Competitive Hackathon",
  face: idx === 0 ? "poster" : "serif",
  tags: [a.date, "1st Rank"],
  highlights: [a.detail, a.date, "Hardware & Software Execution"],
  description: `${a.detail} awarded in ${a.date} for end-to-end engineering execution under timed competition constraints.`,
  kindLabel: "Achievement",
}));

/** 03. Verified certification & training credentials */
export const certificationRecords = leadership.certifications.map((raw, idx) => {
  const parsed = parseCertLabel(raw);
  const meta = CERT_META[idx] || CERT_META[0];
  return {
    id: `cert-${idx}`,
    groupId: "certifications",
    groupLabel: "03 · Certifications",
    category: "Certification",
    title: parsed.title,
    headline: parsed.title,
    badge: meta.badge,
    identifier: `${parsed.issuer} Credential`,
    date: "Verified",
    issuer: meta.issuer,
    face: meta.face,
    tags: meta.tags,
    highlights: meta.highlights,
    description: meta.description,
    kindLabel: "Certification",
  };
});

/** Segregation folder divider files placed between each category inside the stack. */
export const segregationDividers = {
  patents: {
    id: "folder-patents",
    groupId: "patents",
    groupLabel: "01 · Indian Patent Publications",
    category: "Segregation File · 01",
    badge: "FOLDER 01",
    title: "Indian Patent Publications",
    headline: "Indian Patent Publications",
    identifier: `${patentPublicationRecords.length} Published Filings`,
    date: "2026",
    face: "divider",
    dividerBg: "#1F1215",
    dividerAccent: "#B91C1C",
    description:
      "Published Indian intellectual property spanning wearable edge ML safety hardware and dual-ESP autonomous navigation robotics.",
    highlights: patentPublicationRecords.map((item) => item.badge),
  },
  achievements: {
    id: "folder-achievements",
    groupId: "achievements",
    groupLabel: "02 · Achievements",
    category: "Segregation File · 02",
    badge: "FOLDER 02",
    title: "Achievements & Hackathons",
    headline: "Achievements",
    identifier: `${achievementRecords.length} First-Place Wins`,
    date: "2025 - 2026",
    face: "divider",
    dividerBg: "#1E1610",
    dividerAccent: "#C2410C",
    description:
      "First-place competition finishes in Electrical & Electronics engineering and IEEE technical hackathon tracks.",
    highlights: achievementRecords.map((item) => item.title),
  },
  certifications: {
    id: "folder-certifications",
    groupId: "certifications",
    groupLabel: "03 · Certifications",
    category: "Segregation File · 03",
    badge: "FOLDER 03",
    title: "Certifications",
    headline: "Certifications",
    identifier: `${certificationRecords.length} Verified Credentials`,
    date: "Verified",
    face: "divider",
    dividerBg: "#111A2B",
    dividerAccent: "#1D4ED8",
    description:
      "Verified industry training across C/C++ systems programming, Node.js/Express backends, WatsonX generative AI, and IoT.",
    highlights: certificationRecords.map((item) => item.title),
  },
};

/** Builds the complete folder-segregated card stack and top-level jump metadata. */
export function buildSegregatedDeck() {
  const patentStart = 0;
  const patentSlice = [segregationDividers.patents, ...patentPublicationRecords];

  const achievementStart = patentSlice.length;
  const achievementSlice = [
    segregationDividers.achievements,
    ...achievementRecords,
  ];

  const certificationStart = patentSlice.length + achievementSlice.length;
  const certificationSlice = [
    segregationDividers.certifications,
    ...certificationRecords,
  ];

  const cards = [...patentSlice, ...achievementSlice, ...certificationSlice];

  const groups = [
    {
      id: "patents",
      code: "01",
      label: "Patents",
      count: patentPublicationRecords.length,
      startIndex: patentStart,
    },
    {
      id: "achievements",
      code: "02",
      label: "Achievements",
      count: achievementRecords.length,
      startIndex: achievementStart,
    },
    {
      id: "certifications",
      code: "03",
      label: "Certifications",
      count: certificationRecords.length,
      startIndex: certificationStart,
    },
  ];

  return { cards, groups };
}
