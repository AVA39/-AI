export interface DiagnosisInput {
  familySize: number; // 1, 2, 3, 4, 5 (for 5 or more)
  phoneCost: number;
  internetCost: number;
  insuranceCost: number;
  subscriptionCost: number;
  electricityCost: number;
  gasCost: number;
  otherCost: number;
  lastReviewTime: string; // 'within_half_year' | 'within_1_year' | 'within_3_years' | 'over_3_years' | 'dont_remember'
  mainConcern: string; // 'phone' | 'insurance' | 'internet' | 'subscription' | 'utility' | 'whole' | 'dont_know'
}

export interface SavingsDetail {
  category: string;
  categoryLabel: string;
  current: number;
  estimated: number;
  savings: number;
  reason: string;
}

export interface DiagnosisResult {
  score: number;
  scoreLabel: string;
  scoreColor: string;
  monthlySavings: number;
  annualSavings: number;
  savingsBreakdown: SavingsDetail[];
  rankings: { categoryLabel: string; savings: number }[];
  futureUse: string;
  aiComment?: string;
}

export interface Lead {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  contactType: 'free_consult' | 'line_consult' | 'seminar';
  diagnosisInput?: DiagnosisInput | null;
  diagnosisResult?: {
    score: number;
    monthlySavings: number;
    annualSavings: number;
  } | null;
}

export interface ClickMetrics {
  lineClicks: number;
  seminarClicks: number;
  consultationClicks: number; // 無料相談のボタンそのもののクリック数
}

export interface AdminStats {
  totalDiagnosesCount: number;
  totalLeadsCount: number;
  leads: Lead[];
  metrics: ClickMetrics;
}
