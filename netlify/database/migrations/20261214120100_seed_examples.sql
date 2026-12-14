-- Three FICTIONAL example reports (invented people), listed on the Exchange,
-- so the home page and an example report look alive on first visit.
-- owner_token_hash is a non-hex sentinel, so no ownerToken can ever match it.

INSERT INTO reports (slug, owner_token_hash, company_name, ticker, listed, created_at, report_json, transcript_json) VALUES
(
  'loaf2026', 'seed:no-owner', 'Ines Calloway, Inc.', 'LOAF', true, now() - interval '3 days',
  $json${
    "companyName": "Ines Calloway, Inc.",
    "ticker": "LOAF",
    "fiscalYear": 2026,
    "tagline": "Rising steadily since 5 a.m.",
    "ceoLetter": "Dear shareholders,\n\n2026 was the year this company stopped being a garage with two ovens and started being a bakery that happens to live in a garage. We secured a permanent stall at the Saturday farmers market and signed our first wholesale client, a café that now takes 40 croissants a day. We also laminated roughly 2,000 batches of dough, which I mention mostly so you understand the state of my forearms.\n\nNot everything rose. In July the walk-in fridge failed and took a full weekend of dough with it. I would like to thank Wen, who ran the stall while I had the flu, and my sister, who kept the books honest. Management also took 11 days off, an all-time high.\n\nNext year we are looking for a shopfront with a window. And Sundays.\n\nYours, with flour on everything,\nInes",
    "highlights": [
      "Secured a permanent pitch at the Saturday farmers market",
      "Signed a first wholesale client: one café, 40 croissants a day",
      "Took 11 days off, an increase of 11 on the prior year"
    ],
    "keyMetrics": [
      {"label": "Dough batches laminated", "value": "~2,000", "note": "Approximate. Forearms audited separately."},
      {"label": "Daily wholesale croissant order", "value": "40", "note": "One café. First contract of its kind."},
      {"label": "Days off", "value": "11", "note": "Prior year: 0. Growth rate: undefined."},
      {"label": "Market presence", "value": "Permanent", "note": "Saturdays, weather permitting."},
      {"label": "Wedding cakes accepted", "value": "Under review", "note": "See R&D, note 1."}
    ],
    "segments": [
      {"name": "Work", "score": 9},
      {"name": "Learning", "score": 6},
      {"name": "People", "score": 8},
      {"name": "Rest", "score": 4},
      {"name": "Side quests", "score": 3}
    ],
    "writeOffs": [
      {"title": "Walk-in fridge, July", "body": "One full weekend of dough written off. Reclassified as an expensive but thorough lesson in warranties."},
      {"title": "The flu", "body": "A week of unplanned downtime, fully covered by the market-stall reserve (Wen)."}
    ],
    "rnd": [
      {"title": "Saying no is a product", "body": "Wedding cakes consume margin and weekends. Management is piloting the word \"no\"."},
      {"title": "Warranties are not a scam", "body": "At least, not the fridge one."}
    ],
    "riskFactors": [
      "Continued exposure to the global butter market.",
      "Key-person dependency: the company has one baker, and she would like a nap.",
      "Shopfront ambitions may be materially affected by local rents."
    ],
    "outlook2027": "Management guides toward a physical shopfront with a window, continued wholesale growth and the introduction of Sunday as a non-trading day. Dough volumes are expected to remain elevated. Wedding-cake revenue is expected to decline, deliberately.",
    "auditorsOpinion": "In our opinion, these accounts give a true and fair view of a year that was mostly butter and nerve. We note the fridge. We forgive the fridge.\n\nHindsight & Partners, Chartered Accountants"
  }$json$::jsonb,
  $json$[
    {"q": "For the record: your name, and what you spent 2026 doing?", "a": "Ines Calloway. I run a two-oven bakery in a converted garage and spent 2026 trying to make it an actual business."},
    {"q": "What were the wins you're proudest of?", "a": "Got a permanent spot at the Saturday farmers market, and a café started ordering 40 croissants a day."},
    {"q": "And what didn't go to plan?", "a": "The walk-in fridge died in July and I lost a whole weekend of dough."},
    {"q": "Who mattered this year?", "a": "My neighbour Wen, who covered the stall when I had the flu, and my sister, who did my books."},
    {"q": "Give me a number you're proud of.", "a": "About 2,000 batches of dough laminated. Also 11 days off, which is 11 more than last year."},
    {"q": "What would you tell January-you?", "a": "Stop saying yes to wedding cakes. And buy the fridge warranty."},
    {"q": "What should 2027 bring?", "a": "A real shopfront with a window, and Sundays off."}
  ]$json$::jsonb
),
(
  'juno2026', 'seed:no-owner', 'Juno Feliciano, Inc.', 'JUNO', true, now() - interval '2 days',
  $json${
    "companyName": "Juno Feliciano, Inc.",
    "ticker": "JUNO",
    "fiscalYear": 2026,
    "tagline": "From triage to TypeScript.",
    "ceoLetter": "Dear shareholders,\n\nThis year the company executed a full pivot: eight years in ward nursing, wound down; software, spun up. I studied at night, finished a bootcamp, and shipped a shift-swap app that my old ward genuinely uses, which remains the review I care about most. In October we closed our first junior developer role.\n\nI want to be transparent about the process. Four technical interviews ended in rejection before the fifth ended in an offer. I count that as a 20% conversion rate and a 100% success rate.\n\nThanks are owed to Bea, my former charge nurse, who tested everything, and to a study group of three strangers who became colleagues. The coding streak stands at 312 days. I have learned that staying calm in a crisis transfers well, and that imposter feelings do not leave; you simply learn to work alongside them.\n\nYours, recompiling,\nJuno",
    "highlights": [
      "Completed a career pivot from ward nursing to software",
      "Shipped a shift-swap app now in use on a real hospital ward",
      "Landed a first junior developer role in October"
    ],
    "keyMetrics": [
      {"label": "Coding streak", "value": "312 days", "note": "Consecutive. Weekends included, regrettably."},
      {"label": "Technical interviews", "value": "5", "note": "4 rejections, 1 offer."},
      {"label": "Offer conversion", "value": "1 of 5", "note": "Sufficient."},
      {"label": "Years of nursing carried forward", "value": "8", "note": "Crisis calm, fully transferable."},
      {"label": "Users on the old ward", "value": "Some, gratefully", "note": "Exact count not disclosed."}
    ],
    "segments": [
      {"name": "Work", "score": 8},
      {"name": "Learning", "score": 10},
      {"name": "People", "score": 7},
      {"name": "Rest", "score": 3},
      {"name": "Side quests", "score": 6}
    ],
    "writeOffs": [
      {"title": "Interviews one through four", "body": "Reclassified from \"failures\" to \"paid-for practice\". No further impairment expected."},
      {"title": "Regular sleep", "body": "Suspended for the duration of the bootcamp. Restoration is planned for 2027."}
    ],
    "rnd": [
      {"title": "Calm is transferable", "body": "Eight years of triage turned out to be excellent preparation for production incidents."},
      {"title": "Imposter feelings are a constant, not a variable", "body": "Management has stopped waiting for them to resolve and now budgets for them."}
    ],
    "riskFactors": [
      "Exposure to undocumented legacy code of unknown origin.",
      "A 312-day streak creates pressure never, ever to take a day off.",
      "Former colleagues may submit feature requests at any hour of the night shift."
    ],
    "outlook2027": "Guidance for 2027 focuses on depth over breadth: getting good at testing, mentoring one other career-changer, and returning sleep to regular hours. Management expects the streak to continue, though not at the expense of the sleep target.",
    "auditorsOpinion": "We have examined the pivot and find it bold, well executed and only slightly sleep-deprived. The ward's continued use of the app is the strongest evidence on file.\n\nHindsight & Partners, Chartered Accountants"
  }$json$::jsonb,
  $json$[
    {"q": "For the record: your name, and what you spent 2026 doing?", "a": "Juno Feliciano. I left ward nursing after eight years and taught myself to code at night."},
    {"q": "What are the wins you'd put on the front page?", "a": "Finished a bootcamp, shipped a shift-swap app my old ward actually uses, and got my first junior dev job in October."},
    {"q": "What was the hardest moment?", "a": "I failed my first four technical interviews. The fifth one I got."},
    {"q": "Who helped you through it?", "a": "My old charge nurse Bea, who tested the app, and a study group of three people I met online."},
    {"q": "Any number you're proud of?", "a": "312 days of coding streak. 4 rejections, 1 offer."},
    {"q": "What did you learn that you'd tell January-you?", "a": "Being calm in a crisis is a transferable skill. And the imposter feeling doesn't go away, you just get used to it."},
    {"q": "What should 2027 bring?", "a": "Get good at testing, mentor someone else switching careers, and sleep regular hours."}
  ]$json$::jsonb
),
(
  'kofi2026', 'seed:no-owner', 'Kofi Hargreave, Inc.', 'KOFI', true, now() - interval '1 day',
  $json${
    "companyName": "Kofi Hargreave, Inc.",
    "ticker": "KOFI",
    "fiscalYear": 2026,
    "tagline": "Structurally sound, mostly.",
    "ceoLetter": "Dear shareholders,\n\n2026 was a year of studio, a part-time role in bicycle maintenance, and a determined expansion into the food sector. The headline: my studio project was selected for the end-of-year show, which I am told is a big deal and which I am choosing to believe. I also built 14 physical models, several of them twice.\n\nIn March we missed a deadline after materially underestimating a model build, and the grade reflected that. Lesson booked. On the domestic front, operations now extend well beyond pasta, with six dishes produced without a recipe, thanks entirely to my flatmate Ravi. I also thank my tutor, who advised me to stop overdesigning, advice I am still processing.\n\nFor 2027, the company is pursuing a summer internship and proper hand drawing.\n\nYours, with glue on my fingers,\nKofi",
    "highlights": [
      "Studio project selected for the end-of-year show",
      "Diversified beyond pasta into six recipe-free dishes",
      "Held a part-time role at a bike shop alongside full-time studio"
    ],
    "keyMetrics": [
      {"label": "Physical models built", "value": "14", "note": "Some built twice. Counted once, generously."},
      {"label": "Dishes cooked without a recipe", "value": "6", "note": "Supply chain: Ravi."},
      {"label": "Deadlines missed", "value": "1", "note": "March. See Write-offs."},
      {"label": "End-of-year shows featured in", "value": "1", "note": "Of 1 attempted."},
      {"label": "Pasta dependency", "value": "Down, decisively", "note": "Remains a core holding."}
    ],
    "segments": [
      {"name": "Work", "score": 7},
      {"name": "Learning", "score": 9},
      {"name": "People", "score": 7},
      {"name": "Rest", "score": 5},
      {"name": "Side quests", "score": 6}
    ],
    "writeOffs": [
      {"title": "The March model", "body": "A deadline missed through optimistic scheduling. The grade hit is fully recognised; the lesson is capitalised."},
      {"title": "Cutting mat (old)", "body": "Depreciated to zero. A replacement has been approved."}
    ],
    "rnd": [
      {"title": "Start a week earlier", "body": "Model builds take longer than the model builder believes. Always."},
      {"title": "Less is more, allegedly", "body": "Tutor guidance on overdesigning is under active review by the design department (Kofi)."}
    ],
    "riskFactors": [
      "High concentration of income in a single bike shop.",
      "Ongoing exposure to the price of foam board.",
      "Flatmate Ravi may graduate, taking the cooking IP with him."
    ],
    "outlook2027": "Management is targeting a summer internship and a measurable improvement in hand drawing. Model builds will begin a week earlier than instinct suggests. The food division expects modest, recipe-free growth.",
    "auditorsOpinion": "The accounts present fairly a busy, glue-scented year. We note one missed deadline and fourteen models; on balance, the structure holds.\n\nHindsight & Partners, Chartered Accountants"
  }$json$::jsonb,
  $json$[
    {"q": "For the record: your name, and what you spent 2026 doing?", "a": "Kofi Hargreave. Second-year architecture student; 2026 was studio, a part-time job at a bike shop, and trying to cook."},
    {"q": "What went right this year?", "a": "My studio project got picked for the end-of-year show, and I can now cook more than pasta."},
    {"q": "Any setbacks?", "a": "Missed a deadline in March because I underestimated a model build. Took a grade hit."},
    {"q": "Who made a difference?", "a": "My flatmate Ravi, who taught me to cook, and my tutor, who told me to stop overdesigning."},
    {"q": "Got a number for the books?", "a": "I built 14 physical models. Cooked 6 different dishes without a recipe."},
    {"q": "What would you tell January-you?", "a": "Start the model a week before you think you need to. And buy a better cutting mat."},
    {"q": "And 2027?", "a": "A summer internship, and finally learning to draw by hand properly."}
  ]$json$::jsonb
);

-- Shareholder votes with remarks.
INSERT INTO votes (report_id, voter_id, vote, remark, created_at)
SELECT r.id, v.voter_id, v.vote, v.remark, now() - v.ago
FROM reports r
JOIN (VALUES
  ('loaf2026', 'seed-loaf-01', 'approve', 'Best croissant in the county. I have tested this claim extensively.', interval '70 hours'),
  ('loaf2026', 'seed-loaf-02', 'approve', 'Approve, on the condition that Sundays off is binding.', interval '60 hours'),
  ('loaf2026', 'seed-loaf-03', 'against', 'Against only because I wanted a wedding cake.', interval '50 hours'),
  ('loaf2026', 'seed-loaf-04', 'approve', 'The fridge write-off was handled with real grace.', interval '30 hours'),
  ('loaf2026', 'seed-loaf-05', 'approve', NULL, interval '20 hours'),
  ('juno2026', 'seed-juno-01', 'approve', 'Bea here. The app is still on the ward tablet. Approved.', interval '46 hours'),
  ('juno2026', 'seed-juno-02', 'approve', 'Proud to be one third of the study group.', interval '40 hours'),
  ('juno2026', 'seed-juno-03', 'abstain', 'Abstaining until the sleep target is met.', interval '33 hours'),
  ('juno2026', 'seed-juno-04', 'approve', 'Four nos and a yes is a great ratio. Ask any founder.', interval '12 hours'),
  ('kofi2026', 'seed-kofi-01', 'approve', 'Ravi. Cooking IP is not leaving with me, it is open source.', interval '22 hours'),
  ('kofi2026', 'seed-kofi-02', 'against', 'Still overdesigning. Lovingly against.', interval '18 hours'),
  ('kofi2026', 'seed-kofi-03', 'approve', 'Saw the show model. Approved without reservation.', interval '9 hours'),
  ('kofi2026', 'seed-kofi-04', 'abstain', NULL, interval '5 hours')
) AS v(slug, voter_id, vote, remark, ago) ON v.slug = r.slug;

-- Some quieter shareholders (votes without remarks).
INSERT INTO votes (report_id, voter_id, vote, created_at)
SELECT r.id, 'seed-' || r.ticker || '-extra-' || g, 'approve', now() - (g || ' hours')::interval
FROM reports r, generate_series(1, 7) AS g
WHERE r.slug = 'loaf2026';

INSERT INTO votes (report_id, voter_id, vote, created_at)
SELECT r.id, 'seed-' || r.ticker || '-extra-' || g, 'approve', now() - (g || ' hours')::interval
FROM reports r, generate_series(1, 9) AS g
WHERE r.slug = 'juno2026';

INSERT INTO votes (report_id, voter_id, vote, created_at)
SELECT r.id, 'seed-' || r.ticker || '-extra-' || g, CASE WHEN g = 1 THEN 'against' ELSE 'approve' END, now() - (g || ' hours')::interval
FROM reports r, generate_series(1, 5) AS g
WHERE r.slug = 'kofi2026';
