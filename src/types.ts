export type Provider = "anthropic" | "openai";

export interface UploadedDoc {
  name: string;
  sizeBytes: number;
  base64: string; // raw base64, no data: prefix
}

export interface UserContext {
  currentAge: string; // free-form; empty means "let the model infer"
  extraNotes: string;
}

export interface Analysis {
  currency: string;
  snapshot: {
    monthly_net_income: number;
    monthly_expenses: number;
    monthly_debt_payments: number;
    assets: {
      cash: number;
      investments: number;
      retirement: number;
      property: number;
      other: number;
    };
    liabilities: {
      mortgage: number;
      credit_cards: number;
      other_loans: number;
    };
    net_worth: number;
    dependents: { age: number | null; note: string }[];
    data_gaps: string[];
  };
  projection: {
    assumptions: {
      annual_inflation_pct: number;
      annual_investment_return_pct: number;
      annual_income_growth_pct: number;
      monthly_savings: number;
      rationale: string;
    };
    years: {
      year_offset: number;
      net_worth: number;
      total_assets: number;
      total_liabilities: number;
      annual_cash_flow: number;
    }[];
    ten_year_net_worth: number;
    ten_year_net_worth_real: number;
  };
  health: {
    score: number;
    grade: string;
    summary: string;
    strengths: string[];
    risks: string[];
  };
  recommendations: {
    title: string;
    detail: string;
    estimated_10y_impact: number;
    priority: string;
  }[];
  disclaimer: string;
}

export type Phase =
  | { kind: "idle" }
  | { kind: "running"; streamedChars: number }
  | { kind: "done"; analysis: Analysis }
  | { kind: "error"; message: string };
