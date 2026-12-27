# Design system

## Direction
Retro-industrial minimalism: physical taxi display with amber mono numerals against deep carbon; warm printed paper for configuration, itemized thermal receipt at session end. Main message: “This could’ve been an email.” The design is serious; the voice is dry, irreverent and aimed at meeting culture, not individuals.

## Tokens
| Token | Value |
|---|---|
| Paper | #EAE8DF |
| Configuration | #F6F4EC |
| Receipt | #FFFDF4 |
| Carbon | #20221F |
| Amber | #FFB64D |
| Display recess | #131811 |
| Muted text | #5F6258 |
| Typeface | Inter / IBM Plex Mono (self-hosted) |

## Layout
Desktop: prominent meter and estimate at left, setup at right. Mobile: meter, setup, estimate, then receipt. Visible labels, one-column flow at <=870px. No illustrations, gradients or distracting animation; the interface itself is the product.

## Social receipt
Keep the detailed receipt separate from the public square card. Carbon meter, amber cost, duration, headcount and punchline; never include role names or salary rates. Show the card before sharing. Clearly explain Facebook link/caption and Instagram file-sharing constraints.

## States
Standby → running → paused ⇄ running → complete → new meeting. End is possible from running or paused. Settings cannot change after start. A new meeting keeps the setup and clears elapsed time.

Keep calculations honest: "Total estimated cost", followed by the deadpan punchline "Hope we aligned." Quips change only at elapsed-time milestones and when the meter pauses or ends. Avoid rapidly announcing quips, shaming specific attendees, or calling estimated labor costs actual losses. Display user data as text, never HTML. The cost readout is not aria-live; status and action feedback are.
