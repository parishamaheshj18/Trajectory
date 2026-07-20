/**
 * The JSON schema both providers are constrained to. Written to the common
 * subset of Anthropic structured outputs and OpenAI strict mode:
 * every property required, additionalProperties: false, no numeric bounds.
 */
export const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    currency: {
      type: "string",
      description: "ISO 4217 currency code inferred from the documents, e.g. USD",
    },
    snapshot: {
      type: "object",
      description: "Current financial position extracted from the documents.",
      properties: {
        monthly_net_income: { type: "number" },
        monthly_expenses: { type: "number" },
        monthly_debt_payments: { type: "number" },
        assets: {
          type: "object",
          properties: {
            cash: { type: "number" },
            investments: { type: "number", description: "Stocks, bonds, funds" },
            retirement: { type: "number" },
            property: { type: "number", description: "Real-estate market value if evident" },
            other: { type: "number" },
          },
          required: ["cash", "investments", "retirement", "property", "other"],
          additionalProperties: false,
        },
        liabilities: {
          type: "object",
          properties: {
            mortgage: { type: "number" },
            credit_cards: { type: "number" },
            other_loans: { type: "number" },
          },
          required: ["mortgage", "credit_cards", "other_loans"],
          additionalProperties: false,
        },
        net_worth: { type: "number" },
        dependents: {
          type: "array",
          items: {
            type: "object",
            properties: {
              age: { type: ["number", "null"] },
              note: { type: "string" },
            },
            required: ["age", "note"],
            additionalProperties: false,
          },
        },
        data_gaps: {
          type: "array",
          items: { type: "string" },
          description:
            "Information that was missing from the documents and had to be assumed",
        },
      },
      required: [
        "monthly_net_income",
        "monthly_expenses",
        "monthly_debt_payments",
        "assets",
        "liabilities",
        "net_worth",
        "dependents",
        "data_gaps",
      ],
      additionalProperties: false,
    },
    projection: {
      type: "object",
      properties: {
        assumptions: {
          type: "object",
          properties: {
            annual_inflation_pct: { type: "number" },
            annual_investment_return_pct: { type: "number" },
            annual_income_growth_pct: { type: "number" },
            monthly_savings: { type: "number" },
            rationale: { type: "string" },
          },
          required: [
            "annual_inflation_pct",
            "annual_investment_return_pct",
            "annual_income_growth_pct",
            "monthly_savings",
            "rationale",
          ],
          additionalProperties: false,
        },
        years: {
          type: "array",
          description:
            "Exactly 11 entries: year 0 (today) through year 10. Nominal values.",
          items: {
            type: "object",
            properties: {
              year_offset: { type: "number" },
              net_worth: { type: "number" },
              total_assets: { type: "number" },
              total_liabilities: { type: "number" },
              annual_cash_flow: { type: "number" },
            },
            required: [
              "year_offset",
              "net_worth",
              "total_assets",
              "total_liabilities",
              "annual_cash_flow",
            ],
            additionalProperties: false,
          },
        },
        ten_year_net_worth: {
          type: "number",
          description: "Projected net worth at year 10, nominal",
        },
        ten_year_net_worth_real: {
          type: "number",
          description: "Year-10 net worth in today's purchasing power",
        },
      },
      required: [
        "assumptions",
        "years",
        "ten_year_net_worth",
        "ten_year_net_worth_real",
      ],
      additionalProperties: false,
    },
    health: {
      type: "object",
      properties: {
        score: { type: "number", description: "0-100 overall financial health" },
        grade: { type: "string", description: "One of: A, B, C, D, F" },
        summary: { type: "string" },
        strengths: { type: "array", items: { type: "string" } },
        risks: { type: "array", items: { type: "string" } },
      },
      required: ["score", "grade", "summary", "strengths", "risks"],
      additionalProperties: false,
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          estimated_10y_impact: {
            type: "number",
            description:
              "Estimated change to year-10 net worth if adopted, in the stated currency",
          },
          priority: { type: "string", description: "One of: high, medium, low" },
        },
        required: ["title", "detail", "estimated_10y_impact", "priority"],
        additionalProperties: false,
      },
    },
    disclaimer: { type: "string" },
  },
  required: [
    "currency",
    "snapshot",
    "projection",
    "health",
    "recommendations",
    "disclaimer",
  ],
  additionalProperties: false,
} as const;
