export type CloudType = "sales_cloud" | "service_cloud" | "slack" | "experience_cloud";

export interface CloudInfo {
  label: string;
  key_metrics: string[];
  features: string[];
}

export interface QBRFormData {
  customer_name: string;
  cloud_type: CloudType;
  quarter: string;
  csm_name: string;
  tier: string;
  metrics: Record<string, string>;
  wins: string[];
  goals: string[];
  open_risks: string[];
  context: string;
}

export interface PromptPreview {
  system: string;
  user: string;
}
