# Product requirements — v1.0

## Positioning
A free, open-source office-culture joke with a useful calculator inside it. A taxi meter for meetings; not a productivity dashboard, financial report or monetized service.

## Problem
Meetings consume collective time, and attendee count alone hides differences in hourly cost. Users should be able to quickly estimate the cost of a planned meeting, then watch a meter in real time and get a transparent summary.

## User stories and acceptance
| Story | Acceptance |
|---|---|
| Quick start | Choose Quick, enter count and average rate, see the combined cost and begin. |
| Role-based | Detailed mode supports adding/removing groups, typing or picking a designation, entering quantity and editable hourly rate. |
| Country rates | Select one of eight profiles; receive explicitly illustrative local-currency suggestions. Country switch loads new rates for recognized roles and leaves unknown custom rates empty. |
| Templates | Choose Engineering (VP, AVP, 3 developers, PM), Sales (VP Sales, 4 AEs, 2 SEs, 3 CSMs), or Leadership. |
| Planned estimate | Enter duration 1–1440 minutes, see total, person-hours and breakdown. |
| Meter | Start, pause, resume, end. Config locked after start, cost calculated from elapsed running time. |
| Receipt | After end, see itemized role costs, attendees, duration, rate profile, estimated total, and copy text/download PNG. |
| Social sharing | After end, generate a square aggregate card and caption with total estimated cost, elapsed duration, headcount and site URL. X and WhatsApp prefill result text; Facebook opens link sharing with separate caption copy; Instagram uses native file share when supported or image download. |
| Privacy | No account, tracking or backend; draft preferences kept on device; running meetings reset upon reload. |
| Accessibility | Semantic labels, keyboard access, focus states, responsive to 320px, contrast, no rapidly announced totals. |

## Rate definition
Hourly labor cost per attendee, as configured by the user. The provided defaults are demo estimates only. Users can supply fully loaded employer cost if desired. The app is not a salary survey and cannot quantify ROI or lost money.

## Out of scope
Mixed-country sessions, FX conversion, annual compensation calculators, employee-level data, live joining/leaving, recurring-meeting analysis, saved team history, calendar integration, authentication and monetization.
