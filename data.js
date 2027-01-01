/* ================================================================
   ILLAWARRA HAWKS EMBEDS: SEASON DATA AND LINKS (NBL27)

   This is the only file you normally edit. Every embed on
   hawks.com.au reads it, so one change here updates every page.

   HOW TO EDIT ON GITHUB.COM
   1. Click the pencil icon at the top right of this file.
   2. Change the text INSIDE the quote marks only. Keep the quote
      marks, commas and brackets exactly as they are.
   3. Click "Commit changes".
   4. Wait about 10 minutes. The embeds read this file from GitHub
      Pages, which updates by itself, so no purge is needed.

   FORMATS
   - Dates:  "2026-10-02"  (year-month-day)
   - Times:  "19:30"       (24-hour Sydney time; AEST/AEDT is automatic)
   - Links:  must start with https://
   - Leave a value as "" (empty quotes) to use the default or hide it.

   IF SOMETHING IS WRONG
   A game with a bad date or time is skipped (the others still show)
   and a warning appears in the browser console. If this whole file
   breaks, every embed falls back to its plain link. To undo a change,
   see "Rolling back" in README.md.
   ================================================================ */

window.HAWKS_DATA = {

  venue: "WIN Entertainment Centre",

  /* Used for any game whose own "tickets" link is left as "" */
  defaultTickets: "https://www.ticketmaster.com.au/illawarra-hawks-tickets/artist/1055493",

  /* The line above the "See ticket options" button in the next home game panel.
     It quotes a price, so update it if the $19.79 offer changes or ends. */
  ticketsLine: "From $19.79 seats to courtside. Pick your game, or pick what suits your night.",

  links: {
    /* "Buy ticket" link under "Pre-game function" in the next game's key times.
       Our Eventbrite page lists every function for the season. Leave "" to hide the link. */
    functionTickets: "https://www.eventbrite.com.au/o/illawarra-hawks-56775142353",

    /* Ticket options under the next game */
    flexi:  "https://am.ticketmaster.com/thehawks/FLeximemberships",
    /* Our tickets page. The next home game panel shows one "See ticket options" button to it.
       "" brings back the separate Single game and Flexi panels. */
    ticketsPage: "https://www.hawks.com.au/pages/tickets",
    /* Season membership: "" hides the Season membership panel and the "Not sure which option
       suits you?" line under the next game. Paste the link back when NBL28 memberships open
       (it was https://am.ticketmaster.com/thehawks/). */
    member: "",
    picker: "https://picker.illawarra-hawks.com.au/",

    /* GameLab: the red panel next to the MVP vote says "Your move, Hawkheads", shows the
       GameLab picture and a "Visit GameLab" button to this link. Leave gamesHub "" to show
       Hawks trivia instead; leave gameLabImage "" for no picture. */
    gamesHub: "https://www.hawks.com.au/pages/gamelab",
    gameLabImage: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae843ed133a65a65d12f25f_GameLab-Square.jpg",

    /* Hawks trivia (only used when gamesHub is ""): leave "" to show "Coming soon" */
    trivia: "",

    /* Game MVP vote */
    mvpVote:  "https://mvp.illawarra-hawks.com.au/",
    mvpImage: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ab73bbbf4abbf2c6fdda107_MVP%20Vote_1080x1080_.jpg",

    /* Plan your night */
    map:         "https://maps.app.goo.gl/s4uVZdA6nZJxCpTA8",
    transport:   "https://www.wsec.com.au/transport",
    instagram:   "https://www.instagram.com/lowercrownquarter/",
    hospitality: "https://corporate.illawarra-hawks.com.au/",
    /* The game day page on the hospitality site (it has a Hollywood button) */
    hospitalityContact: "https://corporate.illawarra-hawks.com.au/gameday",
    /* The Court Walk landing page (Holiday Run Court Walk buttons; a button still only shows for games with a courtWalk link below) */
    courtWalkPage: "https://www.hawks.com.au/pages/court-walk",
    /* The Hollywood seats landing page (Holiday Run button) */
    hollywoodSeats: "https://www.hawks.com.au/pages/hollywood-seats",
    phone:       "tel:1300142957",

    /* TICKETS PAGE (data-hawks="tickets"): the pages each card goes to. Leave one "" to hide its card. */
    tickets1979Page:       "https://www.hawks.com.au/pages/1979",
    generalAdmissionPage:  "https://www.hawks.com.au/pages/general-admission-tickets",
    preGameFunctionPage:   "https://www.hawks.com.au/pages/pre-game-function",
    flexiPage:             "https://www.hawks.com.au/pages/flexi",
    /* Group enquiry form (Typeform). Leave "" to show only the phone number. */
    groupForm:             "https://illawarrahawks.typeform.com/to/ldprCJhI?typeform-source=www.hawks.com.au",

    /* Where the game preview button goes when a game has no preview yet */
    newsListing: "https://www.hawks.com.au/news",

    /* The Game Day Guide page */
    gameDayGuide: "https://www.hawks.com.au/pages/gameday",

    /* The FAQ page. The FAQ search box sends fans here with their search (?q=...),
       and the "?" links in the game day embeds open answers on it. */
    faqPage: "https://www.hawks.com.au/pages/faqs",

    /* Hawks mailing list (Newsletter and Girls in the Game embeds) */
    newsletter: "https://mailchi.mp/hawks/illawarra-hawks-newsletter"
  },

  /* Small links in the game day embeds that open one answer on the FAQ page.
     Use the question ID from the FAQ spreadsheet, for example "TK-10".
     Leave "" to hide that link. */
  faqLinks: {
    courtWalk:   "TK-10",   /* "What's a Court Walk?" with the Court Walk tickets button */
    preGame:     "TK-11",   /* "What's included?" under Buy ticket for the pre-game function */
    finish:      "GD-11",   /* "When does it finish?" under Tip-off in the key times */
    memberships: "MB-01",   /* "or compare memberships" after the membership picker link */
    accessible:  "AC-03"    /* "Accessible parking and drop-off" in Plan your night, Getting here */
  },

  /* GIRLS IN THE GAME
     One line per camp. The embed shows the next camp until 6 hours after it
     starts, then the next one. With no camp to show, it says to check back
     later in the term. You can add future camps ahead of time.
     time:    start time, 24-hour Sydney time
     venue:   shown after "at", e.g. "... 1:30pm at Illawarra Sports Stadium in Berkeley."
     rego:    registration link (Eventbrite)
     details: the sentence after the date line (length, ages); "" to leave it out */
  girlsInTheGame: {
    camps: [
      {date:"2026-10-06", time:"13:30", venue:"Illawarra Sports Stadium in Berkeley",
       rego:"https://www.eventbrite.com.au/e/illawarra-hawks-girls-in-the-game-tickets-1995414633885",
       details:"Two hours of basketball and teamwork with our crew, for girls aged 5 to 12."},
      {date:"2027-01-08", time:"09:30", venue:"Shellharbour City Stadium",
       rego:"https://www.eventbrite.com.au/e/illawarra-hawks-girls-in-the-game-tickets-2005491289433",
       details:"9:30am to 11:30am, for girls aged 5 to 12. Cost: $65.50."},
      {date:"2027-01-28", time:"09:30", venue:"The Snakepit Stadium",
       rego:"https://www.eventbrite.com.au/e/illawarra-hawks-girls-in-the-game-tickets-2005491327547",
       details:"9:30am to 12:30pm, for girls aged 5 to 12. Cost: $75."},
    ]
  },

  /* GAME COUNTDOWN (data-hawks="game-countdown": the countdown and game list with no ticket links,
     for the premium seating page). At a game's cutoff the whole block is hidden until the game
     ends (2 hours after tip-off), then it shows the next game.
     weekdayHours: for a Monday to Friday game, hours before tip-off
     weekendTime:  for a Saturday or Sunday game, this time (24-hour, Sydney) on the Friday before
     count:        how many games to list after the next game; the rest sit behind a
                   "Show all remaining games" button (a page can override it with
                   data-count="8" on its placeholder) */
  gameCountdown: {weekdayHours: 6, weekendTime: "12:00", count: 5},

  /* HOLIDAY RUN (data-hawks="holiday-run": the 14-day calendar, game list and offers, 600px wide)
     start, days:  first day of the calendar (a Sunday) and how many days it shows
     kicker, title: the small line and the big headline
     bundle:       url = the bundle ticket page. hideAt = Sydney time after which every bundle
                   button, the calendar BUNDLE tab and each game's bundleNote disappear (the
                   Hollywood seats button then fills the row). "" for url removes the bundle.
     away:         the away game shown on the calendar only (red tile). cta/url = the small
                   white offer chip in the tile (hides at tip-off). Delete the block for none.
     games:        the HOME games to list, by date. Opponent, tip-off, Ticketmaster link and
                   Court Walk and Game preview links all come from the games list below (fill in a game's
                   preview:"" and its Game preview button appears), so you only add:
                   short: opponent shown in the calendar tile; note / note2: lines under the
                   time (note2 is the lighter one); bundle:true if the game is in the bundle;
                   bundleNote: line shown only while the bundle is on sale; nye:true for yellow;
                   soldOutFrom: "YYYY-MM-DDTHH:MM" (Sydney time): from then the Tickets button is replaced by a red
                   "Sold out" label (leave it out for no sold-out label);
                   recap: the game recap article and result:"win": once the game has finished, a big
                   green tick overlays the game (calendar tile and list) and links to the recap, and the
                   list row shows a Game recap button. Without result:"win" (use result:"loss" for a loss)
                   there is no tick, only the recap button. The away game takes the same two fields.
     next:         the line above the small "next game" strip (kept date-neutral, it shows for weeks) at the bottom; that game is the
                   first home game after the calendar ends, found automatically. */
  holidayRun: {
    start: "2026-12-20", days: 14,
    kicker: "Illawarra Hawks · The Holiday Run", title: "5 games. 14 days.",
    bundle: {url: "https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-hawks-wollongong-20-12-2026/event/13006579E6B2DB34", hideAt: "2026-12-20T15:00"},
    away: {date: "2026-12-25", tip: "19:30", short: "@ Kings", opp: "Sydney Kings", result: "win", recap: "https://www.hawks.com.au/news/game-recap-hawks-sydney-kings-rd14-nbl27", cta: "10% off", url: "https://premier.ticketek.com.au/shows/show.aspx?sh=KINGSI27&ep=KINGS10ONE"},
    games: [
      {date: "2026-12-20", short: "United", bundle: true, result: "win", recap: "https://www.hawks.com.au/news/game-recap-hawks-vs-melbourne-united-rd13-nbl27", note: "Bonus: free Women's A-League ticket next door", note2: "Check Friday's email from the Hawks for your link to redeem it."},
      {date: "2026-12-27", short: "Breakers", bundle: true, result: "win", recap: "https://www.hawks.com.au/news/game-recap-hawks-vs-new-zealand-breakers-rd14-nbl27", bundleNote: "Bundle game · Pairs with 20 Dec"},
      {date: "2026-12-31", short: "Phoenix", nye: true, soldOutFrom: "2026-12-31T12:00", result: "loss", recap: "https://www.hawks.com.au/news/game-recap-hawks-vs-s-e-melbourne-phoenix-rd15-nbl27", note: "NYE · Early start, big night after"},
      {date: "2027-01-02", short: "Taipans", note: "The first game of 2027"}
    ],
    next: "Coming up"
  },

  /* OFFER LANDING PAGES (data-hawks="offer" data-offer="flexi" and so on)
     One entry per page. The embed shows the image, headline, copy and button,
     and some pages add a list underneath.
     overline:  small line above the headline
     heading:   the headline
     note:      optional second line of copy under the main copy ("" for none)
     body:      the main copy
     button:    button text; link: where it goes. link is either a full https://
                address or the name of a link above (for example "flexi") or
                "defaultTickets". "" hides the button.
     image:     the 4x5 picture (a full https:// address, uploaded to Webflow Assets)
     alt:       a short description of the picture for screen readers
     video:     the 11 character YouTube video ID (from youtube.com/shorts/<ID>);
                "" for no video. Plays only when the picture's play button is clicked.
     videoUrl:  an https:// link to an MP4 video, 4x5 shape (for example 720 x 900), no sound,
                a few MB. It replaces the picture with a muted looping video (pause/play
                button bottom right); the picture is the fallback, and clicking it opens it
                full screen on black. When set, it is used instead of video. "" for none.
     listHeading: only for "court-walk" and "vip-function", the line above the list. */
  offers: {
    "flexi": {
      overline:"3 and 5 game packages", heading:"More Hawks, your way 🏀", note:"",
      body:"Choose a 3-game or 5-game Flexi Membership and lock in your next game day at the WIN Entertainment Centre.",
      button:"Explore Flexi Memberships 🎟️", link:"flexi",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad579860211ce1645a91468_Flexi%20Memberships_4x5.jpg",
      alt:"The opening tip-off at a Hawks home game under the big scoreboard", video:""
    },
    "family": {
      overline:"Family of 4 for $99", heading:"Make game day a family day ❤️", note:"Available for every home game. Tickets are through Ticketmaster.",
      body:"Bring the whole family to the Hawks for just $99 with our Family of 4 package.",
      button:"Get your family tickets now 🎟️", link:"defaultTickets",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad5798cc34497c2eb3b4e05_GP%20Sales%201_4x5.jpg",
      alt:"A Hawks player dunks while teammates celebrate", video:""
    },
    "tickets-from-30": {
      overline:"Tickets from $30", heading:"Grab a mate and get to a Hawks game 🔴⚫", note:"",
      body:"There's nothing like experiencing the action live. Get your tickets from just $30 and be part of it.",
      button:"Get tickets now 🎟️", link:"defaultTickets",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad5798c2e57b218a807bad6_GP%20Sales%202_4x5.jpg",
      alt:"Two Hawks players high five as they run out", video:""
    },
    "tickets-1979": {
      overline:"$19.79 tickets", heading:"One price. Every fan. $19.79. 🔴⚫", note:"Limited release each home game. Once a game's allocation sells out, it's gone.",
      body:"Adult, child or concession, every ticket is $19.79. Sit in Ruby and Ruby Plus seats at WIN Entertainment Centre, and help launch the Illawarra Hawks Foundation.",
      button:"$19.79 seat info 🎟️", link:"https://www.hawks.com.au/pages/1979",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6b0e8cf6997f1b9a905614cd_%241979_4x5.jpg",
      alt:"Every game, $19.79. Great seats, community price. Hawks fans flex and cheer in the crowd, with a young fan in ear defenders held up at the front", video:""
    },
    "courtside": {
      overline:"Premium courtside seats", heading:"Get closer to the action.", note:"Click on the 'Hollywood' button.",
      body:"Experience Hawks basketball from premium courtside seats, where you're right on the edge of every play.",
      button:"Secure your courtside seats now 🏀", link:"hospitalityContact",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad57992c677397c9b2f569a_Premium%20Seating_4x5.jpg",
      alt:"A fan cheers from a courtside seat at the edge of the court", video:""
    },
    "vip-function": {
      overline:"VIP pre-game function", heading:"Your game night starts before tip-off.", note:"",
      body:"Enjoy food, drinks and guest speakers at our VIP Pre-Game Function before taking in the action live.",
      button:"Secure your place in the VIP experience 🥂", link:"functionTickets",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad57980b3e3cd3cf9f3590d_Pre-Game%20Function_4x5.jpg",
      alt:"Guests at a table in the VIP pre-game function", video:"", videoUrl:"https://video.illawarra-hawks.com.au/Pre-GameFunction_4x5.mp4",
      listHeading:"Pre-game function times"
    },
    "court-walk": {
      overline:"Warm-up Court Walk", heading:"Ever wondered what it's like to step onto the court before a game?", note:"",
      body:"Get a closer look at the action with our Warm-Up Court Walk experience and see game day from a different perspective.",
      button:"", link:"",
      image:"https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ad579802e57b218a807b921_Court%20Walk_4x5.jpg",
      alt:"Fans on the court during warm-ups holding a We Rise Together sign", video:"", videoUrl:"https://video.illawarra-hawks.com.au/CourtWalk_4x5.mp4",
      listHeading:"Book your Court Walk now 🏀"
    }
  },

  /* HAWKS IN BUSINESS
     One line per event. The embed groups them by month, in date order. Past
     events stay in the list but turn grey: from the end time if there is one,
     otherwise from midnight after the event's date.
     tickets:   the "Book now" button under the list ("" hides it)
     date:      "2026-10-14"; if the day isn't set yet, leave date out and use
                month:"2027-01" instead (shows as "TBC" in that month)
     title:     the event name
     details:   extra lines under the venue and time line, e.g. ["Panel: ..."]; [] for none
     venue, start, end, price:
                shown on one line, e.g. "Sage Hotel · 7:30am · Tickets $65pp".
                start and end are 24-hour Sydney time ("12:30"); end can be "".
                Use "TBC" for any of venue, start or price that isn't known yet;
                "" leaves it out completely.
     presenter: shown as "Presented by ..."; "" for none
     game:      for the Hawks Court Walk only: the home game number (games list
                below). The teal "Court Walk tickets" button uses that game's
                courtWalk link. Leave it out for every other event. */
  hawksInBusiness: {
    tickets: "https://corporate.illawarra-hawks.com.au/",
    events: [
      {date:"2026-10-14", title:"Hawks in Business Lessons in Leadership Luncheon",
       details:["Panel: Terry Egger, Justin Tatum, Chuck Harmison, Paul Jurgens"],
       venue:"City Beach Function Centre", start:"12:30", end:"", price:"$170pp", presenter:"Greater Bank"},
      {date:"2026-11-05", title:"Hawks in Business Wine + Watch Party", details:[],
       venue:"Concepts by Gavin Hepper", start:"18:00", end:"", price:"$70pp", presenter:"Concepts by Gavin Hepper"},
      {date:"2026-11-26", title:"Hawks in Business Breakfast", details:[],
       venue:"Sage Hotel", start:"07:30", end:"", price:"$65pp", presenter:"Greater Bank"},
      {date:"2026-12-04", title:"Hawks in Business Long Table Christmas Lunch", details:["Four courses with paired wines"],
       venue:"Wollongong Golf Club, New Wine Dining Room", start:"13:00", end:"16:30", price:"$200pp", presenter:""},
      {date:"2027-01-29", title:"Hawks in Business & Hawks Alumni Golf Day", details:[],
       venue:"Wollongong Golf Club", start:"07:30", end:"", price:"", presenter:""},
      {date:"2027-02-07", title:"Hawks in Business Summer Sundowner", details:[],
       venue:"TBC", start:"TBC", end:"", price:"TBC", presenter:""},
      {month:"2027-02", title:"Illawarra Hawks MVP Presentation Dinner", details:[],
       venue:"Sage Hotel", start:"TBC", end:"", price:"TBC", presenter:"Sage Hotel"},
    ]
  },

  /* GREATER BANK GAME MVP VOTE
     Every game, home and away. Voting opens at tip-off and closes at
     closeTime (Sydney time) closeDaysAfter days after the game date, so a
     Saturday game closes at 3pm on Monday. While voting is open the embed
     shows "Voting open now" and a "Vote now" button; otherwise it shows
     "View past winners" (same link: links.mvpVote).
     tip: tip-off in 24-hour SYDNEY time, even for games in Perth or New Zealand.
     image: the square vote graphic shown beside the button. */
  mvpVote: {
    image: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a610/6ab2493948d4bd882a387a13_MVP%20Vote_1080x1080.png",
    closeDaysAfter: 2,
    closeTime: "15:00",
    games: [
      {round:1, date:"2026-09-20", tip:"15:00", opp:"New Zealand Breakers",         venue:"Spark Arena"},
      {round:2, date:"2026-09-25", tip:"19:30", opp:"Brisbane Bullets",             venue:"Brisbane Entertainment Centre"},
      {round:2, date:"2026-09-27", tip:"18:00", opp:"Sydney Kings",                 venue:"Afterpay Arena"},
      {round:3, date:"2026-10-02", tip:"19:30", opp:"Adelaide 36ers",               venue:"WIN Entertainment Centre"},
      {round:3, date:"2026-10-04", tip:"15:00", opp:"South East Melbourne Phoenix", venue:"John Cain Arena"},
      {round:4, date:"2026-10-09", tip:"19:30", opp:"Tasmania JackJumpers",         venue:"WIN Entertainment Centre"},
      {round:4, date:"2026-10-11", tip:"17:00", opp:"Cairns Taipans",               venue:"WIN Entertainment Centre"},
      {round:5, date:"2026-10-18", tip:"17:00", opp:"Melbourne United",             venue:"John Cain Arena"},
      {round:6, date:"2026-10-22", tip:"19:30", opp:"Sydney Kings",                 venue:"WIN Entertainment Centre"},
      {round:6, date:"2026-10-24", tip:"17:30", opp:"Brisbane Bullets",             venue:"WIN Entertainment Centre"},
      {round:7, date:"2026-10-31", tip:"21:30", opp:"Perth Wildcats",               venue:"RAC Arena"},
      {round:8, date:"2026-11-05", tip:"19:30", opp:"Cairns Taipans",               venue:"Cairns Convention Centre"},
      {round:8, date:"2026-11-07", tip:"17:30", opp:"Adelaide 36ers",               venue:"Adelaide Entertainment Centre"},
      {round:9, date:"2026-11-11", tip:"19:30", opp:"South East Melbourne Phoenix", venue:"State Basketball Centre"},
      {round:9, date:"2026-11-14", tip:"21:30", opp:"Perth Wildcats",               venue:"RAC Arena"},
      {round:10, date:"2026-11-19", tip:"19:30", opp:"Adelaide 36ers",               venue:"WIN Entertainment Centre"},
      {round:10, date:"2026-11-21", tip:"17:30", opp:"Tasmania JackJumpers",         venue:"MyState Bank Arena"},
      {round:11, date:"2026-12-04", tip:"19:30", opp:"Sydney Kings",                 venue:"WIN Entertainment Centre"},
      {round:12, date:"2026-12-10", tip:"19:30", opp:"Tasmania JackJumpers",         venue:"WIN Entertainment Centre"},
      {round:13, date:"2026-12-20", tip:"15:00", opp:"Melbourne United",             venue:"WIN Entertainment Centre"},
      {round:14, date:"2026-12-25", tip:"19:30", opp:"Sydney Kings",                 venue:"Afterpay Arena"},
      {round:14, date:"2026-12-27", tip:"15:00", opp:"New Zealand Breakers",         venue:"WIN Entertainment Centre"},
      {round:15, date:"2026-12-31", tip:"17:30", opp:"South East Melbourne Phoenix", venue:"WIN Entertainment Centre"},
      {round:15, date:"2027-01-02", tip:"17:30", opp:"Cairns Taipans",               venue:"WIN Entertainment Centre"},
      {round:16, date:"2027-01-06", tip:"19:30", opp:"Perth Wildcats",               venue:"WIN Entertainment Centre"},
      {round:16, date:"2027-01-08", tip:"17:30", opp:"New Zealand Breakers",         venue:"Spark Arena"},
      {round:17, date:"2027-01-17", tip:"17:00", opp:"Brisbane Bullets",             venue:"RAC Arena"},
      {round:18, date:"2027-01-20", tip:"19:30", opp:"New Zealand Breakers",         venue:"WIN Entertainment Centre"},
      {round:18, date:"2027-01-23", tip:"17:30", opp:"Adelaide 36ers",               venue:"Adelaide Entertainment Centre"},
      {round:19, date:"2027-01-27", tip:"17:30", opp:"Tasmania JackJumpers",         venue:"MyState Bank Arena"},
      {round:19, date:"2027-01-30", tip:"17:30", opp:"Perth Wildcats",               venue:"WIN Entertainment Centre"},
      {round:20, date:"2027-02-04", tip:"19:30", opp:"Brisbane Bullets",             venue:"WIN Entertainment Centre"},
      {round:21, date:"2027-02-13", tip:"17:30", opp:"Melbourne United",             venue:"John Cain Arena"},
    ]
  },

  /* Key times shown for every game, in display order.
     Delete a whole line to hide that time everywhere. */
  times: [
    ["func",  "Pre-game function"],
    ["doors", "Main doors open"],
    ["show",  "Show starts"],
    ["tip",   "Tip-off"]
  ],

  /* One line per home game, in date order.
     tickets: "" uses defaultTickets above.
     preview: paste the News game preview link once it is published.
     courtWalk: the Eventbrite link for that game's Hawks Court Walk. A teal
       "Court Walk tickets" button shows for games with a link, until 4 hours
       before the Court Walk starts (the pre-game function time). "" = no button.
     functionTickets: the Eventbrite link for that game's pre-game function. The VIP
       function page shows a Buy ticket button for it, and lists the game until the
       function starts. Leave it out or "" and that game uses links.functionTickets.
     watch: where to watch the game on TV, as it appears after "Watch live on", for
       example "ESPN" or "ESPN, 9Go! and 9Now" (Saturday games). Copy it from the NBL
       broadcast schedule and check the Nine channel for Saturday games. The next home
       game panel shows "Can't make it to WIN Entertainment Centre? Watch live on ESPN
       from 7:30pm AEDT." under the tickets from 12 hours before tip-off, then "Watch
       live on ESPN." under the date during the game.
       "" or left out = no line.
     soldOut: true once the game is sold out. The ticket panels disappear and the
       where-to-watch line shows under the date, straight away. Set it back to false if tickets are released.
     soldOutFrom: optional. "YYYY-MM-DDTHH:MM" (Sydney time): the game becomes sold out by itself at that
       time, for a sell-out announced later. Take it out if tickets are released. */
  games: [
    {n:1,  date:"2026-10-02", opp:"Adelaide 36ers",               func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-02-10-2026/event/130064FDD1FC7914", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-adelaide-36ers-rd3-nbl27", courtWalk:""},
    {n:2,  date:"2026-10-09", opp:"Tasmania JackJumpers",         func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-09-10-2026/event/130064FE8BBF264B", preview:"", courtWalk:""},
    {n:3,  date:"2026-10-11", opp:"Cairns Taipans",               func:"15:30", doors:"16:00", show:"16:30", tip:"17:00", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-11-10-2026/event/130064FE93812C34", preview:"", courtWalk:""},
    {n:4,  date:"2026-10-22", opp:"Sydney Kings",                 func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-22-10-2026/event/130064FE911C2A64", preview:"", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-thursday-22-october-tickets-2001420620954", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-sydney-kings-pre-game-function-tickets-2003327674001"},
    {n:5,  date:"2026-10-24", opp:"Brisbane Bullets",             func:"16:00", doors:"16:30", show:"17:00", tip:"17:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-24-10-2026/event/130064FE93CA2C53", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-brisbane-bullets-rd6-nbl27", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-saturday-24-october-tickets-2001420752347", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-brisbane-bullets-pre-game-function-tickets-2000231309692"},
    {n:6,  date:"2026-11-19", opp:"Adelaide 36ers",               func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-19-11-2026/event/130064FE93F02C68", preview:"", courtWalk:"", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-adelaide-36ers-pre-game-function-tickets-2000231345800", watch:"ESPN", soldOut:false},
    {n:7,  date:"2026-12-04", opp:"Sydney Kings",                 func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-04-12-2026/event/130064FE91A12AF3", preview:"", courtWalk:"", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-sydney-kings-pre-game-function-tickets-2000231509289", watch:"ESPN", soldOut:false},
    {n:8,  date:"2026-12-10", opp:"Tasmania JackJumpers",         func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-10-12-2026/event/130064FE943B2CA3", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-jackjumpers-rd12-nbl27", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-thursday-10-december-tickets-2001420777422", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-tasmania-jumpjackers-pre-game-function-tickets-2000231622628", watch:"ESPN", soldOut:false},
    {n:9,  date:"2026-12-20", opp:"Melbourne United",             func:"13:30", doors:"14:00", show:"14:30", tip:"15:00", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-20-12-2026/event/130064FE924D2B56", preview:"", courtWalk:"https://www.eventbrite.com.au/e/hawk-court-walk-sunday-20-december-tickets-2001420831584", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-melbourne-united-pre-game-function-tickets-2000231662748", watch:"ESPN", soldOut:false},
    {n:10, date:"2026-12-27", opp:"New Zealand Breakers",         func:"13:30", doors:"14:00", show:"14:30", tip:"15:00", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-27-12-2026/event/130064FE924E2B58", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-new-zealand-breakers-rd14-nbl27", courtWalk:"", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-nz-breakers-pre-game-function-tickets-2000231880399", watch:"ESPN", soldOut:false},
    {n:11, date:"2026-12-31", opp:"South East Melbourne Phoenix", func:"15:30", doors:"16:30", show:"17:00", tip:"17:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-31-12-2026/event/130064FE92A32BA4", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-s-e-melbourne-phoenix-rd15-nbl27", courtWalk:"", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-se-melbourne-phoenix-pre-game-function-tickets-2000231942585", watch:"ESPN", soldOut:false, soldOutFrom:"2026-12-31T12:00"},
    {n:12, date:"2027-01-02", opp:"Cairns Taipans",               func:"16:00", doors:"16:30", show:"17:00", tip:"17:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-02-01-2027/event/130064FE92A32BA7", preview:"https://www.hawks.com.au/news/game-preview-hawks-vs-cairns-taipans-rd15-nbl27", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-saturday-2-january-tickets-2001969164663", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-carins-taipans-pre-game-function-tickets-2000232075984", watch:"ESPN, Disney+, 9Go! and 9Now", soldOut:false},
    {n:13, date:"2027-01-06", opp:"Perth Wildcats",               func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-06-01-2027/event/130064FE930D2BC4", preview:"", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-wednesday-6-january-tickets-2001421994061", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-perth-wildcats-pre-game-function-tickets-2000232113095", watch:"ESPN", soldOut:false},
    {n:14, date:"2027-01-20", opp:"New Zealand Breakers",         func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-20-01-2027/event/130064FE94712CCE", preview:"", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-wednesday-20-january-tickets-2001422262865", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-nz-breakers-pre-game-function-tickets-2000232149203", watch:"ESPN", soldOut:false},
    {n:15, date:"2027-01-30", opp:"Perth Wildcats",               func:"16:00", doors:"16:30", show:"17:00", tip:"17:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-30-01-2027/event/130064FE933B2BF7", preview:"", courtWalk:"https://www.eventbrite.com.au/e/hawks-court-walk-saturday-30-january-tickets-2001422789440", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-perth-wildcats-pre-game-function-tickets-2000232236464", watch:"ESPN, 9Go! and 9Now", soldOut:false},
    {n:16, date:"2027-02-04", opp:"Brisbane Bullets",             func:"18:00", doors:"18:30", show:"19:00", tip:"19:30", tickets:"https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-04-02-2027/event/130064FE94922D10", preview:"", courtWalk:"", functionTickets:"https://www.eventbrite.com.au/e/illawarra-hawks-v-brisbane-bullets-pre-game-function-tickets-2000232267557", watch:"ESPN", soldOut:false},
  ],

  /* ---------------------------------------------------------------
     GAMELAB PAGE (data-hawks="games", hawks.com.au/pages/engagement)
     One entry in cards per game. To change a card, edit its line here.
       id        short name with no spaces (used in links and analytics). Do not change once live.
       kind      "grid", "quiz", "mvp" or "bracket" for the cards that feed the "On now" tiles.
                 Leave it out for any other card. The mvp card also needs the
                 mvpVote schedule above; the quiz card needs quizApi below.
       layout    "full" = wide row with the picture beside the words
                 "column" = one of the three small cards under "More Hawks games"
                 Moving a card between the two is just changing this word.
       order     lowest number shows first, down the whole page. Neighbouring cards with the same
                 layout sit together, so to put a wide card at the bottom give it the highest number
       status    "live" shows it. "soon" shows it with "Coming soon" and no link.
                 "hidden" leaves it off the page.
       theme     "dark" gives a full row a black panel (optional)
       kicker    small line above the title: the red line on a wide row, or Daily / Weekly / Ongoing on a small card
       badge     small black label with a red dot (optional)
       sponsor   "Presented by ..." line (optional)
       prize     the big headline line under the sponsor, wide cards only (optional). Keep it short.
       body      main text
       meta      small grey line (optional)
       ctaLabel  the red button
       url       the game's own address. The UTM tags are added for you.
       image     the picture, a full https:// address (Webflow assets). "" shows a plain block.
       alt       what the picture shows, for screen readers
       imagePos  which part of the picture stays in view, like "center 20%" (optional)
     Words in {curly brackets} are filled in by the page:
       mvp:  {round} and {game} (for example "Round 3" and "Hawks v Adelaide 36ers").
             While a vote is open the badge/meta/ctaLabel are used; between votes the
             badgeClosed/metaClosed/ctaLabelClosed ones are used.
       bracket: {title} and {closes} (for example "Friday 6th November, 12:00pm") come from the bracket app, in metaLive.
                When no bracket is open, or the bracket app can't be reached, the plain meta line is used.
       quiz: {title} is this week's quiz name from the quiz app. If the quiz app can't be
             reached, bodyFallback is used and the quiz tile is left out.
     --------------------------------------------------------------- */
  gamesPortal: {
    heading: "Play now!",
    intro: "Play, vote and have your say. Some games reset every day, some every game, and some are always open.",
    moreHeading: "More Hawks games",
    moreSub: "Daily, weekly and all season long.",
    /* The quiz app's current quiz (title, description, closes_at). Empty = the quiz card shows its fallback text and no quiz tile. */
    quizApi: "https://quiz.illawarra-hawks.com.au/api/public/current-quiz",
    /* The bracket app's featured bracket (title, opens_at, closes_at). Empty = the Pecking Order card keeps its own meta line and there is no Pecking Order tile. */
    bracketApi: "https://bracket.illawarra-hawks.com.au/api/public/current-bracket",
    utm: { source: "hawks.com.au", medium: "referral", campaign: "engagement-page" },
    cards: [
      {id:"membership-finder", layout:"full", order:6, status:"live", theme:"dark",
        kicker:"Memberships for the NBL27 season", title:"Membership Finder",
        body:"Answer a few quick questions and we'll match you with the Hawks membership that suits how you follow the club.",
        ctaLabel:"Find my membership", url:"https://picker.illawarra-hawks.com.au/",
        image:"https://video.illawarra-hawks.com.au/image/membership.jpg", alt:"Membership Finder question screen", imagePos:"center 45%"},
      {id:"greater-bank-mvp", kind:"mvp", layout:"full", order:1, status:"live",
        badge:"Voting open", badgeClosed:"Voting opens at tip-off", title:"Greater Bank MVP", sponsor:"Presented by Greater Bank",
        prize:"Win $5000",
        body:"Pick your standout Hawk after every game. Every voter goes into the draw at the end of the season, and one winner takes $5000. One voter also wins a Hawks cap after each game.",
        meta:"Now voting: {round}, {game}.", metaClosed:"Next vote: {game}.",
        ctaLabel:"Vote now", ctaLabelClosed:"See past winners", url:"https://mvp.illawarra-hawks.com.au/",
        image:"https://video.illawarra-hawks.com.au/image/mvp.jpg", alt:"Greater Bank MVP voting screen", imagePos:"center 20%"},
      {id:"cmg-midcourt-mayhem", layout:"full", order:2, status:"live",
        badge:"Entries open", title:"CMG Midcourt Mayhem", sponsor:"Presented by CMG",
        prize:"Win up to $500, and a chance at a car",
        body:"Four shots, 30 seconds, one run. Choose your shooter type and register for your shot at a home game. One contestant shoots on court at each home game: make all four shots, the last from halfway, to win $500. Whoever completes the three shots fastest shoots for a car at our season finale, thanks to City Motors Group.",
        meta:"One fan is drawn about 48 hours before each home game.",
        ctaLabel:"Enter the draw", url:"https://cmg-midcourt-mayhem.lovable.app/",
        image:"https://video.illawarra-hawks.com.au/image/mayhem.jpg", alt:"CMG Midcourt Mayhem entry screen", imagePos:"center 35%"},
      {id:"hawks-grid", kind:"grid", layout:"column", order:3, status:"live",
        kicker:"Daily", title:"Hawks Grid",
        body:"Fill the grid with Hawks players who fit both categories. Nine guesses, each player once.",
        meta:"A new grid every night at midnight.",
        ctaLabel:"Play", url:"https://grid.illawarra-hawks.com.au/",
        image:"https://video.illawarra-hawks.com.au/image/grid.png", alt:"Hawks Grid game screen", imagePos:"center top"},
      {id:"hawks-trivia", kind:"quiz", layout:"column", order:4, status:"live",
        kicker:"Weekly", title:"Hawks Trivia",
        body:"This week: {title}", bodyFallback:"This week's Hawks quiz",
        meta:"Sign in with a magic link to go in the prize draw.",
        ctaLabel:"Start quiz", url:"https://quiz.illawarra-hawks.com.au/",
        image:"https://video.illawarra-hawks.com.au/image/trivia.jpg", alt:"Hawks Trivia quiz screen", imagePos:"center 62%"},
      {id:"hawks-pecking-order", kind:"bracket", layout:"column", order:5, status:"live",
        kicker:"Ongoing", title:"Pecking Order",
        body:"Settle Hawks debates bracket by bracket. Pick your favourites and crown the winners.",
        meta:"Featured: best uniform, 1979 to 2008.", metaLive:"Now voting: {title}. Closes {closes}.",
        ctaLabel:"Vote", url:"https://bracket.illawarra-hawks.com.au/",
        image:"https://video.illawarra-hawks.com.au/image/pecking.jpg", alt:"Hawks Pecking Order bracket home screen", imagePos:"center 25%"}
    ]
  }

  ,

  /* ---------------------------------------------------------------
     HOOPSFEST PERTH (module: hoopsfest)
     The Hawks page for HoopsFest, Perth, 13 to 17 January 2027. It wears HoopsFest's own
     branding (the editor approved this, 28 October 2026). Pictures and logos are loaded
     straight from the HoopsFest site; "players" are the two Hawks players in the banner.
       players   two pictures, left then right, transparent PNG cut-outs of a player
                 (https:// link) with alt text. Leave src empty and the banner shows no players.
                 scale (optional) makes a player bigger or smaller: 1 is normal, 1.5 is half as big again.
       game      our game. date and tip are SYDNEY time like the rest of this file; the page
                 works out the Perth time. tickets and box are the Ticketek links.
     Every link opens in a new tab. A broken link or picture is skipped with a console warning.
     --------------------------------------------------------------- */
  hoopsfest: {
    site: "https://www.hoopsfest.com.au/",
    heading: "HoopsFest",
    dates: "13 to 17 January 2027",
    tagline: "Five days. One city. All hoops.",
    background: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a1e69696e7662acea5f00d2_BG%20Hoopfest-p-1080.png",
    players: [
      {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae1b22447d160151ee5fa2f_FROLS-BLUR.webp", alt: "Sam Froling, number 13, catching the ball", scale: 1.5},
      {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae1b2244e0095e2c94336f6_MAKER-Blur.webp", alt: "Makur Maker, number 44, going up for a jump shot", scale: 1.5}
    ],
    partners: [
      {name: "WNBL", url: "https://www.wnbl.com.au/", logo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6865a6be917786294d61fb2a_WNBL-Social-Media-Avatars-1665761219_V1_News-Article-p-1080.png"},
      {name: "Hungry Jack's NBL", url: "https://www.nbl.com.au/", logo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6865a6be917786294d61fae0_NBL-HJ_Logo_NEW_Horizontal.svg"},
      {name: "Sneakerland", url: "https://sneakerland.com.au/", logo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a0c06f14906d559d4cd6c37_Sneakerland_Text%20Logo%20Stacked-p-1080.png"},
      {name: "City of Perth", url: "https://www.hoopsfest.com.au/", logo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6ad9ac756b6ea6f8bd9b143e_City%20Of%20Perth_City%20Of%20Light_Stacked_REV-p-1080.png"}
    ],
    aboutHeading: "What is HoopsFest?",
    aboutBody: "HoopsFest is Australasia's biggest basketball, culture and lifestyle festival. An extended five-day celebration of basketball, showcasing elite NBL + WNBL games, fan activations and Sneakerland exhibition. Returning to Perth for the next two seasons. It's all about Hoops!",
    about: [
      {title: "Hungry Jack's NBL", body: "10 teams and 5 games in an electrifying round of the Hungry Jack's NBL27 season.",
        url: "https://www.hoopsfest.com.au/#game-schedule", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6a0baa4fb523dc4fa124dec5_NBLimage1212121444%201-p-800.png", alt: "NBL players contesting a rebound"},
      {title: "WNBL regular season", body: "9 teams and 5 games set to light up HoopsFest 2027.",
        url: "https://www.hoopsfest.com.au/#game-schedule", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6a0ba9904f1fd029ceacd748_WNBLimage02385302-p-800.jpg", alt: "WNBL players in a game at RAC Arena"},
      {title: "Bounce Nation Fan Zone", body: "A five day fan festival celebrating all things basketball culture.",
        url: "https://www.hoopsfest.com.au/#whats-on", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6a0ba96a79c60d54ea18be67_FanZoneimage028503-p-800.jpg", alt: "Fans at the Bounce Nation Fan Zone"},
      {title: "Sneakerland", body: "Australia's largest festival of sneaker culture, included in each gameday ticket at RAC Arena.",
        url: "https://sneakerland.com.au/", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6865a6be917786294d61fb58_091A8607-p-800.jpg", alt: "The Sneakerland exhibition"}
    ],
    scheduleHeading: "Our game",
    schedule: "https://www.hoopsfest.com.au/#game-schedule",
    scheduleLabel: "View the full HoopsFest schedule",
    game: {
      date: "2027-01-17", tip: "17:00", opp: "Brisbane Bullets", venue: "RAC Arena, Perth",
      tickets: "https://premier.ticketek.com.au/shows/Show.aspx?sh=HPFTGM0527",
      box: "https://premier.ticketek.com.au/shows/show.aspx?sh=HPFTGM0527&v=WPA&p=EWPA2027617EB",
      hawksLogo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6865a6be917786294d61fb44_65e164d8efafaca9d9dffb2a_64a8b4dd5b0fb260f9d0b1a0_Illawarra%252520Hawks.png",
      oppLogo: "https://cdn.prod.website-files.com/6865a6be917786294d61fa44/6865a6be917786294d61fb5d_Logo_Blue_Yellow%202.png"
    },
    ticketsHeading: "Ticketing options",
    tickets: [
      {title: "Single day", body: "For just one day of HoopsFest action!", label: "Buy early-bird tickets",
        url: "https://premier.ticketek.com.au/shows/show.aspx?sh=HOOPFEST27", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a0aa2cbd8b8ddd9c9464e8e_GettyImages-2256578442-p-800.jpg", alt: "Young fans at HoopsFest"},
      {title: "Multi-day pass", body: "For multiple days of HoopsFest filled fun!", label: "Buy multi-day pass",
        url: "https://premier.ticketek.com.au/shows/show.aspx?sh=HOOPFEST27", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a0aa450a09572bbe098d494_GettyImages-2256713575-p-800.jpg", alt: "Fans at HoopsFest"},
      {title: "Group tickets", body: "Book a group for the ultimate fan experience at HoopsFest.", label: "Learn more",
        url: "https://www.hoopsfest.com.au/group-tickets", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a0aa44f21f08afd83900466_GettyImages-2256712204-p-800.jpg", alt: "A group of fans in front of a giant NBL basketball"}
    ],
    perth: {
      heading: "Step outside of the everyday and into a dream", label: "Visit Perth", button: "Plan your Perth trip",
      url: "https://www.hoopsfest.com.au/#visit-perth",
      image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6865a6be917786294d61fb05_Perth-CBD-p-1080.jpg"
    },
    travelHeading: "HoopsFest travel packages",
    travelLabel: "Plan your trip",
    travel: [
      {title: "Book your flights to Perth", body: "Heading to HoopsFest?", label: "Book flights",
        url: "https://www.hoopsfest.com.au/travel-packages#Virgin", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6adee78936a06a6c5ed961c1_241025%20-%20Virgin%20Australia_SHOT_02_0544%20(1)-p-800.jpg", alt: "Virgin Australia flights to Perth"},
      {title: "HoopsFest All Rounder", body: "", label: "View more packages",
        url: "https://www.hoopsfest.com.au/travel-packages#hoopfest-all-rounders", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a055738e5f58cea23c8cf60_GettyImages-2256903960%201-p-800.png", alt: "HoopsFest All Rounder travel package"},
      {title: "Club travel packages", body: "", label: "View more packages",
        url: "https://www.hoopsfest.com.au/travel-packages#club-travel-packages", image: "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6a0aa2cbab34645ff06f9f5c_GettyImages-2256730844-p-800.jpg", alt: "Club travel packages for HoopsFest"}
    ],
    travelUrl: "https://www.hoopsfest.com.au/travel-packages",
    travelButton: "View all travel packages"
  },

  /* PHOTO GALLERIES (data-hawks="gallery" data-gallery="name"). A grid of pictures; clicking one
     opens a full screen viewer with previous, next, close, a counter and the caption. Each gallery
     is one entry below. To make a new one, copy an entry, give it a new name (lower case, dashes),
     swap the pictures, then paste the placeholder from README.md with that name in data-gallery.
     overline, heading, intro: the text above the grid. "" leaves a line out. With no heading the
                gallery is labelled by "label" for screen readers.
     label:     what the viewer is called for screen readers, e.g. "NBL27 Indigenous Jersey gallery"
     layout:    "grid" (default: every picture on the page) or "slider" (one picture at a time with
                previous and next buttons and a counter; nothing moves by itself)
     ratio:     the shape of the pictures on the page: "4:5" (portrait, the grid default), "4:3" (the
                slider default), "1:1" or "3:2", all cropped to fit; or "auto" (grid only) to show each
                picture in its own shape, uncropped (give each picture its pixel width and height so the
                page doesn't jump while it loads). Clicking a picture always opens the viewer, which
                shows it whole in its own shape.
     columns:   2 (default) or 3 (three only when the page column is wide enough)
     accent:    "red" (default), "teal" or "yellow" (Aboriginal flag yellow, approved for Healthy Deadly Kids): the ring on hover and around the picture in the viewer
     images:    in order. Each one has
        src:     the picture (full https:// address, uploaded to Webflow Assets)
        full:    optional bigger version for the viewer; "" or leave out to use src
        width, height: the picture's pixel size; only needed when ratio is "auto"
        focus:   optional, which part of the picture stays in view when the page crops it, as two
                 percentages across and down, e.g. "50% 20%" (middle, near the top); "" for the centre
        alt:     what is in the picture, for screen readers (required)
        eyebrow: small line over the caption, e.g. "Healthy Deadly Kids"; "" for none
        title:   the short caption over the picture, e.g. "Navi & Tom" or a year; "" for none
        caption: optional longer text: shown under the picture in a slider and under the title in
                 the full screen viewer; "" for none */
  galleries: {
    "indigenous-jersey": {
      overline: "", heading: "The Lookbook", intro: "",
      label: "NBL27 Indigenous Jersey gallery", ratio: "4:5", columns: 2, accent: "teal",
      images: [
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6adeb5d582ef2cdeb7739918_Slide%202.webp", full: "",
         alt: "Navi and Tom stand together under a covered court, one holding a basketball, both wearing the NBL27 Indigenous Jersey.",
         eyebrow: "Healthy Deadly Kids", title: "Navi & Tom"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6adeb5d558e659fcf6e9af57_Slide%203.webp", full: "",
         alt: "A young participant sits on a basketball, arms folded, wearing the NBL27 Indigenous Jersey.",
         eyebrow: "NBL27 Indigenous", title: "Courtside"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6adeb5d6dd7db70cb601b470_Slide%206.webp", full: "",
         alt: "A participant holds a basketball at his side, showing the front of the jersey with MCR and Illawarra across the chest.",
         eyebrow: "Front of jersey", title: "Illawarra"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6adeb5d5202c409750fbe056_Slide%207.webp", full: "",
         alt: "A participant dribbles past the camera, his movement blurred.",
         eyebrow: "In motion", title: "Game ready"}
      ]
    },
    /* Matt Flinn's 500th game. Pictures are in the order supplied; each caption is the year from the
       file name. Alt text is the editor's wording (picture 5 says 1994, corrected from 1992 by the editor). The first two pictures have
       no year in their file names, so no caption. width and height are the pictures' real pixel sizes. */
    "matt-flinn-500": {
      overline: "", heading: "Album: Matt Flinn: 500 Hawks games", intro: "",
      label: "Matt Flinn: 500 Hawks games photo gallery", layout: "slider", ratio: "4:3", accent: "red",
      images: [
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9322999787a1e15fe4b8d_Flinny-02IMG_2837.JPG", full: "", width: 1916, height: 1536, alt: "Young Matt Flinn.", eyebrow: "", title: "", caption: "Young Matt Flinn."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae93213c5676a66e48d25bd_Flinny-01.JPG", full: "", focus: "50% 19%", width: 943, height: 1920, alt: "Young Matt Flinn representing the Hawks as a junior.", eyebrow: "", title: "", caption: "Young Matt Flinn representing the Hawks as a junior."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251f17facc0bbd69518e_1991.jpeg", full: "", width: 1600, height: 1077, alt: "NBL Rookie Matt Flinn in early 1990s", eyebrow: "", title: "1991", caption: "NBL Rookie Matt Flinn in early 1990s"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251ea82f83970813a166_1992%20Hawks%20Team%20Photo.jpg", full: "", width: 2924, height: 2384, alt: "1992 Hawks team photo: Matt Flinn bottom left.", eyebrow: "", title: "1992", caption: "1992 Hawks team photo: Matt Flinn bottom left."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251d85d4ccb0ba6a5a23_1994-09-09%20-%20Hawks%20vs%20Wildcats-0020.jpg", full: "", width: 1820, height: 1180, alt: "1994 Hawks team photo: Matt Flinn back row, third from left.", eyebrow: "", title: "1994", caption: "1994 Hawks team photo: Matt Flinn back row, third from left."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251db44374fbdc4b24b7_2008-01-25%20-%20Hawks%20vs%20Dragons-5642-joelarmstrong47.JPG", full: "", width: 3888, height: 2592, alt: "Matt Flinn with Head Coach Eric Cooks (Jan 25, 2008)", eyebrow: "", title: "2008", caption: "Matt Flinn with Head Coach Eric Cooks (Jan 25, 2008)"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251ea7a564d82c5184e6_2008-09-20%20-%20Hawks%20vs%20Spirit-0042-joelarmstrong47.JPG", full: "", width: 3888, height: 2592, alt: "Matt Flinn on the bench between fellow assistant coach Kevin Brooks and injured player Cameron Tragadh. Head Coach is Eric Cooks (Sept 20, 2008)", eyebrow: "", title: "2008", caption: "Matt Flinn on the bench between fellow assistant coach Kevin Brooks and injured player Cameron Tragadh. Head Coach is Eric Cooks (Sept 20, 2008)"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251e00a9a63578489ad6_2008-September%2013%2C%202008_IMG_8575.JPG", full: "", width: 3888, height: 2592, alt: "Matt Flinn showing off his all sports talent with Daniel Jackson and Larry Davidson (September 2008)", eyebrow: "", title: "2008", caption: "Matt Flinn showing off his all sports talent with Daniel Jackson and Larry Davidson (September 2008)"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251f205564b749c39346_4e47ff06be19a9048fa19610b81ccbd0_2016-021A5484.jpg", full: "", width: 1200, height: 800, alt: "Matt and Jonah Flinn, during filming of the launch video for \"Hawkheads\" in 2016", eyebrow: "", title: "2016", caption: "Matt and Jonah Flinn, during filming of the launch video for \"Hawkheads\" in 2016"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251e379e70f89b0164b1_2009-10-07-Housing%20Trust%20Clinic-0260-joelarmstrong47.jpg", full: "", width: 4898, height: 3265, alt: "Matt Flinn leading a clinic for Kids from the Housing Trust in 2009.", eyebrow: "", title: "2009", caption: "Matt Flinn leading a clinic for Kids from the Housing Trust in 2009."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251e934d05d8e1e7ccc4_2010-10-22-Hawks-Crocs-2179.JPG", full: "", width: 4898, height: 3265, alt: "Matt Flinn (Oct 22, 2010)", eyebrow: "", title: "2010", caption: "Matt Flinn (Oct 22, 2010)"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251e33f92a53c904dd28_2019-Photos-2980-joelarmstrong47.jpg", full: "", width: 4898, height: 3265, alt: "Head Coach Matt Flinn directing Lamelo Ball in the 2019/20 season.", eyebrow: "", title: "2019", caption: "Head Coach Matt Flinn directing Lamelo Ball in the 2019/20 season."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251d205564b749c392f7_2019-12-16%20Hawks%20vs%20United-2104-joelarmstrong47.JPG", full: "", width: 4898, height: 3265, alt: "Head Coach Matt Flinn (Dec 16, 2019)", eyebrow: "", title: "2019", caption: "Head Coach Matt Flinn (Dec 16, 2019)"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251ea820419e709cd2ff_2025-IMG_3041.jpg", full: "", width: 4032, height: 3024, alt: "Assistant Coach Matt Flinn with Head Coach Justin Tatum at Press Conference in New Zealand following the Hawks securing First place on the NBL ladder for NBL25.", eyebrow: "", title: "2025", caption: "Assistant Coach Matt Flinn with Head Coach Justin Tatum at Press Conference in New Zealand following the Hawks securing First place on the NBL ladder for NBL25."},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251fc0d5d069ac7a191a_2025-03-23%20Hawks%20vs%20United%20GF4-3022-joelarmstrong47.jpg", full: "", width: 4032, height: 3024, alt: "Davo Hickey and Matt Flinn celebrating the NBL25 Championship", eyebrow: "", title: "2025", caption: "Davo Hickey and Matt Flinn celebrating the NBL25 Championship"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6ae9251f17facc0bbd69517c_2025-03-27%20Hawks%20vs%20United%20GF4-4395-joelarmstrong47.jpeg", full: "", width: 4032, height: 3024, alt: "Assistant Coaches Sam Gruggan, Matt Flinn, Joel Khalu and Tom Cranney at the Hawks Championship parade.", eyebrow: "", title: "2025", caption: "Assistant Coaches Sam Gruggan, Matt Flinn, Joel Khalu and Tom Cranney at the Hawks Championship parade."}
      ]
    },
    /* Healthy Deadly Kids 3x3 Tournament photos (17 November 2026). Alt text and caption are the editor's wording, the same for every picture.
       The two tall pictures (3 and 4) keep the upper part in the 3:2 crop. */
    "hdk-3x3-26": {
      overline: "", heading: "Healthy Deadly Kids gallery", intro: "",
      label: "Healthy Deadly Kids 3x3 Tournament photo gallery", layout: "grid", ratio: "3:2", columns: 3, accent: "yellow",
      images: [
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004cd8ea1a0fc17ad85f_3x3%20150726-105.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004cf8b27272897497d3_3x3%20150726-103.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004ca6531713a54b819f_3x3%20150726-102.jpg", full: "", focus: "50% 25%", width: 1200, height: 1800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004c2ed2258db4208838_3x3%20150726-108.jpg", full: "", focus: "50% 25%", width: 1200, height: 1800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004bd0256c9c4117c5ae_3x3%20150726-109.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004bbbb5d999c9566dbc_3x3%20150726-138.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004b6cc1a3212bbba394_3x3%20150726-134.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004b8ee814ec28d3c717_3x3%20150726-104.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"},
        {src: "https://cdn.prod.website-files.com/689d0b8adfdc2e5ca8e5a604/6afc004b0cc03841fde66945_3x3%20150726-10.jpg", full: "", width: 1200, height: 800, alt: "Action from the last Healthy Deadly Kids 3x3 Tournament", eyebrow: "", title: "", caption: "Action from the last Healthy Deadly Kids 3x3 Tournament"}
      ]
    }
  }
};
