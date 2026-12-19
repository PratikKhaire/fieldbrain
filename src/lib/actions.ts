import type { ActionItem } from "@/types";
import { getCluster, getCustomer } from "@/lib/data";

export const ACTION_LABEL: Record<ActionItem["kind"], string> = {
  sales_task: "Sales task",
  engineering_flag: "Engineering flag",
  template_check: "Template check",
  notify_customer: "Customer notification",
};

export const ACTION_VERB: Record<ActionItem["kind"], string> = {
  sales_task: "Create sales task",
  engineering_flag: "Flag to engineering",
  template_check: "Add check to inspection template",
  notify_customer: "Notify customers",
};

/** Toast text after saving an action, e.g. "Sales task created for Kaveri Foods · owner Rohan". */
export function actionToast(a: Pick<ActionItem, "kind" | "clusterId" | "customerId" | "owner">): string {
  const target = a.customerId ? getCustomer(a.customerId)?.name : getCluster(a.clusterId)?.name;
  const first = a.owner.split(" ")[0];
  const what: Record<ActionItem["kind"], string> = {
    sales_task: "Sales task created",
    engineering_flag: "Flagged to engineering",
    template_check: "Check added to template",
    notify_customer: "Customer notification queued",
  };
  return `${what[a.kind]} for ${target} · owner ${first}`;
}

export const OWNERS = ["Rohan Mehta", "Ananya Rao", "Karthik Iyer", "Giulia Romano", "Mads Nielsen", "Lena Fischer", "Neha Kulkarni (Engineering)", "Thomas Weber (Service lead)"];
