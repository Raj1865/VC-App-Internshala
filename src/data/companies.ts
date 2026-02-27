export interface Company {
  id: string;
  name: string;
  stage: "Pre-Seed" | "Seed" | "Series A" | "Series B";
  sector: "AI/ML" | "FinTech" | "Climate Tech" | "Developer Tools" | "HealthTech";
  country: string;
  raised: number;
  score: number;
  hq: string;
  founded: number;
  employees: string;
  website: string;
  description: string;
  tags: string[];
  signals: string[];
}

export const companies: Company[] = [
  {
    id: "1",
    name: "Nexus AI",
    stage: "Series A",
    sector: "AI/ML",
    country: "US",
    raised: 18_000_000,
    score: 92,
    hq: "San Francisco, CA",
    founded: 2023,
    employees: "25-50",
    website: "https://nexusai.com",
    description: "Enterprise-grade LLM orchestration platform for regulated industries.",
    tags: ["LLM", "Enterprise", "Compliance"],
    signals: ["YC W24 batch", "Hiring ML engineers", "SOC2 certified"],
  },
  {
    id: "2",
    name: "Verdant Energy",
    stage: "Seed",
    sector: "Climate Tech",
    country: "DE",
    raised: 4_500_000,
    score: 78,
    hq: "Berlin, Germany",
    founded: 2022,
    employees: "10-25",
    website: "https://verdantenergy.de",
    description: "AI-optimized grid management for renewable energy microgrids.",
    tags: ["Renewables", "Grid", "IoT"],
    signals: ["EU Green Deal grant", "Partnership with E.ON", "Patent filed"],
  },
  {
    id: "3",
    name: "PayGrid",
    stage: "Series B",
    sector: "FinTech",
    country: "UK",
    raised: 42_000_000,
    score: 85,
    hq: "London, UK",
    founded: 2021,
    employees: "100-250",
    website: "https://paygrid.io",
    description: "Real-time cross-border payment rails for emerging markets.",
    tags: ["Payments", "Cross-border", "API"],
    signals: ["FCA licensed", "Live in 12 countries", "Revenue $4M ARR"],
  },
  {
    id: "4",
    name: "Codewright",
    stage: "Seed",
    sector: "Developer Tools",
    country: "US",
    raised: 6_200_000,
    score: 88,
    hq: "Austin, TX",
    founded: 2023,
    employees: "10-25",
    website: "https://codewright.dev",
    description: "AI-powered code review and security scanning for CI/CD pipelines.",
    tags: ["DevSecOps", "CI/CD", "AI"],
    signals: ["GitHub Marketplace top 10", "Hiring DevRel", "500+ stars"],
  },
  {
    id: "5",
    name: "MedSync",
    stage: "Series A",
    sector: "HealthTech",
    country: "US",
    raised: 15_000_000,
    score: 74,
    hq: "Boston, MA",
    founded: 2022,
    employees: "50-100",
    website: "https://medsync.health",
    description: "Interoperability platform connecting EHR systems with real-time patient data.",
    tags: ["EHR", "Interop", "FHIR"],
    signals: ["FDA breakthrough device", "Mayo Clinic pilot", "HIPAA certified"],
  },
  {
    id: "6",
    name: "Synthwave Labs",
    stage: "Pre-Seed",
    sector: "AI/ML",
    country: "CA",
    raised: 1_200_000,
    score: 67,
    hq: "Toronto, Canada",
    founded: 2024,
    employees: "1-10",
    website: "https://synthwave.ai",
    description: "Synthetic data generation for training computer vision models.",
    tags: ["Synthetic Data", "Computer Vision", "Privacy"],
    signals: ["Ex-Google founders", "CVPR paper accepted", "Techstars '24"],
  },
  {
    id: "7",
    name: "CarbonLedger",
    stage: "Series A",
    sector: "Climate Tech",
    country: "NL",
    raised: 12_000_000,
    score: 81,
    hq: "Amsterdam, Netherlands",
    founded: 2022,
    employees: "25-50",
    website: "https://carbonledger.eu",
    description: "Blockchain-verified carbon credit marketplace for enterprise buyers.",
    tags: ["Carbon Credits", "Blockchain", "ESG"],
    signals: ["CSRD compliance ready", "50+ enterprise clients", "Series A oversubscribed"],
  },
  {
    id: "8",
    name: "Finley",
    stage: "Seed",
    sector: "FinTech",
    country: "US",
    raised: 8_000_000,
    score: 71,
    hq: "New York, NY",
    founded: 2023,
    employees: "10-25",
    website: "https://finley.com",
    description: "Automated debt capital management for high-growth startups.",
    tags: ["Debt Finance", "Automation", "SaaS"],
    signals: ["a16z scout backed", "30 customers", "Launching credit product"],
  },
  {
    id: "9",
    name: "Arterial",
    stage: "Series B",
    sector: "HealthTech",
    country: "US",
    raised: 35_000_000,
    score: 90,
    hq: "San Diego, CA",
    founded: 2020,
    employees: "100-250",
    website: "https://arterial.bio",
    description: "AI diagnostics platform for early cardiovascular disease detection.",
    tags: ["Diagnostics", "Cardiology", "AI"],
    signals: ["FDA 510(k) cleared", "Revenue $8M ARR", "Kaiser pilot live"],
  },
  {
    id: "10",
    name: "Stackblitz",
    stage: "Pre-Seed",
    sector: "Developer Tools",
    country: "IN",
    raised: 800_000,
    score: 63,
    hq: "Bangalore, India",
    founded: 2024,
    employees: "1-10",
    website: "https://stackblitz.in",
    description: "Infrastructure-as-code testing framework with visual diffing.",
    tags: ["IaC", "Testing", "DevOps"],
    signals: ["IIT founders", "Open source launch", "500 GitHub stars"],
  },
  {
    id: "11",
    name: "Aether Machines",
    stage: "Series A",
    sector: "AI/ML",
    country: "US",
    raised: 22_000_000,
    score: 95,
    hq: "Palo Alto, CA",
    founded: 2023,
    employees: "25-50",
    website: "https://aethermachines.ai",
    description: "Custom silicon compiler for deploying LLMs on edge devices.",
    tags: ["Edge AI", "Silicon", "Compiler"],
    signals: ["Ex-NVIDIA team", "DARPA contract", "Benchmark SOTA on edge"],
  },
  {
    id: "12",
    name: "GreenRoute",
    stage: "Seed",
    sector: "Climate Tech",
    country: "SE",
    raised: 3_800_000,
    score: 72,
    hq: "Stockholm, Sweden",
    founded: 2023,
    employees: "10-25",
    website: "https://greenroute.se",
    description: "Last-mile logistics optimization reducing fleet emissions by 40%.",
    tags: ["Logistics", "Emissions", "Optimization"],
    signals: ["IKEA pilot", "Nordic VC backing", "Carbon savings verified"],
  },
];

export const formatRaised = (amount: number): string => {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
  return `$${amount}`;
};

export const getScoreColor = (score: number): string => {
  if (score >= 90) return "text-score-elite";
  if (score >= 80) return "text-score-high";
  if (score >= 70) return "text-score-mid";
  return "text-score-low";
};

export const getScoreBg = (score: number): string => {
  if (score >= 90) return "bg-score-elite/15 border-score-elite/30";
  if (score >= 80) return "bg-score-high/15 border-score-high/30";
  if (score >= 70) return "bg-score-mid/15 border-score-mid/30";
  return "bg-score-low/15 border-score-low/30";
};

export const getScoreBorderColor = (score: number): string => {
  if (score >= 90) return "border-score-elite";
  if (score >= 80) return "border-score-high";
  if (score >= 70) return "border-score-mid";
  return "border-score-low";
};

export const getStageBg = (stage: Company["stage"]): string => {
  switch (stage) {
    case "Pre-Seed": return "bg-stage-preseed/15 text-stage-preseed border border-stage-preseed/30";
    case "Seed": return "bg-stage-seed/15 text-stage-seed border border-stage-seed/30";
    case "Series A": return "bg-stage-a/15 text-stage-a border border-stage-a/30";
    case "Series B": return "bg-stage-b/15 text-stage-b border border-stage-b/30";
  }
};

export const allCountries = [...new Set(companies.map((c) => c.country))].sort();
export const allSectors: Company["sector"][] = ["AI/ML", "FinTech", "Climate Tech", "Developer Tools", "HealthTech"];
export const allStages: Company["stage"][] = ["Pre-Seed", "Seed", "Series A", "Series B"];
