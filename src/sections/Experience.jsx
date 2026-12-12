import RotatingFlavorSlider from "../components/ui/rotating-flavor-slider";
import { education, experience, leadership } from "../data/content";

const EXPERIENCE_META = [
  {
    name: "svnt",
    labelTitle: "SVNT INFOTECH",
    bgImage: "/exp-bg-1.jpg",
    bgPosition: "50% 34%",
    color: "#172A4D",
    labelColor: "#2563EB",
    description:
      "Built RESTful Node/Express + PostgreSQL telemetry APIs and React fault visualization across 50+ client sites, shipped a Python/CustomTkinter AMC desktop app, and engineered a HiveMQ MQTT field-to-cloud pipeline.",
    tags: [
      "Node/Express + PostgreSQL",
      "50+ Client Sites",
      "HiveMQ MQTT",
      "Python / CustomTkinter",
    ],
  },
  {
    name: "schneider",
    labelTitle: "SCHNEIDER",
    bgImage: "/exp-bg-6.jpg",
    bgPosition: "50% 24%",
    color: "#123A2E",
    labelColor: "#047857",
    description:
      "Integrated condition-based monitoring via PowerLogic HeatTag sensors over Modbus TCP/IP, diagnosing faults with multimeter and oscilloscope analysis to cut downtime by 30%, plus PLC ladder-logic state machines.",
    tags: [
      "PowerLogic HeatTag",
      "Modbus TCP/IP",
      "30% Less Downtime",
      "PLC Ladder Logic",
    ],
  },
  {
    name: "kalkini",
    labelTitle: "KALKINI",
    bgImage: "/exp-bg-3.jpg",
    bgPosition: "50% 32%",
    color: "#2C1F4A",
    labelColor: "#6D28D9",
    description:
      "Built and deployed production RESTful payment APIs (Node/Express + PrismaDB/MongoDB) with structured error logging, and integrated payment and booking workflows into the React frontend to reduce booking errors.",
    tags: [
      "Node/Express APIs",
      "PrismaDB / MongoDB",
      "Payment Flows",
      "React Frontend",
    ],
  },
  {
    name: "xibotix",
    labelTitle: "XIBOTIX",
    bgImage: "/exp-bg-4.jpg",
    bgPosition: "50% 28%",
    color: "#422019",
    labelColor: "#C2410C",
    description:
      "Designed embedded C firmware for a mission-critical therapeutic device covering sensor interfacing and real-time data acquisition, and cut battery drain with an LM2596S buck converter and TP4056 Li-Ion charger.",
    tags: [
      "Embedded C Firmware",
      "Real-Time Acquisition",
      "LM2596S Buck",
      "TP4056 Li-Ion",
    ],
  },
];

export default function Experience() {
  const internSlides = experience.map((item, idx) => {
    const meta = EXPERIENCE_META[idx] || {};
    return {
      trackNo: String(idx + 1).padStart(2, "0"),
      name: meta.name || item.company.toLowerCase().split(" ")[0],
      labelTitle: meta.labelTitle || item.company,
      title: item.role,
      company: item.company,
      period: item.period,
      location: item.location,
      description: meta.description || item.points[0],
      points: meta.tags || [],
      bgImage: meta.bgImage || "",
      bgPosition: meta.bgPosition || "50% 38%",
      color: meta.color || "#172A4D",
      labelColor: meta.labelColor || "#2563EB",
      alt: `${item.role} at ${item.company} vinyl record disc`,
    };
  });

  const leadershipSlide = {
    trackNo: String(internSlides.length + 1).padStart(2, "0"),
    name: "iste-vit",
    labelTitle: "ISTE-VIT",
    title: leadership.role,
    company: leadership.org,
    period: leadership.period,
    location: leadership.location,
    description:
      "Led the IoT domain (50+ members) supervising 12+ projects, directed technical execution for an IoT workshop with 200+ participants, and hosted a React.js + Firebase Smart Room Monitoring webinar.",
    points: [
      "50+ Members",
      "12+ IoT Projects",
      "200+ Workshop Attendees",
      "React.js + Firebase",
    ],
    bgImage: "/exp-bg-5.jpg",
    bgPosition: "50% 46%",
    color: "#1E293B",
    labelColor: "#1D4ED8",
    alt: `${leadership.role} at ${leadership.org} vinyl record disc`,
  };

  const primaryEdu = education[0];
  const secondaryEdu = education[1];
  const educationSlide = {
    trackNo: String(internSlides.length + 2).padStart(2, "0"),
    name: "education",
    labelTitle: "EDUCATION",
    title: primaryEdu.degree,
    company: primaryEdu.school,
    period: primaryEdu.period,
    location: primaryEdu.location,
    description: `${primaryEdu.detail}. Preceded by ${secondaryEdu.school} (${secondaryEdu.degree}: ${secondaryEdu.detail}, ${secondaryEdu.period}).`,
    points: [
      primaryEdu.detail,
      secondaryEdu.detail,
      "Electronics & Communication",
    ],
    bgImage: "/exp-bg-2.jpg",
    bgPosition: "50% 34%",
    color: "#183042",
    labelColor: "#0369A1",
    alt: `${primaryEdu.school} education vinyl record disc`,
  };

  const slides = [...internSlides, leadershipSlide, educationSlide];

  return (
    <section
      id="experience"
      aria-label="Experience, leadership, and education"
      className="scroll-mt-0 relative w-full"
    >
      <RotatingFlavorSlider
        slides={slides}
        turn={90}
        scrollPerSlide={0.85}
        height="100svh"
        ariaLabel="Experience, leadership, and education vinyl record slider"
        ringAriaLabel="Select an experience or education track"
      />
    </section>
  );
}
