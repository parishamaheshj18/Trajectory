import type { Analysis } from "../types";

/** Sample output shown when the app is opened with ?demo — no API key needed. */
export const DEMO_ANALYSIS: Analysis = {
  currency: "USD",
  snapshot: {
    monthly_net_income: 7400,
    monthly_expenses: 5150,
    monthly_debt_payments: 2210,
    assets: {
      cash: 18500,
      investments: 42300,
      retirement: 88000,
      property: 445000,
      other: 0,
    },
    liabilities: { mortgage: 318000, credit_cards: 6800, other_loans: 14200 },
    net_worth: 254800,
    dependents: [
      { age: 7, note: "listed on insurance statement" },
      { age: 11, note: "listed on insurance statement" },
    ],
    data_gaps: [
      "No retirement contribution rate visible — assumed 6% of gross with employer match",
      "Insurance coverage amounts not stated — assumed adequate term life coverage",
    ],
  },
  projection: {
    assumptions: {
      annual_inflation_pct: 2.5,
      annual_investment_return_pct: 6,
      annual_income_growth_pct: 3,
      monthly_savings: 1450,
      rationale:
        "Conservative long-run averages; mortgage amortization from the statement's schedule.",
    },
    years: [
      { year_offset: 0, net_worth: 254800, total_assets: 593800, total_liabilities: 339000, annual_cash_flow: 17400 },
      { year_offset: 1, net_worth: 285900, total_assets: 617100, total_liabilities: 331200, annual_cash_flow: 18000 },
      { year_offset: 2, net_worth: 319200, total_assets: 642300, total_liabilities: 323100, annual_cash_flow: 18600 },
      { year_offset: 3, net_worth: 354900, total_assets: 669500, total_liabilities: 314600, annual_cash_flow: 19200 },
      { year_offset: 4, net_worth: 393100, total_assets: 698800, total_liabilities: 305700, annual_cash_flow: 19800 },
      { year_offset: 5, net_worth: 434000, total_assets: 730400, total_liabilities: 296400, annual_cash_flow: 20400 },
      { year_offset: 6, net_worth: 477800, total_assets: 764500, total_liabilities: 286700, annual_cash_flow: 21100 },
      { year_offset: 7, net_worth: 524700, total_assets: 801200, total_liabilities: 276500, annual_cash_flow: 21700 },
      { year_offset: 8, net_worth: 574900, total_assets: 840700, total_liabilities: 265800, annual_cash_flow: 22400 },
      { year_offset: 9, net_worth: 628700, total_assets: 883300, total_liabilities: 254600, annual_cash_flow: 23100 },
      { year_offset: 10, net_worth: 686400, total_assets: 929300, total_liabilities: 242900, annual_cash_flow: 23800 },
    ],
    ten_year_net_worth: 686400,
    ten_year_net_worth_real: 536200,
  },
  health: {
    score: 68,
    grade: "B",
    summary:
      "Solid income and home equity, but high-interest credit card debt and a thin emergency fund are dragging on an otherwise healthy trajectory.",
    strengths: [
      "Positive monthly cash flow of about $2,250",
      "Consistent retirement contributions with employer match",
      "Mortgage rate below current market — worth keeping",
    ],
    risks: [
      "$6,800 of credit card debt at ~24% APR is compounding faster than your investments",
      "Cash covers ~3.6 months of expenses — below the 6-month target with two dependents",
      "College costs begin in ~7 years for the older child; no 529 visible",
    ],
  },
  recommendations: [
    {
      title: "Pay off the credit cards before anything else",
      detail:
        "At ~24% APR the $6,800 balance costs about $1,600/year. Redirect three months of surplus cash flow to clear it, then keep the cards on autopay-in-full.",
      estimated_10y_impact: 24000,
      priority: "high",
    },
    {
      title: "Move idle cash to a high-yield account",
      detail:
        "Your checking balance beyond one month of expenses earns effectively nothing. A HYSA at ~4% on ~$12,000 adds ~$480/year risk-free.",
      estimated_10y_impact: 6100,
      priority: "medium",
    },
    {
      title: "Open a 529 for each child",
      detail:
        "Starting $200/mo per child now, with 7 and 11 years of growth, covers a meaningful share of in-state tuition and may reduce state taxes.",
      estimated_10y_impact: -38000,
      priority: "medium",
    },
  ],
  disclaimer:
    "This is an educational model-generated estimate, not licensed financial advice. Verify extracted figures against your documents.",
};
