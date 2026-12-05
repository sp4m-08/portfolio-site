export const profile = {
  name: "Saunok Roy",
  shortName: "Saunok",
  identity: "Full-Stack Engineer & Embedded Systems Developer",
  tagline:
    "I build systems end to end, from ESP32 firmware and MQTT pipelines to the React interfaces that visualize them in real time.",
  email: "roysaunok@gmail.com",
  phone: "9884633712",
  phoneDisplay: "+91 98846 33712",
  linkedin: "https://linkedin.com/in/saunok-roy/",
  github: "https://github.com/sp4m-08",
  leetcode: "https://leetcode.com/u/saunok/",
  resume: "/saunok_resume_CORE%20(3).pdf",
  resumeCs: "/saunok_resume_CS%20(3).pdf",
  location: "Vellore & Chennai, India",
};

export const education = [
  {
    school: "Vellore Institute of Technology",
    degree: "B.Tech, Electronics & Communication Engineering",
    detail: "CGPA 9.1 / 10.0",
    period: "Aug 2023 - Present",
    location: "Vellore",
  },
  {
    school: "The Vedanta Academy, Chennai",
    degree: "Senior Secondary Education (CBSE)",
    detail: "Class 12: 95.5% | Class 10: 90%",
    period: "2018 - 2023",
    location: "Chennai",
  },
];

export const projects = [
  {
    id: "booklease",
    index: "01",
    title: "Booklease: VIT Book Rental Platform",
    shortTitle: "Booklease",
    category: "Backend",
    date: "June 2025",
    file: "rental_tx.go",
    description:
      "Backend services in Go and Gin with S3-backed storage for a student book rental platform; Firebase and JWT auth for rental and return workflows; GORM-optimized transactional SQL on PostgreSQL for rental-state consistency.",
    tags: ["Go", "Gin", "JWT", "PostgreSQL", "Firebase", "AWS S3"],
    github: "https://github.com/sp4m-08",
    live: null,
    code: [
      ["// Booklease: Go/Gin rental workflow", "comment"],
      ['r.POST("/rent", rentBook)', "plain"],
      ["tx := db.Begin()", "dim"],
      ["", "plain"],
      ["// transactional rental-state consistency", "comment"],
      ["tx.Save(&rental); tx.Commit()", "accent"],
      ["", "plain"],
      ["// S3-backed book storage", "comment"],
      ["presign := s3.UploadURL(bookID)", "accent"],
    ],
  },
  {
    id: "smart-crop",
    index: "02",
    title: "Smart Crop Advisory: Agentic AI Chatbot",
    shortTitle: "Smart Crop AI",
    category: "Full-Stack + AI",
    date: "Sept 2025",
    file: "advisory_graph.py",
    description:
      "Full-stack multi-agent farming assistant; a LangGraph and FastAPI workflow generates context-aware crop recommendations from user profile and session data, backed by MongoDB session persistence and JWT with bcrypt auth.",
    tags: ["React", "Express", "FastAPI", "MongoDB", "JWT", "LangGraph"],
    github: "https://github.com/sp4m-08",
    live: null,
    code: [
      ["# LangGraph agentic workflow", "comment"],
      ["graph = StateGraph(AgentState)", "dim"],
      ['graph.add_node("crop", recommend)', "dim"],
      ["", "plain"],
      ["# context-aware recommendation", "comment"],
      ["res = await agent.invoke(user_profile)", "accent"],
      ["", "plain"],
      ["# JWT + bcrypt auth", "comment"],
      ["token = sign({ user }, secret)", "accent"],
    ],
  },
  {
    id: "transitops",
    index: "03",
    title: "TransitOps: Smart Transport Operations",
    shortTitle: "TransitOps",
    category: "Backend",
    date: "July 2025",
    file: "dispatch.ts",
    description:
      "Backend for fleet management with 4-role RBAC, a trip-dispatch state machine enforcing cargo capacity and driver or vehicle availability, and read-through Redis caching with TTL-based invalidation for dashboard analytics.",
    tags: ["Node.js", "Express", "Prisma", "PostgreSQL", "Redis", "JWT"],
    github: "https://github.com/sp4m-08",
    live: null,
    code: [
      ["// TransitOps: trip-dispatch state machine", "comment"],
      ["state = dispatch(trip, cargo, driver);", "dim"],
      ["", "plain"],
      ["// RBAC (4 roles) middleware", "comment"],
      ['await authorize(role, "dispatch");', "accent"],
      ["", "plain"],
      ["// Redis cache with TTL invalidation", "comment"],
      ['const dash = cache.get("dashboard");', "accent"],
    ],
  },
  {
    id: "spectra",
    index: "04",
    title: "Spectra: Wearable Smart Watch",
    shortTitle: "Spectra Watch",
    category: "Embedded + Cloud",
    date: "Sept 2025",
    file: "spectra_rtos.c",
    description:
      "Embedded firmware on ESP8266 with FreeRTOS handling I2C sensor interfacing (MAX30100, MPU6050) for real-time health metrics; streams data over secure HTTPS to AWS IoT Core and a Node.js backend with NTP-timestamped analytics and fall alerts.",
    tags: ["C", "ESP8266", "FreeRTOS", "I2C", "WiFi", "Node.js"],
    github: "https://github.com/sp4m-08",
    live: null,
    code: [
      ["// Spectra: ESP8266 firmware (FreeRTOS)", "comment"],
      ["void read_health_metrics() {", "plain"],
      ["  max30100.read_heartrate();", "dim"],
      ["  mpu6050.read_accel();", "dim"],
      ["  if (fall_detected()) publish_alert();", "accent"],
      ["}", "plain"],
      ["", "plain"],
      ["// HTTPS stream to AWS IoT Core", "comment"],
      ['mqtt_publish("spectra/telemetry", json);', "accent"],
    ],
  },
  {
    id: "robotic-arm",
    index: "05",
    title: "Vision-Based 4-DOF Sorting Robotic Arm",
    shortTitle: "4-DOF Vision Arm",
    category: "Embedded + CV",
    date: "March 2026",
    file: "arm_kinematics.cpp",
    description:
      "ESP32 firmware for PWM servo control and ultrasonic sensing; a custom-trained CNN performs optical identification of aluminum vs. foil; combines depth-based pick-and-lift logic with camera-based coordinate mapping.",
    tags: ["ESP32", "C++", "Python", "CNN", "OpenCV"],
    github: "https://github.com/sp4m-08",
    live: null,
    code: [
      ["// 4-DOF arm: ESP32 PWM servo control", "comment"],
      ["servo.pwm(shoulder, angle_from_camera(x));", "dim"],
      ["float dist = ultrasonic.read_cm();", "dim"],
      ["", "plain"],
      ["// CNN inference: aluminum vs foil", "comment"],
      ["float prob = cnn.predict(frame);", "accent"],
      ["if (prob > 0.92) pick_and_place();", "accent"],
    ],
  },
];

export const experience = [
  {
    role: "Project Intern",
    company: "SVNT Infotech Pvt. Ltd.",
    location: "Hyderabad",
    period: "Apr 2026 - Jul 2026",
    points: [
      "Built RESTful backend routes (Node/Express + PostgreSQL) for a multi-site telemetry dashboard serving live device metrics and fault visualization across 50+ client sites (React frontend).",
      "Built a Python/CustomTkinter/PyInstaller desktop app replacing manual terminal workflows for AMC device telemetry.",
      "Engineered an MQTT (HiveMQ) pipeline routing real-time metrics from field collectors to the cloud backend.",
    ],
  },
  {
    role: "Summer Intern",
    company: "Schneider Electric, India",
    location: "Chennai",
    period: "May 2026 - Jun 2026",
    points: [
      "Integrated condition-based monitoring for critical electrical infrastructure via PowerLogic HeatTag sensors over Modbus TCP/IP, diagnosing faults with multimeter and oscilloscope analysis to cut maintenance downtime by 30%.",
      "Designed PLC ladder-logic state machines for real-time equipment cycle tracking.",
    ],
  },
  {
    role: "Full Stack Developer Intern",
    company: "KalkiNi (LetsGetMentor)",
    location: "Vellore",
    period: "Jun 2025 - Jul 2025",
    points: [
      "Built and deployed production RESTful payment APIs (Node/Express + PrismaDB/MongoDB) with structured error logging.",
      "Integrated payment and booking APIs with the React frontend, reducing booking errors.",
    ],
  },
  {
    role: "Electronics Engineering Intern",
    company: "Xibotix Pvt Ltd",
    location: "Vellore",
    period: "Oct 2024 - Jan 2025",
    points: [
      "Designed embedded firmware in C for a mission-critical therapeutic device (sensor interfacing, real-time data acquisition).",
      "Reduced battery drain via a Li-Ion power management circuit (LM2596S buck converter + TP4056 charging module).",
    ],
  },
];

export const patents = [
  {
    id: "patent-fall",
    title:
      "Decentralized Assistive Safety System for Fall Detection and Health Monitoring",
    status: "Indian Patent Application IN202641056092 A1",
    role: "Co-Inventor",
    date: "May 2026",
    description:
      "IoT-based healthcare platform combining wearable sensing, edge ML, MQTT communication, and cloud analytics for real-time fall detection and caregiver alerts.",
  },
  {
    id: "patent-bot",
    title: "AI-Powered Smart Home Cleaning Bot with IoT Hazard Monitoring",
    status: "Indian Patent Application IN202641076774 A1",
    role: "Co-Inventor",
    date: "Jul 2026",
    description:
      "Autonomous cleaning robot with dual-ESP architecture, environmental hazard monitoring, autonomous navigation, and a voice-assisted smart-home interface.",
  },
];

export const awards = [
  {
    title: "Yantra Central Hack '26",
    detail: "1st Prize | Best Track: Electrical & Electronics",
    date: "Feb 2026",
  },
  {
    title: "Connectron '25 Hackathon",
    detail: "1st Place | IEEE ComSoc & IEEE PCS",
    date: "Feb 2025",
  },
];

export const skills = [
  {
    category: "Languages",
    items: ["C/C++", "Embedded C", "Go", "Python", "Java", "JavaScript", "HTML/CSS"],
  },
  {
    category: "Web Frameworks",
    items: ["React.js", "Express.js", "Node.js", "FastAPI", "Gin", "LangChain"],
  },
  {
    category: "Embedded Systems",
    items: ["ESP32", "ESP8266", "FreeRTOS", "ESP-IDF"],
  },
  {
    category: "Protocols",
    items: ["UART", "I2C", "SPI", "MQTT", "TCP/IP", "USB", "Modbus TCP/IP"],
  },
  {
    category: "Cloud & Databases",
    items: ["AWS S3", "AWS IoT Core", "Firebase", "MongoDB", "MySQL", "PostgreSQL", "Supabase"],
  },
  {
    category: "Dev Tools",
    items: ["Git", "GitHub", "Postman", "MATLAB"],
  },
];

export const leadership = {
  role: "Executive IoT Head",
  org: "ISTE-VIT Chapter",
  location: "Vellore",
  period: "Mar 2025 - Mar 2026",
  points: [
    "Led the IoT domain (50+ members), supervising 12+ IoT projects and technical sessions.",
    "Directed the technical execution of an IoT workshop for 200+ participants.",
    "Hosted a webinar on building a Smart Room Monitoring System with React.js and Firebase.",
  ],
  certifications: [
    "C/C++ (Udemy)",
    "Backend Apps with Node.js & Express (IBM)",
    "Generative AI using WatsonX (IBM)",
    "IoT (Internshala)",
  ],
};

/* Verified engineering records for Scene 6 (replaces synthetic testimonials) */
export const verifiedRecords = [
  {
    color: "#F6E37A",
    badge: "SVNT",
    title: "SVNT Infotech Pvt. Ltd.",
    role: "Project Intern | Apr 2026 - Jul 2026",
    summary:
      "Shipped Node/Express + PostgreSQL telemetry routes and a HiveMQ MQTT pipeline serving live device metrics across 50+ client sites.",
  },
  {
    color: "#8FC3F2",
    badge: "SE",
    title: "Schneider Electric, India",
    role: "Summer Intern | May 2026 - Jun 2026",
    summary:
      "Integrated PowerLogic HeatTag monitoring over Modbus TCP/IP and PLC ladder logic, cutting electrical maintenance downtime by 30%.",
  },
  {
    color: "#F29AD8",
    badge: "P1",
    title: "Indian Patent IN202641056092 A1",
    role: "Co-Inventor | Filed May 2026",
    summary:
      "Decentralized Assistive Safety System combining wearable I2C sensing, edge ML fall detection, and MQTT caregiver telemetry.",
  },
  {
    color: "#9DE57C",
    badge: "P2",
    title: "Indian Patent IN202641076774 A1",
    role: "Co-Inventor | Filed Jul 2026",
    summary:
      "Autonomous Smart Home Cleaning Bot built on dual-ESP architecture with environmental hazard sensing and navigation.",
  },
  {
    color: "#F5A861",
    badge: "1ST",
    title: "Yantra '26 & Connectron '25",
    role: "1st Prize Winner | VIT Vellore",
    summary:
      "Won 1st Prize in Electrical & Electronics at Yantra Central Hack '26 and 1st Place at IEEE ComSoc Connectron '25.",
  },
];

/* Eight interactive artifact plates for Scenes 1-3 (pile -> scatter -> fan) */
export const motionArtifacts = [
  {
    id: "booklease",
    projectId: "booklease",
    index: "01",
    title: "Booklease",
    subtitle: "Go / Gin / PostgreSQL",
    tone: "#F2EFE8",
    accent: "#1D4ED8",
    motif: "tx",
  },
  {
    id: "smart-crop",
    projectId: "smart-crop",
    index: "02",
    title: "Smart Crop",
    subtitle: "LangGraph / FastAPI",
    tone: "#E7F0EA",
    accent: "#15803D",
    motif: "graph",
  },
  {
    id: "transitops",
    projectId: "transitops",
    index: "03",
    title: "TransitOps",
    subtitle: "RBAC / Redis TTL",
    tone: "#E8EEF7",
    accent: "#0369A1",
    motif: "state",
  },
  {
    id: "spectra",
    projectId: "spectra",
    index: "04",
    title: "Spectra",
    subtitle: "ESP8266 / FreeRTOS",
    tone: "#F6ECE6",
    accent: "#C2410C",
    motif: "wave",
  },
  {
    id: "robotic-arm",
    projectId: "robotic-arm",
    index: "05",
    title: "4-DOF Arm",
    subtitle: "ESP32 PWM / CNN",
    tone: "#F3EAF4",
    accent: "#7E22CE",
    motif: "arm",
  },
  {
    id: "patent-fall",
    targetHref: "#patents",
    index: "P1",
    title: "IN202641056092",
    subtitle: "Fall Detection Patent",
    tone: "#EEECE6",
    accent: "#B45309",
    motif: "seal",
  },
  {
    id: "patent-bot",
    targetHref: "#patents",
    index: "P2",
    title: "IN202641076774",
    subtitle: "Hazard Bot Patent",
    tone: "#E9EFF0",
    accent: "#0F766E",
    motif: "grid",
  },
  {
    id: "telemetry-lab",
    targetHref: "#experience",
    index: "LAB",
    title: "50+ Sites",
    subtitle: "MQTT & Modbus TCP",
    tone: "#ECEEF2",
    accent: "#1D4ED8",
    motif: "bus",
  },
];

export const navLinks = [
  { label: "Home", href: "#gf-top" },
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Patents", href: "#patents" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
];
