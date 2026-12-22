// Deep guides for big races, added to that race's page by build-pages.mjs. Keyed by race id.
// Facts come only from the sources in `src`. Re-check them before race week: entry lists, lots and times change.
// Optional: on (WATCH labels to keep) + onText (channel named in the answer), fanTitle, entryTitle, entryUnit, entryNote, extra ([heading, bullets] cards).
// title/desc: search title (60 characters max) and description. faq: replaces the stock question with the same start, or is added.
const GTD = {
  por: "Porsche 911 GT3 R", mer: "Mercedes-AMG GT3", fer: "Ferrari 296 GT3 Evo", cor: "Corvette Z06 GT3.R", bmw: "BMW M4 GT3 Evo",
  ast: "Aston Martin Vantage GT3 Evo", mus: "Ford Mustang GT3", lam: "Lamborghini Temerario GT3", gr: "GR GT3 Concept", mcl: "McLaren 720S GT3 Evo",
};
export const RACE_GUIDES = {
  "imsa-daytona-27": {
    checked: "2026-12-18",
    title: "Rolex 24 at Daytona 2027: Start Time, Entry List & Tickets",
    desc: "The 2027 Rolex 24 at Daytona starts Sat, Jan 30 at 1:40 p.m. ET (12:40 CT). Full schedule, all 61 cars and drivers, TV times, parking and bag rules.",
    watch: {
      intro: "Peacock streams the whole race. NBC also shows five hours of it, which you can get free with an antenna.",
      rows: [["Pre-race show", "Sat, Jan 30", "1:00–1:30 p.m. ET", "NBC, Peacock"], ["First three hours", "Sat, Jan 30", "1:30–4:30 p.m. ET", "NBC, Peacock"], ["Through the night", "Sat–Sun", "4:30 p.m.–noon ET", "Peacock"], ["Last two hours", "Sun, Jan 31", "Noon–2:00 p.m. ET", "NBC, Peacock"]],
      note: "NBCSN also carries parts of the race. In many countries outside the US, IMSA streams it on its YouTube channel.",
    },
    fan: [
      ["Thu, Jan 28", "2:10–3:25 p.m.", "Qualifying: GTD, GTD Pro, LMP2, then GTP"],
      ["Thu, Jan 28", "6:15–7:45 p.m.", "Night practice, all classes"],
      ["Fri, Jan 29", "1:45–5:45 p.m.", "BMW M Endurance Challenge, the 4-hour support race"],
      ["Fri, Jan 29", "2:15–3:15 p.m.", "IMSA driver autograph session, Hard Rock Bet Fanzone"],
      ["Sat, Jan 30", "11:15 a.m.–1:15 p.m.", "Fan track access and driver introductions"],
      ["Sat, Jan 30", "12:15–1:15 p.m.", "Open grid and fan walk"],
      ["Sat, Jan 30", "1:40 p.m.", "The Rolex 24 starts"],
      ["Sun, Jan 31", "1:40 p.m.", "Checkered flag"],
    ],
    entryIntro: "61 cars in four classes race at the same time, and each class has its own winner. Max Verstappen makes his Rolex 24 debut in the No. 03 Mercedes. Felipe Nasr goes for a fourth straight overall win in the No. 7 Porsche.",
    entries: [
      ["GTP", "The fastest class: hybrid prototypes racing for the overall win.", [
        ["5", "JDC-Miller MotorSports", "Porsche 963", "Sebastien Bourdais, Pietro Fittipaldi, Enzo Trulli, Bryce Aron"],
        ["6", "Porsche Penske Motorsport", "Porsche 963", "Kevin Estre, Laurin Heinrich, Laurens Vanthoor"],
        ["7", "Porsche Penske Motorsport", "Porsche 963", "Felipe Nasr, Julien Andlauer, TBD"],
        ["10", "Cadillac Wayne Taylor Racing", "Cadillac V-Series.R", "Ricky Taylor, Filipe Albuquerque, Will Stevens"],
        ["23", "Aston Martin THOR Team", "Aston Martin Valkyrie", "Ross Gunn, Roman De Angelis, Alex Riberas"],
        ["24", "BMW M Team WRT", "BMW M Hybrid V8", "Dan Harper, Dries Vanthoor, Kevin Magnussen, Raffaele Marciello"],
        ["25", "BMW M Team WRT", "BMW M Hybrid V8", "Marco Wittmann, Sheldon van der Linde, Robin Frijns"],
        ["31", "Cadillac Whelen", "Cadillac V-Series.R", "Jack Aitken, Frederik Vesti, Earl Bamber, Luke Browning"],
        ["40", "Cadillac Wayne Taylor Racing", "Cadillac V-Series.R", "Jordan Taylor, Louis Deletraz, Norman Nato"],
      ]],
      ["LMP2", "Prototypes that all use the same ORECA 07 car.", [
        ["2", "United Autosports", "", "Phil Fayer, Mikkel Jensen, Hunter McElrea, Ben Hanley"],
        ["04", "CrowdStrike Racing by APR", "", "George Kurtz, Alex Quinn, Toby Sowery, Malthe Jakobsen"],
        ["8", "Tower Motorsports", "", "John Farano, Griffin Peebles, Renger van der Zande, Tristan Vautier"],
        ["9", "Proton Competition", "", "TBD"],
        ["11", "Shopify Rebellion by TDS", "", "Tobi Lütke, Mathias Beche, Sami Meguetounif, Esteban Masson"],
        ["18", "Era Motorsport", "", "Ben Keating, Ryan Dalziel, TBD, TBD"],
        ["22", "United Autosports", "", "Nick Boulle, Paul Di Resta, Ian Aguilera, Doriane Pin"],
        ["29", "Shopify Rebellion by TDS", "", "Steven Thomas, Scott Huffaker, David Heinemeier Hansson, Tom Blomqvist"],
        ["37", "Intersport Racing", "", "Jon Field, Lenny Ried, Sergio Sette Camara, Stelios Kolovos"],
        ["43", "Inter Europol Competition", "", "Bijoy Garg, Tom Dillmann, Antonio Felix da Costa, Jeremy Clarke"],
        ["52", "Bryan Herta Autosport with PR1 Mathiasen", "", "Misha Goikhberg, Theodor Jensen, Callum Ilott, Victor Martins"],
        ["73", "Unconventional Racing", "", "Ferdinand Habsburg, Naveen Rao, Conrad Laursen, Rik Koen"],
        ["99", "AO Racing", "", "PJ Hyett, Dane Cameron, Sebastian Alvarez, Connor Zilisch"],
        ["343", "Inter Europol Competition", "", "Jakub Smiechowski, Nick Yelloly, Nolan Siegel, Daniel Goldburg"],
      ]],
      ["GTD Pro", "GT3 cars based on road-going sports cars, with professional lineups.", [
        ["3", "Corvette Racing by Pratt Miller", GTD.cor, "Antonio Garcia, Alexander Sims, Charlie Eastwood"],
        ["03", "Verstappen Racing", GTD.mer, "Daniel Juncadella, Jules Gounon, Max Verstappen"],
        ["4", "Corvette Racing by Pratt Miller", GTD.cor, "Tommy Milner, Nicky Catsburg, Nico Varrone"],
        ["14", "Gazoo Racing with Vasser Sullivan", GTD.gr, "Jack Hawksworth, Ben Barnicoat, Kyle Kirkwood"],
        ["21", "AF Corse USA", GTD.fer, "Simon Mann, Alec Udell, Tommaso Mosca, Alessio Rovera"],
        ["033", "Triarsi Competizione", GTD.fer, "Davide Rigon, Daniel Serra, Alessandro Pier Guidi, TBD"],
        ["46", "Hanley Motorsports", GTD.bmw, "Neil Verhagen, Connor De Phillippi, Max Hesse, Jordan Pepper"],
        ["63", "TR3 Racing", GTD.lam, "Daniel Morad, Marcus Ericsson, Hampus Eriksson, TBD"],
        ["64", "Ford Racing", GTD.mus, "Ben Barker, Dennis Olsen, Mike Rockenfeller"],
        ["65", "Ford Racing", GTD.mus, "Christopher Mies, Frederic Vervisch, Sebastian Priaulx"],
        ["68", "Car Blanche", GTD.ast, "Valentin Hasse Clot, Marco Sorensen, TBD"],
        ["69", "GetSpeed Performance", GTD.mer, "Anthony Bartone, Maximilian Goetz, Maxime Martin, Fabian Schiller"],
        ["75", "75 Express", GTD.mer, "Mikael Grenier, Matteo Cairoli, Maro Engel, TBD"],
        ["77", "AO Racing", GTD.por, "Harry King, Alessio Picariello, Morris Schuring, Ricardo Feller"],
        ["911", "Manthey", GTD.por, "Thomas Preining, Nick Tandy, Riccardo Pera"],
      ]],
      ["GTD", "The same GT3 cars, with pro and amateur drivers sharing. The biggest class.", [
        ["12", "Vasser Sullivan Racing", GTD.gr, "Marvin Kirchhöfer, Jesse Krohn, Benjamin Pedersen, Frankie Montecalvo"],
        ["13", "13 Autosport", GTD.cor, "Orey Fidani, Matthew Bell, Lars Kern, Mathieu Jaminet"],
        ["16", "Myers Riley Motorsports", GTD.mus, "Jarett Andretti, Felipe Fraga, Riley Dickinson, Matt Campbell"],
        ["17", "Kellymoss", GTD.por, "Michael Clark, Colin Braun, Kyle Marcelli, TBD"],
        ["023", "Triarsi Competizione", GTD.fer, "Onofrio Triarsi, Kenton Koch, Dylan Medler, Alessandro Balzan"],
        ["27", "Heart of Racing Team", GTD.ast, "Kobe Pauwels, Mattia Drudi, Zacharie Robichon, Tom Gamble"],
        ["28", "RS1", GTD.por, "Salih Yoluc, Alex Denning, Michael Christensen, TBD"],
        ["34", "Conquest Racing", GTD.fer, "Manny Franco, Albert Costa Balboa, Lorenzo Patrese, Giacomo Altoè"],
        ["42", "Hanley Motorsports", GTD.bmw, "Mason Filippi, Parker Thompson, Scott McLaughlin, Robert Wickens"],
        ["44", "Magnus Racing", GTD.ast, "John Potter, Spencer Pumpelly, Mario Farnbacher, Harry Tincknell"],
        ["45", "Wayne Taylor Racing", GTD.lam, "Danny Formal, Trent Hindman, Graham Doyle, Sandy Mitchell"],
        ["48", "Winward Racing", GTD.mer, "Bryce Ward, Daan Aarow, Marvin Dienst, TBD"],
        ["50", "AF Corse USA", GTD.fer, "Matias Perez Companc, Nicklas Nielsen, Lilou Wadoux Ducellier, Arthur Leclerc"],
        ["57", "Winward Racing", GTD.mer, "Russell Ward, Philip Ellis, Indy Dontje, Lucas Auer"],
        ["59", "RLL Team McLaren", GTD.mcl, "Max Esterson, TBD, TBD"],
        ["66", "Gradient Racing", GTD.mus, "Till Bechtolsheimer, Joey Hand, Jenson Altzman"],
        ["70", "Inception Racing", GTD.cor, "Brendan Iribe, Frederik Schandorff, Ollie Millroy, Ben Green"],
        ["72", "Wright Motorsports", GTD.por, "Dave Musial Jr., Ryan Yardley, Klaus Bachler, Flynt Schuring"],
        ["79", "Tsunami RT", GTD.por, "Johannes Zelger, Fabio Babini, Matteo Cressoni, Alex Fontana"],
        ["80", "Lone Star Racing", GTD.mer, "Lin Hodenius, James Roe, Rafael Duran, Ralf Aron"],
        ["96", "Turner Motorsport", GTD.bmw, "Jake Walker, Robby Foley, Jens Klingmann, TBD"],
        ["120", "Wright Motorsports", GTD.por, "Adam Adelson, Tom Sargent, Dorian Boccolacci, Bastian Buus"],
        ["912", "Manthey PureRxcing", GTD.por, "Sven Müller, Joel Sturm, Alex Malykhin, Mikkel Pedersen"],
      ]],
    ],
    going: [
      ["Which ticket to get", [
        "2-day (Sat–Sun) and 4-day (Thu–Sun) admission both include the frontstretch grandstands, the Hard Rock Bet Fanzone and the IMSA garage.",
        "Grandstand-only tickets don't get you into the infield, so no Fanzone and no garage.",
        "Kids 12 and under get in free with an adult ticket.",
        "You can leave and come back. Get your ticket scanned on the way out.",
      ]],
      ["Parking", [
        "Lot 7 is the free general lot, with a shuttle to ONE DAYTONA across from the track.",
        "Lot 4 is paid and sells day-of spots until it's full. The 2-day Lot 1 pass is sold out.",
        "Rideshare pickup and drop-off is near Lot 1, by the Cracker Barrel on International Speedway Blvd.",
      ]],
      ["Camping", ["All seven campgrounds are sold out for race weekend. Each one has a waitlist on the track's camping page."]],
      ["What to bring", [
        "Up to two bags per person, 18 x 18 x 14 inches each, plus one soft cooler up to 14 x 14 x 14 inches.",
        "Sealed food and drinks are fine, including alcohol. No glass and no hard coolers.",
        "Ear protection, a poncho, and layers or a blanket for the night.",
        "Leave at home: umbrellas, folding chairs, wagons, tripods, selfie sticks, drones and scooters.",
      ]],
    ],
    faq: [
      ["What time does the Rolex 24", "What time does the Rolex 24 at Daytona 2027 start?", "The green flag is Saturday, January 30, 2027 at 1:40 p.m. Eastern, which is 12:40 p.m. Central, 11:40 a.m. Mountain and 10:40 a.m. Pacific (18:40 UTC). It ends at the same time on Sunday, January 31."],
      ["How can I watch", "How can I watch the 2027 Rolex 24 in the US?", "Peacock streams all 24 hours. NBC shows the first three hours (1:30–4:30 p.m. ET Saturday) and the last two (noon–2 p.m. ET Sunday)."],
      ["Is the Rolex 24", "Can I watch the Rolex 24 for free?", "Partly. NBC's five hours are free with a TV antenna. The full race needs a Peacock subscription in the US."],
      [null, "Is Max Verstappen racing in the Rolex 24?", "Yes. He's entered in the No. 03 Verstappen Racing Mercedes-AMG GT3 in GTD Pro, with Daniel Juncadella and Jules Gounon. It's his first Rolex 24."],
      [null, "How many cars are in the 2027 Rolex 24?", "61 cars: 9 in GTP, 14 in LMP2, 15 in GTD Pro and 23 in GTD."],
      [null, "Can you bring a cooler to the Rolex 24?", "Yes, one soft-sided cooler per person up to 14 x 14 x 14 inches. Hard coolers and glass aren't allowed."],
      [null, "Is there free parking at the Rolex 24?", "Yes. Lot 7 is the free general lot and has a shuttle. Lots closer to the track are paid."],
      [null, "Is Rolex 24 camping sold out?", "Yes. All seven campgrounds were sold out when we checked on December 18, 2026, with waitlists open."],
    ],
    src: [["IMSA provisional schedule", "https://www.imsa.com/wp-content/uploads/sites/32/2026/11/18/2027-IMSA-Provisional-Schedule-and-SR-Daytona-24H-111826.pdf"], ["track entry list", "https://www.daytonainternationalspeedway.com/rolex-24-entry-list/"], ["IMSA entry news", "https://www.imsa.com/news/2026/december/09/61-cars-and-plenty-of-all-stars-set-for-65th-rolex-24-at-daytona"], ["fan guide", "https://www.daytonainternationalspeedway.com/dis-fanguide/"], ["parking", "https://www.daytonainternationalspeedway.com/directions-and-parking/"], ["camping", "https://www.daytonainternationalspeedway.com/rolex-24-camping/"]],
  },
  "nascar-daytona-500-27": {
    "checked": "2026-12-21",
    "title": "Daytona 500 2027: Start Time, Entry List, TV & Schedule",
    "desc": "The 2027 Daytona 500 is Sunday, Feb 21 at 2:30 p.m. ET (1:30 CT) on FOX. Full Speedweeks schedule, every driver entered so far, the Duels and bag rules.",
    "on": [
      "FOX Sports / FS1"
    ],
    "onText": "FOX",
    "fanTitle": "Full Speedweeks schedule",
    "watch": {
      "intro": "The Daytona 500 is on FOX, which is free with a TV antenna. Qualifying and the Duels are on FS1, which needs cable or a live TV streaming service.",
      "rows": [
        [
          "Qualifying",
          "Wed, Feb 17",
          "8 p.m. ET",
          "FS1"
        ],
        [
          "The Duels",
          "Thu, Feb 18",
          "7 p.m. ET",
          "FS1"
        ],
        [
          "Daytona 500",
          "Sun, Feb 21",
          "2:30 p.m. ET",
          "FOX"
        ]
      ],
      "note": "NASCAR hasn't published practice times yet. We'll add them when it does."
    },
    "fan": [
      [
        "Sat, Feb 13",
        "8 p.m.",
        "The Clash: 70-lap exhibition under the lights (FS1)"
      ],
      [
        "Wed, Feb 17",
        "8 p.m.",
        "Daytona 500 qualifying: sets the front row (FS1)"
      ],
      [
        "Thu, Feb 18",
        "7 p.m.",
        "The Duels: two qualifying races (FS1)"
      ],
      [
        "Fri, Feb 19",
        "7:30 p.m.",
        "Truck Series: Fresh From Florida 250 (FOX)"
      ],
      [
        "Sat, Feb 20",
        "Noon",
        "ARCA Menards Series race (FOX)"
      ],
      [
        "Sat, Feb 20",
        "5:30 p.m.",
        "O'Reilly Series: United Rentals 300 (The CW)"
      ],
      [
        "Sun, Feb 21",
        "2:30 p.m.",
        "The Daytona 500 (FOX)"
      ]
    ],
    "entryIntro": "36 chartered cars are locked in. Jimmie Johnson makes his final scheduled Cup start in the No. 48, so Alex Bowman moves to the No. 55 for this race. Tyler Reddick is the defending winner.",
    "entries": [
      [
        "Chartered cars",
        "These teams are guaranteed a place in the race.",
        [
          [
            "1",
            "Trackhouse Racing",
            "Chevrolet",
            "Ross Chastain"
          ],
          [
            "2",
            "Team Penske",
            "Ford",
            "Austin Cindric"
          ],
          [
            "3",
            "Richard Childress Racing",
            "Chevrolet",
            "Austin Dillon"
          ],
          [
            "4",
            "Front Row Motorsports",
            "Ford",
            "Noah Gragson"
          ],
          [
            "5",
            "Hendrick Motorsports",
            "Chevrolet",
            "Kyle Larson"
          ],
          [
            "6",
            "RFK Racing",
            "Ford",
            "Ryan Preece"
          ],
          [
            "7",
            "Spire Motorsports",
            "Chevrolet",
            "Daniel Suárez"
          ],
          [
            "9",
            "Hendrick Motorsports",
            "Chevrolet",
            "Chase Elliott"
          ],
          [
            "10",
            "Kaulig Racing",
            "Dodge",
            "Ty Dillon"
          ],
          [
            "11",
            "Joe Gibbs Racing",
            "Toyota",
            "Denny Hamlin"
          ],
          [
            "12",
            "Team Penske",
            "Ford",
            "Ryan Blaney"
          ],
          [
            "16",
            "Kaulig Racing",
            "Dodge",
            "AJ Allmendinger"
          ],
          [
            "17",
            "RFK Racing",
            "Ford",
            "Chris Buescher"
          ],
          [
            "19",
            "Joe Gibbs Racing",
            "Toyota",
            "Chase Briscoe"
          ],
          [
            "20",
            "Joe Gibbs Racing",
            "Toyota",
            "Christopher Bell"
          ],
          [
            "21",
            "Wood Brothers Racing",
            "Ford",
            "Jesse Love"
          ],
          [
            "22",
            "Team Penske",
            "Ford",
            "Joey Logano"
          ],
          [
            "23",
            "23XI Racing",
            "Toyota",
            "Bubba Wallace"
          ],
          [
            "24",
            "Hendrick Motorsports",
            "Chevrolet",
            "William Byron"
          ],
          [
            "33",
            "Richard Childress Racing",
            "Chevrolet",
            "Austin Hill"
          ],
          [
            "34",
            "Front Row Motorsports",
            "Ford",
            "Todd Gilliland"
          ],
          [
            "38",
            "Front Row Motorsports",
            "Ford",
            "Zane Smith"
          ],
          [
            "41",
            "Haas Factory Team",
            "Chevrolet",
            "Cole Custer"
          ],
          [
            "42",
            "Legacy Motor Club",
            "Toyota",
            "Josh Berry"
          ],
          [
            "43",
            "Legacy Motor Club",
            "Toyota",
            "Erik Jones"
          ],
          [
            "45",
            "23XI Racing",
            "Toyota",
            "Tyler Reddick"
          ],
          [
            "47",
            "HYAK Motorsports",
            "Chevrolet",
            "Ricky Stenhouse Jr."
          ],
          [
            "51",
            "Rick Ware Racing",
            "Chevrolet",
            "Cody Ware"
          ],
          [
            "54",
            "Joe Gibbs Racing",
            "Toyota",
            "Ty Gibbs"
          ],
          [
            "55",
            "Hendrick Motorsports",
            "Chevrolet",
            "Alex Bowman"
          ],
          [
            "67",
            "23XI Racing",
            "Toyota",
            "Corey Heim"
          ],
          [
            "71",
            "Spire Motorsports",
            "Chevrolet",
            "Michael McDowell"
          ],
          [
            "77",
            "Spire Motorsports",
            "Chevrolet",
            "Carson Hocevar"
          ],
          [
            "84",
            "Legacy Motor Club",
            "Toyota",
            "Riley Herbst"
          ],
          [
            "88",
            "Trackhouse Racing",
            "Chevrolet",
            "Connor Zilisch"
          ],
          [
            "97",
            "Trackhouse Racing",
            "Chevrolet",
            "Shane van Gisbergen"
          ]
        ]
      ],
      [
        "Open cars",
        "Teams without a charter. Everyone here except Johnson has to earn one of four open spots.",
        [
          [
            "48",
            "Legacy Motor Club",
            "Toyota",
            "Jimmie Johnson (guaranteed a spot by NASCAR's exemption)"
          ],
          [
            "66",
            "Garage 66",
            "Ford",
            "Josh Bilicki"
          ],
          [
            "99",
            "RFK Racing",
            "Ford",
            "TBD"
          ],
          [
            "TBD",
            "Front Row Motorsports",
            "Ford",
            "Brad Keselowski (expected, not confirmed)"
          ]
        ]
      ]
    ],
    "extra": [
      [
        "How the Daytona 500 field is set",
        [
          "Qualifying on Wednesday decides the two cars on the front row.",
          "The two Duels on Thursday set the rest of the starting order.",
          "Four spots are up for grabs for open cars: two go to the fastest in qualifying and two come from the Duels.",
          "The race is 200 laps, or 500 miles, around the 2.5-mile track."
        ]
      ],
      [
        "Recent Daytona 500 winners",
        [
          "2026: Tyler Reddick",
          "2025: William Byron",
          "2024: William Byron",
          "2023: Ricky Stenhouse Jr.",
          "2022: Austin Cindric",
          "2021: Michael McDowell",
          "2020: Denny Hamlin",
          "2019: Denny Hamlin",
          "2018: Austin Dillon"
        ]
      ]
    ],
    "going": [
      [
        "Getting there and parking",
        [
          "The speedway is on International Speedway Boulevard, right next to Daytona Beach airport (DAB). Orlando (MCO) is about an hour away.",
          "Which lots are free changes by event, so check the track's parking page before race day.",
          "Get there early. The 500 is the track's biggest day of the year."
        ]
      ],
      [
        "Camping",
        [
          "Every campground at the track is sold out for February 13–21. Each has a waitlist on the camping page."
        ]
      ],
      [
        "What to bring",
        [
          "Up to two bags per person, 18 x 18 x 14 inches each, plus one soft cooler up to 14 x 14 x 14 inches.",
          "Food and drinks are fine. No glass and no hard coolers.",
          "A poncho, sunscreen and ear protection.",
          "Leave at home: umbrellas, folding chairs, selfie sticks and drones."
        ]
      ]
    ],
    "faq": [
      [
        "What time does",
        "What time does the 2027 Daytona 500 start?",
        "Sunday, February 21, 2027 at 2:30 p.m. Eastern, which is 1:30 p.m. Central, 12:30 p.m. Mountain and 11:30 a.m. Pacific (19:30 UTC)."
      ],
      [
        "How can I watch",
        "What channel is the 2027 Daytona 500 on?",
        "FOX. Qualifying on February 17 and the Duels on February 18 are on FS1."
      ],
      [
        "Is ",
        "Can I watch the Daytona 500 for free?",
        "Yes, with a TV antenna, if you get your local FOX station over the air. Qualifying and the Duels are on FS1, which isn't free."
      ],
      [
        null,
        "Is Jimmie Johnson racing in the 2027 Daytona 500?",
        "Yes. He's entered in the No. 48 Legacy Motor Club Toyota in his final scheduled Cup Series start."
      ],
      [
        null,
        "Why is Alex Bowman in the No. 55?",
        "Hendrick Motorsports is lending his usual No. 48 to Jimmie Johnson for the Daytona 500, so Bowman runs the No. 55 in this race."
      ],
      [
        null,
        "What are the Daytona Duels?",
        "Two qualifying races on the Thursday before the Daytona 500. They set the starting order behind the front row and decide two of the open spots."
      ],
      [
        null,
        "Who won the last Daytona 500?",
        "Tyler Reddick won the 2026 Daytona 500."
      ],
      [
        null,
        "Can you bring a cooler to the Daytona 500?",
        "Yes, one soft-sided cooler per person up to 14 x 14 x 14 inches. No hard coolers and no glass."
      ]
    ],
    "src": [
      [
        "NASCAR Speedweeks schedule",
        "https://www.nascar.com/news-media/2026/12/10/nascar-reveals-initial-on-track-schedule-for-2027-daytona-speedweeks/"
      ],
      [
        "Jayski entry list",
        "https://www.jayski.com/nascar-cup-series/2027-nascar-cup-series-daytona-500-tentative-entry-list/"
      ],
      [
        "Bowman's No. 55",
        "https://www.jayski.com/2026/12/17/alex-bowman-to-drive-55-in-the-daytona-500/"
      ],
      [
        "camping",
        "https://www.daytonainternationalspeedway.com/speedweeks-camping/"
      ],
      [
        "parking",
        "https://www.daytonainternationalspeedway.com/directions-and-parking/"
      ],
      [
        "track FAQ",
        "https://www.daytonainternationalspeedway.com/faq/"
      ]
    ]
  },
  "nascar-clash-27": {
    "checked": "2026-12-21",
    "title": "NASCAR Clash at Daytona 2027: Start Time, TV & Drivers",
    "desc": "The 2027 NASCAR Clash is Saturday, Feb 13 at 8 p.m. ET (7 CT) on FS1 at Daytona. See the 21 eligible drivers, the 70-lap format, TV and what to bring.",
    "on": [
      "FOX Sports / FS1"
    ],
    "onText": "FS1",
    "fanTitle": "Full Speedweeks schedule",
    "watch": {
      "intro": "The Clash is on FS1, which needs cable or a live TV streaming service.",
      "rows": [
        [
          "The Clash",
          "Sat, Feb 13",
          "8 p.m. ET",
          "FS1"
        ]
      ],
      "note": "NASCAR hasn't published practice or qualifying times for the Clash yet."
    },
    "fan": [
      [
        "Sat, Feb 13",
        "8 p.m.",
        "The Clash: 70-lap exhibition under the lights (FS1)"
      ],
      [
        "Wed, Feb 17",
        "8 p.m.",
        "Daytona 500 qualifying: sets the front row (FS1)"
      ],
      [
        "Thu, Feb 18",
        "7 p.m.",
        "The Duels: two qualifying races (FS1)"
      ],
      [
        "Fri, Feb 19",
        "7:30 p.m.",
        "Truck Series: Fresh From Florida 250 (FOX)"
      ],
      [
        "Sat, Feb 20",
        "Noon",
        "ARCA Menards Series race (FOX)"
      ],
      [
        "Sat, Feb 20",
        "5:30 p.m.",
        "O'Reilly Series: United Rentals 300 (The CW)"
      ],
      [
        "Sun, Feb 21",
        "2:30 p.m.",
        "The Daytona 500 (FOX)"
      ]
    ],
    "entryIntro": "The field is capped at 22: 21 drivers who are eligible now, plus one Dodge driver who hasn't been named. It's the first Clash on the Daytona oval since 2020.",
    "entryTitle": "Who can race in the Clash",
    "entryUnit": "drivers",
    "entries": [
      [
        "Eligible drivers",
        "They won a race or a pole in 2026, or they're a past Daytona 500 winner or Cup champion who raced full time in 2026.",
        [
          [
            "",
            "Christopher Bell",
            "",
            "Race and pole winner"
          ],
          [
            "",
            "Ryan Blaney",
            "",
            "Race and pole winner, past champion"
          ],
          [
            "",
            "Chase Briscoe",
            "",
            "Race and pole winner"
          ],
          [
            "",
            "William Byron",
            "",
            "Race winner, past Daytona 500 winner"
          ],
          [
            "",
            "Ross Chastain",
            "",
            "Pole winner"
          ],
          [
            "",
            "Austin Cindric",
            "",
            "Past Daytona 500 winner"
          ],
          [
            "",
            "Austin Dillon",
            "",
            "Past Daytona 500 winner"
          ],
          [
            "",
            "Chase Elliott",
            "",
            "Race winner, past champion"
          ],
          [
            "",
            "Ty Gibbs",
            "",
            "Race and pole winner"
          ],
          [
            "",
            "Denny Hamlin",
            "",
            "Race and pole winner, past Daytona 500 winner"
          ],
          [
            "",
            "Corey Heim",
            "",
            "Race winner"
          ],
          [
            "",
            "Carson Hocevar",
            "",
            "Race and pole winner"
          ],
          [
            "",
            "Brad Keselowski",
            "",
            "Past champion"
          ],
          [
            "",
            "Kyle Larson",
            "",
            "Race winner, past champion"
          ],
          [
            "",
            "Joey Logano",
            "",
            "Race and pole winner, past champion, past Daytona 500 winner"
          ],
          [
            "",
            "Michael McDowell",
            "",
            "Past Daytona 500 winner"
          ],
          [
            "",
            "Ryan Preece",
            "",
            "Race winner"
          ],
          [
            "",
            "Tyler Reddick",
            "",
            "Race and pole winner, past Daytona 500 winner"
          ],
          [
            "",
            "Ricky Stenhouse Jr.",
            "",
            "Past Daytona 500 winner"
          ],
          [
            "",
            "Daniel Suárez",
            "",
            "Race winner"
          ],
          [
            "",
            "Shane van Gisbergen",
            "",
            "Race and pole winner"
          ]
        ]
      ]
    ],
    "entryNote": "Being eligible doesn't mean a driver has entered.",
    "extra": [
      [
        "How the Clash works",
        [
          "70 laps under the lights on the 2.5-mile oval, with no championship points.",
          "A caution on lap 30, when every car has to stop for four tires.",
          "Qualifying includes a pit stop: one flying lap, then four tires and a simulated fuel stop against the clock.",
          "Dodge gets one guaranteed spot as it returns to the Cup Series."
        ]
      ]
    ],
    "going": [
      [
        "Getting there and parking",
        [
          "The speedway is on International Speedway Boulevard, right next to Daytona Beach airport (DAB). Orlando (MCO) is about an hour away.",
          "Which lots are free changes by event, so check the track's parking page before race day."
        ]
      ],
      [
        "Camping",
        [
          "Every campground at the track is sold out for February 13–21. Each has a waitlist on the camping page."
        ]
      ],
      [
        "What to bring",
        [
          "Up to two bags per person, 18 x 18 x 14 inches each, plus one soft cooler up to 14 x 14 x 14 inches.",
          "Food and drinks are fine. No glass and no hard coolers.",
          "A poncho, sunscreen and ear protection.",
          "Leave at home: umbrellas, folding chairs, selfie sticks and drones."
        ]
      ]
    ],
    "faq": [
      [
        "What time does",
        "What time does the 2027 Clash at Daytona start?",
        "Saturday, February 13, 2027 at 8 p.m. Eastern, which is 7 p.m. Central, 6 p.m. Mountain and 5 p.m. Pacific."
      ],
      [
        "How can I watch",
        "What channel is the 2027 Clash on?",
        "FS1."
      ],
      [
        "Is ",
        "Can I watch the Clash for free?",
        "Not with an antenna. It's on FS1, which needs cable or a live TV streaming service."
      ],
      [
        null,
        "How many laps is the 2027 Clash?",
        "70 laps, with a caution on lap 30 that includes a mandatory four-tire stop."
      ],
      [
        null,
        "Does the Clash count for points?",
        "No. It's an exhibition race. The points season starts with the Daytona 500 on February 21."
      ]
    ],
    "src": [
      [
        "NASCAR Speedweeks schedule",
        "https://www.nascar.com/news-media/2026/12/10/nascar-reveals-initial-on-track-schedule-for-2027-daytona-speedweeks/"
      ],
      [
        "NASCAR Clash format",
        "https://www.nascar.com/news-media/2026/11/18/nascar-announces-format-eligibility-requirements-for-2027-clash-at-daytona/"
      ],
      [
        "camping",
        "https://www.daytonainternationalspeedway.com/speedweeks-camping/"
      ],
      [
        "parking",
        "https://www.daytonainternationalspeedway.com/directions-and-parking/"
      ],
      [
        "track FAQ",
        "https://www.daytonainternationalspeedway.com/faq/"
      ]
    ]
  },
};
