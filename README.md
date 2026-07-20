# Trajectory

**Upload your financial documents. See where you'll be in 10 years.**

Trajectory is a bring-your-own-key (BYOK) web app. You paste your own Anthropic
(Claude) or OpenAI (GPT) API key, drop in your financial PDFs — bank statements,
credit card statements, pay stubs or business income records, insurance payments,
mortgage statements, brokerage/stock statements — and it produces:

- **A financial snapshot** extracted from your documents (income, spending, assets,
  liabilities, dependents), with every assumption it had to make listed explicitly.
- **A 10-year net-worth projection**, year by year, in both nominal terms and
  today's purchasing power, with the assumptions (inflation, returns, income
  growth, savings rate) stated up front.
- **A financial health assessment** — a 0–100 score, letter grade, strengths, and
  risks.
- **Concrete recommendations**, each with an estimated impact on your year-10 net
  worth.

## Privacy model

- **No backend.** Trajectory is a static site. Your API key and your documents
  never touch any server of ours — there isn't one.
- Your key is kept in browser memory (optionally in `localStorage` if you check
  "remember"). Your PDFs are sent **directly from your browser** to the AI
  provider you chose (Anthropic or OpenAI), under your own key and their data
  policies.
- Don't check "remember key" on a shared computer.

## Running locally

```sh
npm install
npm run dev
```

## Deploying to GitHub Pages

The included workflow (`.github/workflows/deploy.yml`) builds and deploys on
every push to `main`. One-time setup in your repo:

1. Push this repository to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually). Your app will be live at
   `https://<user>.github.io/<repo>/`.

## Configuration

- **Providers:** Claude (default model `claude-opus-4-8`) or GPT (default model
  `gpt-5.1`). The model field is editable if you want a cheaper/different model.
- **Limits:** total upload size is capped around 24 MB (the providers cap the
  request at ~32 MB after base64 encoding). PDFs only.

## Disclaimer

Trajectory is an educational tool, not licensed financial advice. Projections
are model-generated estimates built on stated assumptions; verify the extracted
numbers against your documents before acting on anything.
