# SaaS tool cost ledger: the guide

A ledger of every software tool a company pays for, turned into one monthly number per tool and checked against the books once a month. It answers two questions: what does our software cost a month, and which lines nobody can explain. The workbook (`saas-tool-cost-ledger.xlsx`) does the arithmetic. The CSV (`tool-cost-ledger-sample.csv`) has the same sample rows for tools that do not read formulas.

All tools, owners and amounts in the files are fictional.

---

## The rules

**1. One row per tool, free ones too.**
A free plan with a usage limit is a cost waiting to happen. If it is not on the list, nobody notices when it starts to charge.

**2. Write the price the way you pay it.**
Amount, currency, period (month, year or once) and per (flat or per user). The workbook turns that into one monthly figure in euros: a yearly price divided by twelve, a per-user price times its users, another currency times its rate. Put the rate on the row, so you can see which rate a number used.

**3. Say how sure you are.**
Cost kind is Fixed (on an invoice), Estimate (usage based or remembered), Unknown (nobody has found the invoice), Free, Fee or Cancelled. An unknown amount stays marked as unknown. Never type a zero to make the total look complete.

**4. The books never overwrite the ledger.**
Once a month, copy what the books say each tool cost into the booked column. The match column shows which lines agree within the tolerance on the Settings sheet and which need an explanation. Change the ledger only after a person has looked at the difference and knows the reason: more seats, a price change, a late invoice, a tool nobody cancelled.

**5. Every line that differs gets a next step.**
Keep, review, drop, build (replace it with something of your own) or cancelled. A line marked drop stays until its last invoice is booked, then it moves to cancelled.

**6. One owner per tool, by role.**
Write the role, not the person. The sheet then survives people changing jobs.

**7. Count the guesses before you trust the total.**
The Summary sheet shows the share of the monthly cost that is confirmed by an invoice. If half the total is estimates, the total is a range.

---

## The sheets

| Sheet | What it holds |
|---|---|
| How to use | The rules above, short |
| Tools | One row per tool, with formulas for the monthly cost, the difference and the match |
| Areas | Monthly cost, tool count, guesses and lines to explain per area |
| Summary | Monthly and yearly cost, the confirmed share, lines to explain, tools marked drop, unknown amounts |
| Settings | Base currency and the tolerance for a match |

## Columns on the Tools sheet

| Column | What goes in |
|---|---|
| Tool | Product name |
| Area | What job it does: sales, design, analytics, support and so on |
| Owner | The role that decides about it |
| Status | Keep, Review, Drop, Build, Cancelled |
| Cost kind | Fixed, Estimate, Unknown, Free, Fee, Cancelled |
| Amount, Currency, Period, Per, Users | The price as you pay it |
| Rate to EUR | The rate used for this row |
| Monthly cost, EUR | Formula |
| Booked last month, EUR | From the books |
| Difference, EUR | Formula: booked minus monthly cost |
| Match | Formula: Matches, To explain, No booking or Ended |
| Usefulness 1 to 5 | How much the team would miss it |
| Overlaps with | The tool that does the same job |
| Next step | One line |

## The monthly routine

1. Export what the books say each tool cost last month.
2. Paste the amounts into the booked column. Change nothing else yet.
3. Filter Match to "To explain". Ask each owner for the reason.
4. Fix the ledger row only when the reason is known. Write the reason in Next step.
5. Add any tool that is in the books and not in the ledger, even if nobody owns it yet.
6. Look at Usefulness and Overlaps once a quarter. That is where the tools to drop are.

Template by Wojciech Luszczynski, wojciech.io.
