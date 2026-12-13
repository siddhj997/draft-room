# Blind Rankings reference model v2 (2026-12-13)

This is an independent editorial model for the solo game, **not Change Alpha**.
All 106 tracks and 78 films in the existing curated pools have title-specific
assessments and a short rationale in `docs/blind-ranking-assessments.js`.
The values are estimates, not scientific measures, votes or independently
surveyed high-school preferences. No room/player data is used.

## Evidence and limits

- Song-level evidence: Spotify all-time and recent daily streams collected from
  [Kworb](https://kworb.net/spotify/songs.html) in December 2026 (rounded to
  millions and thousands respectively; source may change over time).
  The daily counts are global, not age-specific. The selected recording is used
  as a proxy for total title popularity, so separate remixes/versions may be
  underrepresented. Love Story combines the original and Taylor's Version;
  Get Lucky uses the radio edit; Old Town Road uses the larger listed version.
  PSY's [artist table](https://kworb.net/spotify/artist/2dd5mrQZvg6SmahdgVKDzh_songs.html)
  supplies Gangnam Style, which is below the main table's cutoff.
- Historical context: [Official Charts legacy listening](https://www.officialcharts.com/chart-news/the-top-300-most-streamed-songs-from-the-70s-80s-and-90s-revealed/),
  [1990s sales](https://www.officialcharts.com/chart-news/official-charts-70th-anniversary-the-official-top-10-best-selling-singles-from-the-1990s__37738/),
  [Billboard Hot 100 retrospective](https://ca.billboard.com/music/chart-beat/the-weeknds-blinding-lights-is-no-1-on-billboards-top-hot-100-songs-of-the-21st-century-chart),
  [Grammy Viva La Vida](https://www.grammy.com/songs/viva-la-vida/),
  [Grammy Not Like Us](https://www.grammy.com/songs/not-like-us/),
  [1998 Academy Awards](https://www.oscars.org/oscars/ceremonies/1998/memorable-moments).
- Age audience context: [Edison Research Gen Z Audio Report](https://www.edisonresearch.com/wp-content/uploads/2025/06/The-Gen-Z-Audio-Report-Webinar-FINAL.pdf).
  Genre preferences among 13–24-year-olds do not establish title-level teen
  ratings; no automatic genre or release-year bonus is used.
- Film evidence: each item's Rotten Tomatoes critic/audience approval
  percentages and title slug are recorded. They are not average review scores,
  and sample populations, older unverified ratings and newer verified ratings
  differ. They contribute only a fraction to the assessment. Source
  `https://www.rottentomatoes.com/m/<slug>`. Additional context:
  [Rotten Tomatoes all-time list](https://editorial.rottentomatoes.com/guide/best-movies-of-all-time/),
  [AFI lists](https://www.afi.com/afi-lists/),
  [Academy award records](https://awardsdatabase.oscars.org/),
  [Box Office Mojo](https://www.boxofficemojo.com/chart/ww_top_lifetime_gross/),
  [Common Sense Media teen movie recommendations](https://www.commonsensemedia.org/lists/best-teen-movies).
  Box office is recognition context, not a quality score; reach is editorial.
  Teen appeal is an editorial estimate, not measured audience data.
- The remaining per-title fields are independent editorial assessments using
  remembered cultural significance, craft, peak success and age relevance.
  The broad sources inform them; they do not independently establish every
  number or rationale. Exact chart/award verification is not claimed for every title.
  Some facts and numerical snapshots may be incomplete or change.

## Scoring

Music: 25% lasting popularity (80% editorial legacy, 20% log-scaled total
streams), 25% cultural legacy, 25% estimated student appeal (90% editorial
and 10% log-scaled daily global streams), 15% craft, 10% peak success.
Movies: 20% craft/critics, 25% legacy, 25% estimated student appeal,
20% storytelling/audience response, 10% reach. Movie craft and audience
approval are blended, not treated as absolute measures.

A reference is just a proposed ordering for that round. Comparisons with
reference gaps of 2 points or less are accepted either way. For bigger gaps,
weight = (gap - 2)^1.5 times a small top-reference-position multiplier
(1 to 1.35). Total possible loss is normalized by the larger of the actual
weight sum and 2.5^1.5 times the number of pairs. This prevents tiny or scarce
differences from dominating the entire score. Perfect order always gets 100;
a completely reversed close set may still score above zero. Large,
unambiguous inversions remain consequential. Ranking scores have no auction
balancing constraints or random bonuses.

Regression: reported December 13 round (What Makes You Beautiful, Viva la Vida,
Pink + White, Someone Like You, My Heart Will Go On, Umbrella, Hey Ya!, Money
Trees, Havana, Not Like Us) changes from 43.7 to 88.3; 20 of the 45 pairs are
accepted either way. Wonderwall above Hotel Room Service remains a clear
preference, and Hidden Figures above Super Mario Bros. Movie is likewise clear.
No drawn items, history, artwork, auction scores or Firebase rules are changed.
