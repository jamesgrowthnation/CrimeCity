# CrimeCity: The Game

**CrimeCity** is a fast, browser-based strategy game for six rival crews. Any seat can be controlled by a human player or a bot, allowing solo play, local hot-seat games, mixed human/bot games, and fully automated simulations.

> **Play now:** https://crimecity.james-isilay.chatgpt.site

## Origins and inspiration

CrimeCity takes inspiration from the strategic ideas behind *It's a Crime!*, a computer-moderated play-by-mail game first published by Adventures By Mail in September 1985.

The original game was designed, written, and programmed by Jack Everitt, Robert Cook, and Michael Popolizio. Players began as small gang leaders in New York, recruited members, captured territory, earned money, managed morale and notoriety, and used diplomacy to advance toward mob-boss and Godfather status.

*It's a Crime!* became one of the best-known games of the play-by-mail era:

- It won the Origins Award for Best New Play-by-Mail Game of 1986.
- It received a second Origins Award for Best Play-by-Mail Game of 1989.
- Contemporary reports claimed more than 10,000 active players by 1988.
- Adventures By Mail reported that more than 50,000 people had played by 1990.
- KJC Games later operated a computer-moderated play-by-email version with roughly 110 gangs in each game.

CrimeCity is not a reproduction of the original rules or presentation. It is an original, much faster browser adaptation of the broad strategic themes: territorial expansion, crew growth, uncertain confrontations, resource management, rising police attention, and competition for city-wide dominance.

## The objective

Win by becoming the first crew to achieve either of two victory conditions:

1. **Turf control** — control at least 28% of the city blocks.
2. **Notoriety** — reach 100 notoriety.

The exact turf target changes with the chosen city size.

| City | Total blocks | Approximate turf target |
|---|---:|---:|
| 6 × 6 | 36 | 11 |
| 8 × 8 | 64 | 18 |
| 10 × 10 | 100 | 28 |
| 12 × 12 | 144 | 41 |

## Starting a game

Every game contains exactly six crews. Before building the city, players choose:

- A city size from 6 × 6 to 12 × 12 blocks.
- Whether each of the six crew seats is controlled by a human or a bot.

Each crew begins with:

- One controlled block
- $520 cash
- 12 crew members
- 72% morale
- 8% heat
- 10 notoriety

Human games use local hot-seat play. Online accounts and remote multiplayer are not currently included.

## The six crews

| Crew | Identity |
|---|---|
| **Red Crowns** | Rule by reputation |
| **Glass Tigers** | Quiet. Fast. Final. |
| **Gold Saints** | Every favor has a price |
| **Violet Hand** | Information owns the street |
| **Iron Foxes** | Take ground, keep ground |
| **Blue Razors** | Cold plans, clean exits |

The crews currently share the same starting statistics. Their colors and identities make territory and standings easy to follow.

## Turn structure

Each crew resolves **four consecutive orders** during its turn. Order sequence matters because every result immediately affects the orders that follow. A crew could run rackets, buy weapons, rally morale, and then attack with its improved force.

After the fourth order, play passes to the next crew. A complete round contains 24 orders: four for each of the six crews.

After all six crews finish:

1. Passive block income is paid.
2. Crew upkeep is deducted.
3. Morale and heat are adjusted.
4. Recruits and punks may be promoted.
5. Alliance durations are checked.
6. A new round begins.

Bots use the same four-order structure and choose each new action after seeing the prior result.

## Orders

### Claim block

Attempt to capture an adjacent block.

A crew can only attack a block directly north, south, east, or west of its existing territory. Neutral resistance depends partly on the block's value. A rival-controlled block is defended by the rival crew's size and morale as well as the value of the target.

A successful claim:

- Transfers control of the block.
- Increases the attacker's turf and notoriety.
- Costs some crew strength.
- Raises heat.
- Damages the defender when taking rival territory.

A failed claim costs members and morale.

### Recruit

Spend **$120** to add between three and six new crew members.

Recruiting also creates a small amount of heat and raises morale slightly.

### Run rackets

Collect the full listed value of every block the crew controls.

This produces immediate cash but raises both heat and notoriety. Larger territories generate more income and more attention.

### Rally crew

Spend **$90** to restore 16 morale.

Morale contributes to a crew's effectiveness when claiming or defending territory.

### Lay low

Reduce heat substantially, lose a small amount of notoriety, and collect a modest $30.

Laying low is useful when an aggressive expansion or racket strategy has attracted too much attention.

## Blocks and the city map

Every block has:

- A grid coordinate
- A district
- A building type
- A cash value
- An owner or neutral status

The city contains six named districts:

- The Narrows
- South Market
- Foundry
- Canal Ward
- Old Station
- Highline

Block values range from $35 to $100 per collection. The tactical map highlights legal adjacent targets for the active human crew.

## Core statistics

### Cash

Pays for recruitment and morale rallies. Cash also determines whether a crew can meet its upkeep at the end of each round.

### Crew

Represents the people available to attack and defend territory. Claims consume members, particularly when they fail.

### Heat

Represents police pressure and unwanted attention. Aggressive actions and rackets increase it; laying low and completing a round reduce it.

### Morale

Affects attack and defence strength. Failed attacks, lost territory, and financial trouble lower morale.

### Notoriety

Represents city-wide reputation and influence. Successful expansion and rackets raise it. Reaching 100 wins the game.

### Turf

The number of city blocks controlled by the crew. Reaching the city-specific target wins the game.

## How battles are resolved

Claims are deliberately uncertain.

The attacker draws strength from crew size and morale, plus a random tactical factor. A neutral target resists according to its block value. A rival target adds the defender's crew, morale, block value, and its own random tactical factor.

This means the largest crew is favored but never guaranteed to win. Timing, morale, target selection, and risk management matter.

After every turf attack or ambush, the **Fight Report** opens in the Street Wire. It records the exact force sent by both sides: recruits, punks and pros; handguns and machine guns; the weapon loadout assigned by rank; base combat strength; morale, alliance, watch, block-cover and random tactical modifiers; final strength; casualties; and the outcome. Because the report uses the values captured by the combat engine at the instant the order resolves, its totals are the actual result rather than an estimate.

## Strategy

A reliable early plan is to recruit once, expand through valuable neutral blocks, and use rackets to fund further growth. But no single sequence is always correct.

Useful principles include:

- Expand toward high-value blocks without creating an exposed frontier.
- Recruit before repeated attacks reduce the crew below a safe level.
- Run rackets when the income justifies the added heat.
- Rally before attacking a strong rival.
- Lay low before heat becomes strategically restrictive.
- Watch both turf and notoriety; a crew can win through either route.
- Attack the leader before its final claim, not after.

## Game history and final positions

Every completed match is saved in the browser's local storage on the device where it was played. The **History** screen records up to 50 games.

For each completed game it shows:

- Winning crew
- Victory condition
- Date and time
- City size
- Finishing round
- Final positions from first to sixth
- Blocks controlled by each crew
- Notoriety of each crew
- Remaining cash
- Whether each seat was human or bot

Final positions are ranked by:

1. Blocks controlled
2. Notoriety
3. Remaining cash

Because history is stored locally, records do not currently synchronize between browsers or devices.

## Current scope

CrimeCity currently includes:

- Six configurable human/bot seats
- Bot-only simulation
- Four principal city sizes plus slider-selected sizes
- Adjacent territorial expansion
- Recruitment, rackets, morale, heat, and notoriety
- Strategic automated opponents
- Two victory conditions
- Live street reports and standings
- Persistent local match history
- Responsive desktop and mobile layouts

## Planned possibilities

Potential future extensions include:

- Account-based persistent history
- Remote multiplayer
- Named human player profiles
- Crew-specific abilities
- Alliances and diplomacy
- Save-and-resume games
- Multiple orders per round
- Campaign progression
- Public leaderboards and statistics
- Replays and turn-by-turn match archives

## Expanded gang systems

CrimeCity now adapts several of the deeper systems documented in the original *It's a Crime!* rulebook.

### Crew ranks and promotion

Gang members are divided into three experience levels:

- **Recruits** provide basic strength.
- **Punks** are experienced members with greater combat value.
- **Pros** are gang leaders and the most effective fighters.

New members enter as recruits. At the end of every round, some recruits are promoted to punks. Every third round, an eligible punk is promoted to pro. Losses are taken from recruits first, then punks, while every gang retains at least one pro.

This follows the original game's distinction between 'cruits, punks and pros, where combat values increased sharply with experience.

### Arsenal

Crews can spend an order and cash to improve their combat strength:

| Purchase | Cost | Effect | Additional consequence |
|---|---:|---|---|
| Two handguns | $300 | Moderate permanent combat bonus | +4 heat |
| One machine gun | $800 | Large permanent combat bonus | +9 heat and +4 notoriety |

Weapons improve both claims and ambushes. They are most effective when backed by a trained crew. The original rules similarly offered shotguns and submachine guns as special items used in control, ambush and robbery orders.

### Alliances

A human-controlled crew may form an alliance with one other unallied crew only after an explicit confirmation. Bots may form alliances with other bots, but cannot automatically place a human crew into a pact. The pact lasts four rounds and can be ended with a confirmed alliance order.

While allied:

- The two crews cannot claim each other's blocks.
- They cannot ambush each other.
- Each contributes a limited support bonus to the other's territorial claims.
- Both receive an immediate morale increase when the deal is formed.

An alliance does not create a shared victory. Each crew still competes independently for turf or notoriety, so allies may become rivals again when the pact expires.

This formalizes the peace talks, information exchange, deals and crime-family diplomacy that made the original play-by-mail game strategically complex.

### Ambush

An ambush targets a specific rival-owned block whose turf touches the active crew's territory. The player selects that outlined enemy block directly on the city map. It damages crew strength without transferring the block.

Success depends on:

- Crew ranks
- Handguns and machine guns
- Morale
- The target's defensive preparation
- Tactical uncertainty

A successful ambush removes rival members, lowers rival morale, increases the attacker's notoriety and generates substantial heat. A failed ambush costs the attacker personnel and morale.

### Watch rival

A crew can place a standing watch order on one rival. The order remains active until replaced.

Watching a rival provides a significant defensive bonus when that crew tries to claim the watcher's territory or stage an ambush. This adapts the original **Defend Against Gang** order, which let a player prepare specifically for one opponent.

### Alliance and arsenal strategy

- Handguns are efficient early protection; machine guns are expensive but decisive in sustained conflict.
- A weak crew can use an alliance to survive while rebuilding its ranks and cash.
- An alliance with the second-place crew may be more dangerous than fighting alone because only one ally can ultimately win.
- Watch the leading aggressor before it reaches your border.
- Ambush before a turf attack to reduce a strong defender, but account for the heat it creates.
- Promotions reward survival: preserving experienced punks and pros can matter more than repeatedly buying recruits.

### Research basis

The expanded systems draw from the [official KJC gang and city rules](https://www.kjcgames.com/crime/index.php?page=2&rule_page=2), [movement, communication and battle rules](https://www.kjcgames.com/crime/index.php?page=2&rule_page=3), [official order list](https://www.kjcgames.com/crime/index.php?page=2&rule_page=4), [progression and Boss Level rules](https://www.kjcgames.com/crime/index.php?page=2&rule_page=6), and [combat-value reference](https://www.kjcgames.com/crime/index.php?page=2&rule_page=8). CrimeCity compresses those ideas into an original six-player browser ruleset rather than reproducing the PBM game's calculations.

## Sources and further reading

- [*It's a Crime!* history](https://en.wikipedia.org/wiki/It%27s_a_Crime_%28play-by-mail_game%29)
- [KJC Games rules](https://www.kjcgames.com/crime/index.php?page=2&recommender=_none)
- [CrimeCity source repository](https://github.com/jamesgrowthnation/CrimeCity)
- [Play CrimeCity](https://crimecity.james-isilay.chatgpt.site)

---

CrimeCity is an original browser game. It is inspired by broad mechanics associated with classic play-by-mail strategy games and does not copy the original game's rules text, setting material, or presentation.
