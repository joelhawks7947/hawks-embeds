/* ================================================================
   ILLAWARRA HAWKS EMBEDS: LADDER CLIMB

   Used only by the ladder climb embed (data-hawks="ladder-climb"), and
   only loaded on pages that have it.

   ADDING A ROUND (edit on github.com with the pencil icon)
   1. Copy the whole last round, from { ladder: to the closing },
      and paste it underneath. Rounds are numbered by their order.
   2. ladder: all ten teams, first place to tenth, each followed by its
      WINS. Teams: SYD MEL TAS CNS ADL PER ILL BNE SEM NZB.
   3. results: our games that round, in order. W is a win, L a loss
      ("W", "L", "WL", "WW"). Our total wins must match ILL in ladder.
   4. title and line: the caption. seconds: how long it stays on screen.
   5. highlight (optional): turns one team white and writes text on its
      bar. flash:true also shows "No. 1" on them just before. Delete the
      whole highlight part if there is nothing to point out.
   6. Change heading if the story has moved on, then "Commit changes".
      The change shows within about 10 minutes; no purge needed.

   marks are the labels above the round blocks. "from" and "to" span
   rounds. "at" with side "before" or "after" points at one round.

   The "Next up" box fills itself from the games list in data.js.
   ================================================================ */

window.HAWKS_LADDER = {

  heading: "We were 2-8. Then we beat No. 1 three rounds running.",

  marks: [
    {label:"Road trip", from:7, to:9},
    {label:"Beat No. 1", from:12, to:14},
    {label:"Grida starts", at:10, side:"before"},
    {label:"Neto debuts", at:11, side:"after"},
  ],

  /* Optional team logos: an https image address per team. Blank keeps the letters. */
  logos: {SYD:"", MEL:"", TAS:"", CNS:"", ADL:"", PER:"", ILL:"", BNE:"", SEM:"", NZB:""},

  rounds: [
    /* Round 1 */
    { ladder:"SYD1 TAS1 BNE1 ADL1 SEM1 NZB1 MEL0 ILL0 CNS0 PER0",
      results:"L", seconds:1.9,
      title:"Beaten in Auckland",
      line:"New Zealand wins the opener." },
    /* Round 2 */
    { ladder:"SYD2 BNE2 ADL2 PER2 MEL1 TAS1 NZB1 SEM1 CNS1 ILL0",
      results:"LL", seconds:1.9,
      title:"Three away, three losses",
      line:"Brisbane and Sydney both get us." },
    /* Round 3 */
    { ladder:"SYD3 TAS3 PER3 NZB3 BNE2 SEM2 ADL2 CNS2 MEL1 ILL1",
      results:"WL", seconds:1.9,
      title:"Home at last",
      line:"Adelaide is our first win." },
    /* Round 4 */
    { ladder:"TAS4 PER4 SYD3 CNS4 NZB3 MEL3 ADL3 BNE2 SEM2 ILL1",
      results:"LL", seconds:2,
      title:"Last on the ladder",
      line:"Tasmania and Cairns win in Wollongong." },
    /* Round 5 */
    { ladder:"TAS5 SYD4 PER4 NZB4 BNE3 ADL4 CNS4 MEL3 SEM3 ILL2",
      results:"W", seconds:1.9,
      title:"A win in Melbourne",
      line:"United goes down at home." },
    /* Round 6 */
    { ladder:"TAS6 PER5 SYD5 CNS5 BNE4 SEM4 MEL4 NZB4 ADL4 ILL2",
      results:"LL", seconds:3.4,
      title:"Two wins, eight losses",
      line:"Brisbane beats us with Raul Neto in its starting five." },
    /* Round 7 */
    { ladder:"SYD7 TAS7 PER5 MEL6 CNS6 BNE5 ADL5 SEM4 NZB4 ILL3",
      results:"W", seconds:3.2,
      title:"Five games. Fifteen days. All away.",
      line:"The road trip opens with a win over second-placed Perth." },
    /* Round 8 */
    { ladder:"SYD8 TAS8 MEL7 CNS7 ADL6 BNE6 PER5 SEM4 NZB4 ILL4",
      results:"WL", seconds:3.2,
      title:"Eleven players, eleven scorers",
      line:"Everyone scores in a Cairns win. Adelaide gets us next." },
    /* Round 9 */
    { ladder:"SYD9 TAS9 MEL8 CNS8 ADL7 PER7 BNE6 NZB5 ILL5 SEM4",
      results:"WL", seconds:3.2,
      title:"Three wins from five away",
      line:"We beat Phoenix, lose to Perth in overtime and leave last spot behind." },
    /* Round 10 */
    { ladder:"TAS10 SYD9 CNS10 MEL9 ADL7 PER7 BNE7 ILL6 SEM5 NZB5",
      results:"WL", seconds:3.8,
      title:"Grida starts",
      line:"Daniel Grida joins the starting five and we beat Adelaide at home. Tasmania is our last loss." },
    /* Round 11 */
    { ladder:"TAS11 MEL11 CNS10 SYD9 PER9 ADL8 BNE7 ILL7 SEM6 NZB5",
      results:"W", seconds:4.2,
      title:"Neto debuts",
      line:"15 points, 13 assists, 8 rebounds. Grida is +21 off the bench. Sydney beaten 100-87.",
      highlight:{team:"SYD", text:"Beaten 100-87"} },
    /* Round 12 */
    { ladder:"MEL12 TAS11 SYD11 PER10 CNS11 ADL8 BNE8 ILL8 SEM6 NZB5",
      results:"W", seconds:3.8,
      title:"No. 1 beaten",
      line:"Tasmania arrives on top and leaves with a loss. Grida is back in the starting five.",
      highlight:{team:"TAS", text:"No. 1 beaten 92-87", flash:true} },
    /* Round 13 */
    { ladder:"SYD13 MEL13 TAS11 CNS12 PER10 ADL10 ILL9 BNE8 NZB6 SEM6",
      results:"W", seconds:3.6,
      title:"Another No. 1 beaten",
      line:"Melbourne arrives on top. We win by 15.",
      highlight:{team:"MEL", text:"No. 1 beaten 112-97", flash:true} },
    /* Round 14 */
    { ladder:"SYD13 MEL13 TAS11 CNS13 ADL11 PER10 ILL11 BNE9 SEM7 NZB6",
      results:"WW", seconds:5,
      title:"Three leaders down",
      line:"Sydney falls by a point on Christmas night, then New Zealand. Five straight wins.",
      highlight:{team:"SYD", text:"No. 1 beaten 98-97", flash:true} },
  ],
};
