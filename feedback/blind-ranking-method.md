# Blind Rankings whole-list model v5 (2026-12-13)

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

The solo game does not construct an ideal order or compare pairs.
It evaluates the overall quality progression from top to bottom using the
draw's mean and standard deviation. Each title contributes once. Section
feedback groups the same losses into top, middle and bottom.

For position fraction p = (index + 0.5) / list size, delta = title
assessment minus draw mean, and spread = population standard deviation
of the drawn assessments, the target is 1.5(1-2p) * spread. The tolerance
is max(0.65, 0.5 * max(spread, 1.5)). Loss is the absolute deviation from
the target beyond that tolerance, divided by 3 * max(spread, 1.5), capped
at one, multiplied by 100/n. A placement thus loses at most 100/n points.
No reference list, pairwise comparisons or numerical item deductions are
displayed. Similar titles retain meaningful tolerance.

A whole-list reversal deduction extends the lower end of the score scale.
Trend is the covariance between title assessment and declining position,
normalized by the draw scale and position standard deviation, bounded to
[-1,1]. Negative trend means stronger titles concentrate lower down.
Additional loss = 36 * clamp((-trend-0.1)/0.9,0,1)^1.3 *
clamp((baseLoss-20)/10,0,1). The second factor protects lists with small
overall placement losses; no additional deduction applies if base loss is
20 points or less. This is one aggregate statistic, not repeated pairwise
comparisons or extra per-title deductions. A close draw reduces trend
strength through the same absolute scale floor.

Calibration (300 seeded draws per category and each of 3, 10, 20 slots):
ten-item random lists averaged 75.6 (songs) and 76.4 (movies); descending
lists averaged 99.1 and 98.5; reversed lists averaged 32.1 and 33.7.
529 of 600 reversed ten-item lists scored below 40; one of 600 random
ten-item lists scored 95+. Short or unusually close rounds naturally
have a higher chance of scoring well. These are simulations, not player
statistics.

Prior screenshot examples: Timber at #1 in the submitted ten-song list
scores 75.8 (v4: 76.2); Timber at #1 in an otherwise descending list
scores 89.2 (unchanged), and the reversed set scores 31.3 (v4: 64.8).
The earlier ten-song screenshot scores 83.7 (unchanged). The deliberately
bad Hotel Room Service/Timber/Party Rock Anthem/Faded/... list scores
26.8 (v4: 61.0).
No title assessments, drawn items, history, artwork, auction scores or
Firebase rules are changed.
