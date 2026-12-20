import { BookOpen, Brain, Calendar, FileText, Smartphone, TrendingUp, type LucideIcon } from "lucide-react";

export interface FlowStep { id: string; icon: LucideIcon; title: string; who: string; what: string; bullets: string[]; highlight?: boolean }
export interface FlowGap { id: string; n: number; label: string; breaks: string; fix: string; where: string; href: string }

export const STEPS: FlowStep[] = [
  { id: "schedule", icon: Calendar, title: "Schedule", who: "Supervisor", what: "Books the right technician using skills and availability.",
    bullets: ["The supervisor matches a visit to a technician by skills and free time.", "The supervisor adds a short note about what the customer reported.", "Today that note stays in the calendar and goes no further."] },
  { id: "prepare", icon: BookOpen, title: "Prepare", who: "Technician", what: "Reads the asset history and asks TwinAgent about this exact machine.",
    bullets: ["The technician reads the history of the exact serial number they will visit.", "TwinAgent answers questions about that machine and its manuals.", "Preparation depends on what the technician thinks to ask."] },
  { id: "inspect", icon: Smartphone, title: "Inspect", who: "Technician", what: "Uses FieldPro offline: voice notes, photos, customer sign-off.",
    bullets: ["FieldPro works with no signal on the plant floor.", "The technician records voice notes and photos as they find things.", "The customer signs off on site before the technician leaves."] },
  { id: "report", icon: FileText, title: "Report", who: "Supervisor", what: "One click makes a branded PDF and an AI summary.",
    bullets: ["One click turns the inspection into a branded PDF for the customer.", "An AI summary gives the supervisor the key points in seconds.", "Every report holds findings, but they are written as free text."] },
  { id: "sell", icon: TrendingUp, title: "Opportunities", who: "Sales", what: "Findings and sales walkthroughs become parts opportunities.",
    bullets: ["Sales sees findings and walkthrough notes that point to a part or a repair in the installed base.", "Each one can become an aftermarket quote for the customer.", "Without an owner and a status, opportunities are easy to miss."] },
  { id: "learn", icon: Brain, title: "Learn", who: "Whole company", what: "FieldBrain finds patterns across every report.", highlight: true,
    bullets: ["FieldBrain reads every report and groups similar findings into problem clusters.", "It shows which issues are rising, on which models and at which customers.", "The insight is only useful if it reaches the next visit, through TwinAgent and the job brief."] },
];

export const GAPS: FlowGap[] = [
  { id: "1-2", n: 1, label: "1 → 2", breaks: "The supervisor’s note (“intermittent vibration”) doesn’t reach TwinAgent.", fix: "Auto pre-visit brief with similar past issues.", where: "The job brief opens with similar past issues for this model.", href: "/jobs/job-1" },
  { id: "2-3", n: 2, label: "2 → 3", breaks: "Handoff by email only; no acknowledgement.", fix: "Push notification + accept/decline status.", where: "The job card shows Accept and Decline with a clear status.", href: "/jobs/job-1" },
  { id: "3-4", n: 3, label: "3 → 4", breaks: "A voice note saying “replace coupling” stays as plain text.", fix: "Confirm card: finding · part · urgency.", where: "Inspection turns a voice note into a finding to confirm.", href: "/jobs/job-1" },
  { id: "4-5", n: 4, label: "4 → 5", breaks: "Opportunity has no owner; technician gets no credit.", fix: "Owner, pipeline status, “your finding became an order”.", where: "Clusters list the actions and opportunities with owners.", href: "/fieldbrain/clusters/valve-seat-wear#actions" },
  { id: "6-1", n: 5, label: "6 → 1", breaks: "FieldBrain insights stop at a dashboard.", fix: "Feed insights into the next job’s brief.", where: "The job card opens with what the company has learned about this model.", href: "/jobs/job-1" },
];
