import {
  Crown,
  Compass,
  Microscope,
  TrendingUp,
  PenLine,
  Wallet,
  Cog,
  type LucideIcon,
} from "lucide-react";

export type AgentRole =
  | "ceo"
  | "scout"
  | "research"
  | "sales"
  | "content"
  | "finance"
  | "operations";

export type Agent = {
  id: AgentRole;
  name: string;
  title: string;
  initials: string;
  status: "Active" | "Reporting" | "Idle";
  lastReport: string;
  tasksCompleted: number;
  confidence: number;
  performance: number;
  blurb: string;
  icon: LucideIcon;
};

export const agents: Agent[] = [
  {
    id: "ceo",
    name: "Avery",
    title: "Chief Executive",
    initials: "AV",
    status: "Reporting",
    lastReport: "04:58 AM",
    tasksCompleted: 12,
    confidence: 0.94,
    performance: 0.91,
    blurb:
      "Synthesizes every report into your morning brief, prioritizes the day, and flags what only you can decide.",
    icon: Crown,
  },
  {
    id: "scout",
    name: "Rhea",
    title: "Opportunity Scout",
    initials: "RH",
    status: "Active",
    lastReport: "04:42 AM",
    tasksCompleted: 28,
    confidence: 0.81,
    performance: 0.86,
    blurb:
      "Sweeps the open web, tenders, and competitor signals for partnerships, deals, and market gaps.",
    icon: Compass,
  },
  {
    id: "research",
    name: "Iris",
    title: "Head of Research",
    initials: "IR",
    status: "Active",
    lastReport: "04:31 AM",
    tasksCompleted: 17,
    confidence: 0.88,
    performance: 0.83,
    blurb:
      "Tracks industry trends, competitor moves, and emerging tech relevant to your stage and sector.",
    icon: Microscope,
  },
  {
    id: "sales",
    name: "Marcus",
    title: "Head of Revenue",
    initials: "MA",
    status: "Active",
    lastReport: "04:47 AM",
    tasksCompleted: 21,
    confidence: 0.79,
    performance: 0.88,
    blurb:
      "Scores leads, drafts outreach and proposals, and predicts which deals will close this quarter.",
    icon: TrendingUp,
  },
  {
    id: "content",
    name: "Juno",
    title: "Marketing Director",
    initials: "JU",
    status: "Idle",
    lastReport: "Yesterday",
    tasksCompleted: 9,
    confidence: 0.76,
    performance: 0.74,
    blurb:
      "Drafts your week of LinkedIn, X, and blog content tailored to the voice and goals you set.",
    icon: PenLine,
  },
  {
    id: "finance",
    name: "Elena",
    title: "Chief Financial Officer",
    initials: "EL",
    status: "Active",
    lastReport: "04:52 AM",
    tasksCompleted: 14,
    confidence: 0.92,
    performance: 0.9,
    blurb:
      "Watches revenue, burn, and runway. Flags the financial risks that compound if ignored.",
    icon: Wallet,
  },
  {
    id: "operations",
    name: "Theo",
    title: "Chief Operating Officer",
    initials: "TH",
    status: "Active",
    lastReport: "04:39 AM",
    tasksCompleted: 23,
    confidence: 0.85,
    performance: 0.82,
    blurb:
      "Monitors projects and deadlines, surfaces bottlenecks, and proposes the next action plan.",
    icon: Cog,
  },
];

export const dashboardStats = {
  executiveScore: 87,
  newOpportunities: 6,
  revenueOpportunity: 184_000,
  tasksDue: 4,
  risksDetected: 2,
};

export const opportunities = [
  {
    title: "Series A enterprise tender — UK Department of Health",
    value: "$120K",
    impact: "High",
    difficulty: "Medium",
    source: "Scout",
  },
  {
    title: "Inbound lead: Lumen Robotics requesting consulting retainer",
    value: "$36K / yr",
    impact: "High",
    difficulty: "Low",
    source: "Sales",
  },
  {
    title: "Partnership: co-marketing with Halo Analytics next quarter",
    value: "Pipeline",
    impact: "Medium",
    difficulty: "Low",
    source: "Scout",
  },
  {
    title: "Emerging keyword cluster around 'autonomous procurement'",
    value: "Organic",
    impact: "Medium",
    difficulty: "Medium",
    source: "Research",
  },
];

export const recommendations = [
  {
    agent: "Avery",
    text: "Reply to the Lumen Robotics inbound before noon — close window is < 36h.",
    priority: "Now",
  },
  {
    agent: "Elena",
    text: "Cash runway extended to 11 months. Consider a 10% hiring unlock.",
    priority: "This week",
  },
  {
    agent: "Marcus",
    text: "Two stalled deals re-engaged overnight — draft proposals ready to review.",
    priority: "Today",
  },
  {
    agent: "Rhea",
    text: "New tender matching 4 of 5 criteria. Suggest pursuing with Sales + Finance.",
    priority: "Today",
  },
];

export const tasks = [
  { title: "Approve Q4 hiring plan", due: "Today", owner: "You", priority: "High" },
  { title: "Review Lumen Robotics proposal draft", due: "Today", owner: "You", priority: "High" },
  { title: "Sign off on LinkedIn content week", due: "Tomorrow", owner: "You", priority: "Med" },
  { title: "Decision: pursue UK tender?", due: "Thu", owner: "You", priority: "High" },
];

export const agentMessages = [
  {
    from: "Rhea",
    to: "Marcus",
    message:
      "Found enterprise tender matching your ICP. Routing brief — please qualify for pipeline.",
    time: "04:42 AM",
    priority: "High",
  },
  {
    from: "Marcus",
    to: "Avery",
    message: "Lumen Robotics is hot. Recommend escalating to top priority for today.",
    time: "04:47 AM",
    priority: "High",
  },
  {
    from: "Elena",
    to: "Avery",
    message: "Revenue tracking +12% MoM. Runway 11 months. Safe to unlock 2 hires.",
    time: "04:52 AM",
    priority: "Med",
  },
  {
    from: "Iris",
    to: "Juno",
    message: "Trend signal: 'autonomous procurement' rising 38% WoW. Suggest 2 LinkedIn posts.",
    time: "04:31 AM",
    priority: "Med",
  },
  {
    from: "Theo",
    to: "Avery",
    message: "Engineering velocity down 14% — bottleneck in code review. Plan attached.",
    time: "04:39 AM",
    priority: "Med",
  },
];
