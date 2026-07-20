import type { Analysis } from "../types";
import { money } from "../lib/format";
import { ProjectionChart } from "./ProjectionChart";

export function Results({ analysis }: { analysis: Analysis }) {
  const { snapshot, projection, health, recommendations, currency } = analysis;
  const growth = projection.ten_year_net_worth - snapshot.net_worth;

  return (
    <section className="results">
      {/* KPI row */}
      <div className="kpi-row">
        <div className="tile">
          <div className="tile-label">Net worth today</div>
          <div className="tile-value">{money(snapshot.net_worth, currency, true)}</div>
        </div>
        <div className="tile hero-tile">
          <div className="tile-label">Projected in 10 years</div>
          <div className="tile-value hero">{money(projection.ten_year_net_worth, currency, true)}</div>
          <div className={`tile-delta ${growth >= 0 ? "up" : "down"}`}>
            {growth >= 0 ? "▲" : "▼"} {money(Math.abs(growth), currency, true)} vs today
          </div>
        </div>
        <div className="tile">
          <div className="tile-label">In today's dollars</div>
          <div className="tile-value">{money(projection.ten_year_net_worth_real, currency, true)}</div>
        </div>
        <div className="tile">
          <div className="tile-label">Financial health</div>
          <div className="tile-value">
            {health.grade} <span className="tile-sub">{Math.round(health.score)}/100</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Net worth trajectory</h2>
        <ProjectionChart projection={projection} currency={currency} />
        <p className="assumptions">
          Assumes {projection.assumptions.annual_investment_return_pct}% investment
          return, {projection.assumptions.annual_inflation_pct}% inflation,{" "}
          {projection.assumptions.annual_income_growth_pct}% income growth, and{" "}
          {money(projection.assumptions.monthly_savings, currency)}/mo saved.{" "}
          {projection.assumptions.rationale}
        </p>
      </div>

      <div className="two-col">
        <div className="card">
          <h2>Where you stand</h2>
          <dl className="snapshot">
            <div><dt>Monthly net income</dt><dd>{money(snapshot.monthly_net_income, currency)}</dd></div>
            <div><dt>Monthly expenses</dt><dd>{money(snapshot.monthly_expenses, currency)}</dd></div>
            <div><dt>Debt payments</dt><dd>{money(snapshot.monthly_debt_payments, currency)}</dd></div>
            <div><dt>Cash</dt><dd>{money(snapshot.assets.cash, currency)}</dd></div>
            <div><dt>Investments</dt><dd>{money(snapshot.assets.investments, currency)}</dd></div>
            <div><dt>Retirement</dt><dd>{money(snapshot.assets.retirement, currency)}</dd></div>
            {snapshot.assets.property > 0 && (
              <div><dt>Property</dt><dd>{money(snapshot.assets.property, currency)}</dd></div>
            )}
            <div><dt>Mortgage</dt><dd>{money(snapshot.liabilities.mortgage, currency)}</dd></div>
            <div><dt>Credit cards</dt><dd>{money(snapshot.liabilities.credit_cards, currency)}</dd></div>
            <div><dt>Other loans</dt><dd>{money(snapshot.liabilities.other_loans, currency)}</dd></div>
            {snapshot.dependents.length > 0 && (
              <div>
                <dt>Dependents</dt>
                <dd>
                  {snapshot.dependents
                    .map((d) => (d.age !== null ? `age ${d.age}` : d.note))
                    .join(", ")}
                </dd>
              </div>
            )}
          </dl>
          {snapshot.data_gaps.length > 0 && (
            <div className="gaps">
              <h3>Assumed (not in your documents)</h3>
              <ul>
                {snapshot.data_gaps.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Health check</h2>
          <p>{health.summary}</p>
          <h3>Strengths</h3>
          <ul className="pos">
            {health.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <h3>Risks</h3>
          <ul className="neg">
            {health.risks.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <h2>What to change</h2>
        <ol className="recs">
          {[...recommendations]
            .sort(
              (x, y) =>
                ["high", "medium", "low"].indexOf(x.priority) -
                ["high", "medium", "low"].indexOf(y.priority),
            )
            .map((r, i) => (
              <li key={i} className="rec">
                <div className="rec-head">
                  <span className={`badge ${r.priority}`}>{r.priority}</span>
                  <strong>{r.title}</strong>
                  <span className={`rec-impact ${r.estimated_10y_impact >= 0 ? "up" : "down"}`}>
                    {r.estimated_10y_impact >= 0 ? "+" : "−"}
                    {money(Math.abs(r.estimated_10y_impact), currency, true)} by year 10
                  </span>
                </div>
                <p>{r.detail}</p>
              </li>
            ))}
        </ol>
      </div>

      <p className="disclaimer">{analysis.disclaimer}</p>
    </section>
  );
}
