/* Studiofy — sample content (stand-in for a CMS).
   Story copy comes from the Figma content page. Sample content, written to read like the real thing:
   confirm each studio's lines, names, dates and numbers before publishing. Edit here and every page updates. */
window.SF = (function () {
  // Set to true once real images are in assets/cases/ (see README): <slug>.jpg for the card and hero,
  // and <slug>-1.jpg, -2.jpg, -3.jpg for the three "what we made" images.
  const useCaseImages = true;
  const disciplines = ["Research", "Experience design", "Visual & brand", "Design systems", "Content design", "Motion & prototyping", "Accessibility", "Service design", "Design technology"];

  const studios = [
    { slug: "mumbai", n: 1, name: "Mumbai", count: 40, line: "Deadlines are a sport here.", words: ["Bold.", "Quick.", "Loud."], motif: "dots",
      what: "Mumbai leads brand, content and visual design, and the work that has to land by Friday. If a launch needs a new look, new words and a hundred assets by the weekend, it starts here.", caps: ["Visual & brand", "Content design"], industries: ["Life sciences", "Media"],
      lead: { name: "Studio lead", role: "Mumbai studio", line: "We move fast because we sweat the details early." },
      rituals: [["Friday show-and-tell on the terrace.", "Everyone shows one thing, finished or not."], ["Vada pav on launch days.", "Ship it first, then eat."], ["The monsoon crit.", "Work gets pinned up while it pours outside."]],
      checkpoints: [["2019", "The first brand sprint", "Five designers, one deadline and one very long weekend."], ["2022", "The content studio forms", "Writers sat next to designers for the first time."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["260", "projects"], ["45", "clients"], ["1,800", "hours of research"], ["12", "design systems"]],
      where: "Lower Parel, Mumbai", drop: "Mon–Thu, 11 am to 5 pm", ask: "the studio lead", mapQ: "Mumbai" },
    { slug: "pune", n: 2, name: "Pune", count: 55, line: "Rain, research and a lot of chai.", words: ["Curious.", "Patient.", "Precise."], motif: "rain",
      what: "Pune leads research and design systems for banking, insurance and life sciences. If a project needs 40 interviews in three languages, it usually starts here.", caps: ["Research", "Design systems"], industries: ["Banking", "Insurance", "Life sciences"],
      lead: { name: "Studio lead", role: "Pune studio", line: "Good research is mostly listening, and a little chai." },
      rituals: [["Monday stand-up over poha.", "Everyone, one table, ten minutes."], ["Friday crit.", "Anyone can question anyone's work, kindly."], ["A monsoon trek to Sinhagad every July.", "The whole studio, rain jackets on."]],
      checkpoints: [["2018", "The first team", "A handful of designers and one very big whiteboard."], ["2020", "The first design system", "Fourteen shades of blue became one."], ["2022", "The research lab opens", "Two rooms, one-way glass, endless tea."], ["2024", "Crossed 50 people", "The long table got longer."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["220", "projects"], ["40", "clients"], ["4,000", "hours of research"], ["30", "design systems"]],
      where: "Hinjewadi, Pune", drop: "Tue–Thu, 11 am to 5 pm", ask: "the studio lead", mapQ: "Pune" },
    { slug: "hyderabad", n: 3, name: "Hyderabad", count: 35, line: "Host city of the Summit.", words: ["Warm.", "Generous.", "Steady."], motif: "dots",
      what: "Hyderabad leads service design and accessibility for public sector and healthcare, and hosts the Experience Summit. If a service has to work for everyone, in more than one language, it starts here.", caps: ["Service design", "Accessibility"], industries: ["Public sector", "Healthcare"],
      lead: { name: "Studio lead", role: "Hyderabad studio", line: "A service is only good when the last person in the queue can use it." },
      rituals: [["Biryani Fridays.", "One table, one big pot, no laptops."], ["Accessibility walk-throughs.", "Every new screen is tried with a screen reader before it ships."], ["The language lab.", "Telugu, Hindi and English tested side by side."]],
      checkpoints: [["2019", "The service design team", "Journeys drawn on the floor with masking tape."], ["2022", "The accessibility lab", "Screen readers, switch devices and a lot of patience."], ["Next", "Hosting the Experience Summit", "End of January."]],
      stats: [["150", "projects"], ["30", "clients"], ["2,100", "hours of research"], ["9", "design systems"]],
      where: "HITEC City, Hyderabad", drop: "Wed–Fri, 11 am to 5 pm", ask: "the studio lead", mapQ: "Hyderabad" },
    { slug: "bengaluru", n: 4, name: "Bengaluru", count: 50, line: "Product minds, filter coffee.", words: ["Fast.", "Technical.", "Playful."], motif: "dots",
      what: "Bengaluru leads product design, platforms and the screens people use all day. If a team ships every week and needs design that keeps pace, it starts here.", caps: ["Experience design", "Design technology"], industries: ["Banking", "Technology"],
      lead: { name: "Studio lead", role: "Bengaluru studio", line: "The best design here ships on a Tuesday and gets better by Friday." },
      rituals: [["Filter coffee at four.", "The whole floor, one tray, ten minutes off the screen."], ["Demo Thursdays.", "Designers and engineers show what shipped, side by side."], ["The hack night.", "Once a quarter, build the idea nobody asked for."]],
      checkpoints: [["2018", "The first product squad", "Designers sat inside an engineering team for the first time."], ["2021", "The platform team", "One set of shared parts for every product."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["190", "projects"], ["38", "clients"], ["2,400", "hours of research"], ["18", "design systems"]],
      where: "Whitefield, Bengaluru", drop: "Tue–Thu, 11 am to 5 pm", ask: "the studio lead", mapQ: "Bengaluru" },
    { slug: "chennai", n: 5, name: "Chennai", count: 25, line: "Quiet rooms and very good ideas.", words: ["Calm.", "Careful.", "Kind."], motif: "dots",
      what: "Chennai leads design research and information design for banking and manufacturing. If the problem is hard to see, it usually starts here.", caps: ["Research", "Content design"], industries: ["Banking", "Manufacturing"],
      lead: { name: "Studio lead", role: "Chennai studio", line: "Slow down for the first week and the rest goes faster." },
      rituals: [["Morning filter kaapi.", "The first twenty minutes are for talking about anything but work."], ["The reading wall.", "Pin a paper, a book or a poster, and everyone adds a note."], ["Sunday sketch walks.", "Notebooks, the beach, no phones."]],
      checkpoints: [["2020", "The research room", "A sofa, a one-way mirror and endless coffee."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["90", "projects"], ["22", "clients"], ["1,500", "hours of research"], ["6", "design systems"]],
      where: "OMR, Chennai", drop: "Wed–Fri, 11 am to 4 pm", ask: "the studio lead", mapQ: "Chennai" },
    { slug: "kolkata", n: 6, name: "Kolkata", count: 15, line: "Adda, art and the long conversation.", words: ["Thoughtful.", "Artful.", "Unhurried."], motif: "dots",
      what: "Kolkata leads illustration, motion and storytelling. If an idea needs to be felt before it is understood, it usually starts here.", caps: ["Motion & prototyping", "Visual & brand"], industries: ["Media", "Education"],
      lead: { name: "Studio lead", role: "Kolkata studio", line: "Give the idea time to be talked about, and it comes back better." },
      rituals: [["Adda on Fridays.", "Chairs in a circle, no agenda, plenty of tea."], ["The sketchbook swap.", "Trade books, steal ideas, give them back."], ["Pujo in the studio.", "Lights, music and a very long lunch."]],
      checkpoints: [["2021", "The motion corner", "A small desk, a big screen and a lot of storyboards."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["60", "projects"], ["15", "clients"], ["900", "hours of research"], ["3", "design systems"]],
      where: "Salt Lake, Kolkata", drop: "Tue–Thu, 11 am to 5 pm", ask: "the studio lead", mapQ: "Kolkata" },
    { slug: "gurugram", n: 7, name: "Gurugram", count: 20, line: "Early starts and very big whiteboards.", words: ["Early.", "Organised.", "Ambitious."], motif: "dots",
      what: "Gurugram leads design for enterprise platforms and large transformations. If a programme has twenty teams and one deadline, it starts here.", caps: ["Design systems", "Experience design"], industries: ["Technology", "Telecom"],
      lead: { name: "Studio lead", role: "Gurugram studio", line: "Get everyone looking at the same board, and the argument is half over." },
      rituals: [["The 8 am whiteboard.", "The whole day planned on one board before it starts."], ["Team lunch on the 15th.", "Everyone, one long table."], ["The wall of wins.", "Every shipped thing gets a sticky note."]],
      checkpoints: [["2020", "The first enterprise programme", "Twelve teams, one board and one very big wall."], ["Next", "On the road to the Summit", "Hyderabad, end of January."]],
      stats: [["110", "projects"], ["26", "clients"], ["1,300", "hours of research"], ["10", "design systems"]],
      where: "Cyber City, Gurugram", drop: "Mon–Wed, 11 am to 5 pm", ask: "the studio lead", mapQ: "Gurugram" }
  ];

  const cases = [
    { slug: "the-claim-that-settles-itself", title: "The claim that settles itself.", industry: "Insurance", studio: "pune", client: "A leading insurer", caps: ["Research", "Experience design"], weeks: 14, team: "Researcher, 2 designers, content designer",
      line: "Claims took 11 days and six phone calls. We rebuilt the journey around the moment of loss, not the policy number. Now 7 in 10 claims settle within 48 hours.", pal: ["#1b3a2f", "#c6f31e", "#f3f2ea", "#0b0b0a"],
      brief: "They asked for a new app.", found: "Nobody needed an app. They needed one fewer phone call.",
      made: [["Start from the loss, not the policy.", "The journey opens with what happened, in plain words, and asks for the policy number last."], ["One thread, no repeats.", "Every document, photo and call note lives in one place the customer and the adjuster both see."], ["Status that says what is next.", "Not 'in progress'. 'We need one photo of the bumper by Thursday.'"]],
      numbers: [["11 days", "48 hours", "Time to settle"], ["6 calls", "1", "Calls per claim"], ["7 in 10", "", "Claims settled within 48 hours"]],
      quote: ["They asked what the customer needs on the worst day of their year. Nobody had asked us that before.", "Head of Claims, a leading insurer"] },
    { slug: "47-screens-became-9", title: "47 screens became 9.", industry: "Banking", studio: "bengaluru", client: "A private bank", caps: ["Experience design", "Content design"], weeks: 12, team: "3 designers, content designer, design technologist",
      line: "An onboarding flow built over ten years, rebuilt in twelve weeks. Same checks, a third of the questions. Drop-off fell 38%.", pal: ["#101a2e", "#7aa7ff", "#f3f2ea", "#c6f31e"],
      brief: "They asked us to make onboarding faster.", found: "The flow wasn't slow. It was asking things the bank already knew.",
      made: [["Ask once.", "Every question was traced back to a rule. Forty percent were already answered somewhere else."], ["Say why, in one line.", "Each remaining question explains why it is asked, in the customer's words."], ["Save and return.", "Leave at screen five, come back from your phone at screen five."]],
      numbers: [["47", "9", "Screens"], ["10 years", "12 weeks", "Time to rebuild"], ["−38%", "", "Drop-off"]],
      quote: ["We thought onboarding was slow. It was asking us things we already knew. They showed us the numbers.", "Head of Digital, a private bank"] },
    { slug: "one-system-fourteen-products", title: "One system. Fourteen products.", industry: "Life sciences", studio: "mumbai", client: "A global pharma company", caps: ["Design systems"], weeks: 26, team: "Design system lead, 4 designers, 3 design technologists",
      line: "Fourteen product teams, fourteen shades of blue. One design system later, new screens ship in days, not sprints: 3.2× faster.", pal: ["#0a2830", "#33f0ff", "#f3f2ea", "#c6f31e"],
      brief: "They asked for a style guide.", found: "A style guide would have been the fifteenth opinion. They needed one set of parts.",
      made: [["One set of parts.", "Components built once in code and in Figma, owned by one team, used by fourteen."], ["Rules that travel.", "Accessibility checks and content rules ship inside every component."], ["A front door for teams.", "Docs that answer 'which one do I use?' in under a minute."]],
      numbers: [["14 shades", "1", "Of blue"], ["3.2×", "", "Faster to ship a new screen"], ["14", "", "Products on one system"]],
      quote: ["Fourteen teams, one set of parts. The first week felt strange. By week six nobody wanted the old way.", "Head of Product Design, a global pharma company"] },
    { slug: "a-form-nobody-fears", title: "A form nobody fears.", industry: "Public sector", studio: "hyderabad", client: "A state department", caps: ["Service design", "Accessibility"], weeks: 10, team: "Service designer, 2 designers, accessibility lead, translator",
      line: "A 22-page form people dreaded, turned into a short conversation in two languages. Completion went from 41% to 83%.", pal: ["#3a1a0b", "#ffb347", "#f3f2ea", "#c6f31e"],
      brief: "They asked us to put the form online.", found: "Putting it online would just move the fear to a screen.",
      made: [["A conversation, not a form.", "One question per screen, in the language the person picks first."], ["Built for every user.", "Checked against WCAG and tested with screen reader users, not guessed."], ["Help in the room.", "A paper version and a counter script, so the front desk matches the screen."]],
      numbers: [["22 pages", "1 conversation", "The form"], ["41%", "83%", "Completion"], ["2", "", "Languages at launch"]],
      quote: ["My mother filled it in without calling me. That was the whole brief.", "Director of Citizen Services, a state department"] }
  ];

  /* Each case study is shown in the design system of its own project (css/case.css). `skin` picks the look; `ds` is what the "design system" section prints;
     `problem` and `solution` are the two statements the page opens on (cut from the case's own summary line, nothing new). SAMPLE systems until each project sends its real one.
     `viz` draws the three numbers of the case, in order: bars are to scale (hours, weeks, counts or percent on both sides). */
  const caseSkins = {
    "the-claim-that-settles-itself": { viz: [["bars", 264, 48], ["bars", 6, 1], ["ring", 70]], skin: "calm", problem: "Claims took 11 days and six phone calls.", solution: "We rebuilt the journey around the moment of loss, not the policy number.",
      ds: { name: "Calm", type: ["Fraunces", "A soft serif for headings, so the worst day of the year reads gently."], colors: [["Moss", "#1F5A45"], ["Paper", "#F4EFE6"], ["Ember", "#E8743B"], ["Ink", "#17251F"]], shape: "Corners of 30. Pills for every action." } },
    "47-screens-became-9": { viz: [["bars", 47, 9], ["bars", 520, 12], ["ring", 38]], skin: "grid", problem: "An onboarding flow built over ten years: 47 screens.", solution: "Same checks, a third of the questions. Nine screens.",
      ds: { name: "Ledger", type: ["Space Grotesk + Plex Mono", "A grotesk for the words, a mono for every number and label."], colors: [["Signal", "#4D7CFF"], ["Midnight", "#080D1C"], ["Go", "#B8FF5C"], ["Frost", "#EAF0FF"]], shape: "Corners of 3. Everything sits on a 72 grid." } },
    "one-system-fourteen-products": { viz: [["bars", 14, 1], ["bars", 1, 3.2, "1×", "3.2×"], ["dots", 14]], skin: "spec", problem: "Fourteen product teams, fourteen shades of blue.", solution: "One set of parts, built once in code and in Figma, used by fourteen teams.",
      ds: { name: "One", type: ["IBM Plex Sans", "One humanist sans, two weights, for fourteen products."], colors: [["Teal", "#00A7B5"], ["White", "#FFFFFF"], ["Amber", "#FFC83D"], ["Deep", "#0A2830"]], shape: "Corners of 12. Pills for tags only." } },
    "a-form-nobody-fears": { viz: [["bars", 22, 1], ["bars", 41, 83], ["dots", 2]], skin: "", problem: "A 22-page form people dreaded.", solution: "A short conversation, in two languages.",
      ds: { name: "Studio", type: ["Helvetica Neue", "The studio's own type, bold and tight."], colors: [["Lime", "#C6F31E"], ["Ink", "#0B0B0A"], ["Cyan", "#33F0FF"], ["Paper", "#F3F2EA"]], shape: "Corners of 20. Pills for actions." } }
  };
  cases.forEach(c => Object.assign(c, caseSkins[c.slug] || {}));

  const posts = [
    { slug: "why-we-stopped-designing-dashboards-first", type: "Article", date: "12 November 2026", studio: "pune", title: "Why we stopped designing dashboards first.", dek: "Start with the decision someone has to make on Monday morning. The dashboard comes last.", author: "Studio lead, Pune", read: "6 min read" },
    { slug: "pune-research-lab", type: "News", date: "29 October 2026", studio: "pune", title: "Pune studio opens its research lab.", dek: "Two rooms, one-way glass and a lot of tea. The lab is open to every studio.", author: "", read: "" },
    { slug: "12000-hours", type: "Article", date: "15 September 2026", studio: "bengaluru", title: "What 12,000 hours of user research taught us.", dek: "Five things we stopped doing, and one we started.", author: "Design lead, Bengaluru", read: "8 min read" },
    { slug: "summit", type: "Event", date: "End of January", studio: "hyderabad", title: "Experience Summit, Hyderabad.", dek: "Every studio. One floor. Two days of talks, crits and work on the wall.", author: "", read: "" },
    { slug: "recognition-1", type: "Recognition", date: "7 October 2026", studio: "mumbai", title: "One design system now serves fourteen product teams.", dek: "The Mumbai studio's system is the reference for how new screens get built, and other studios are adopting it.", author: "", read: "" }
  ];

  const capabilities = [
    ["Research & Strategy", "We talk to the people who'll use it before anyone opens a design tool.", "the-claim-that-settles-itself", "assets/photos/who-3.jpg", "A team at a whiteboard covered in sticky notes during a research workshop"],
    ["Experience design", "Journeys, flows and screens that make complex work feel simple.", "47-screens-became-9", "assets/cases/47-screens-became-9-2.jpg", "A hand sketching a screen flow with a pencil on paper"],
    ["Visual & brand", "Interfaces and identities people remember for the right reasons.", "one-system-fourteen-products", "assets/cases/one-system-fourteen-products-1.jpg", "Colour swatches, a laptop and a drawing tablet on a designer's desk"],
    ["Design systems", "One set of parts, so every team ships faster and looks like one company.", "one-system-fourteen-products", "assets/cases/one-system-fourteen-products-2.jpg", "A wall of component cards being arranged into one system"],
    ["Content design", "Words that do work: clear labels, kind errors, honest buttons.", "47-screens-became-9", "assets/cases/a-form-nobody-fears-1.jpg", "Someone writing in a notebook, drafting words for an interface"],
    ["Motion & prototyping", "We show how it moves before anyone builds it.", "the-claim-that-settles-itself", "assets/cases/the-claim-that-settles-itself-3.jpg", "A phone showing an app prototype on screen"],
    ["Accessibility", "Built for every user. Checked against WCAG, not guessed.", "a-form-nobody-fears", "assets/photos/who-1.jpg", "A diverse group of colleagues reviewing a design together on a laptop"],
    ["Service design", "The parts of the experience no screen can fix alone.", "a-form-nobody-fears", "assets/cases/a-form-nobody-fears-2.jpg", "A handshake between a service provider and a customer"]
  ];

  /* Capability specs: what you get, how long. Sample copy, to be confirmed by the studio. Studios are worked out from each studio's focus areas. */
  const capSpecs = [
    ["A research plan, interview insights, the one problem to solve and how we will measure it", "2 to 4 weeks"],
    ["Journeys, flows and tested prototypes, with hand-off files the team can build from", "6 to 12 weeks"],
    ["A visual language, a UI kit and guidelines for the brand inside the product", "4 to 8 weeks"],
    ["Components in code and in Figma, documentation and a way to run it", "12 to 26 weeks"],
    ["A content model, interface writing and a library of errors, empty states and buttons", "3 to 6 weeks"],
    ["Interactive prototypes, motion specs and demos ready for user testing", "2 to 5 weeks"],
    ["A WCAG audit, a fix-it plan and testing with assistive technology", "2 to 6 weeks"],
    ["A service blueprint, journey maps and a pilot plan for the parts no screen can fix", "6 to 10 weeks"]
  ];

  /* Quote cards. Sample lines and [bracketed] names stand in for real, approved client quotes. */
  const voices = [
    { project: "The claim that settles itself", industry: "Insurance", tone: "lime", quote: "They asked what the customer needs on the worst day of their year. Nobody had asked us that before.", who: "Head of Claims, a leading insurer" },
    { project: "47 screens became 9", industry: "Banking", tone: "paper", quote: "We thought onboarding was slow. It was asking us things we already knew. They showed us the numbers.", who: "Head of Digital, a private bank" },
    { project: "One system. Fourteen products.", industry: "Life sciences", tone: "pink", quote: "Fourteen teams, one set of parts. The first week felt strange. By week six nobody wanted the old way.", who: "Head of Product Design, a global pharma company" },
    { project: "A form nobody fears", industry: "Public sector", tone: "ink", quote: "My mother filled it in without calling me. That was the whole brief.", who: "Director of Citizen Services, a state department" },
    { project: "Friday crit", industry: "Inside the studio", tone: "lime", quote: "Anyone can question anyone's work, kindly. That is why the work is good.", who: "A design lead, Studiofy" }
  ];

  const moves = [
    ["Listen", "Research with the people who will use it, before anyone opens a design tool."],
    ["Frame", "Agree on the one problem worth solving, and the number that will prove it."],
    ["Make", "Design, prototype, test. Repeat until the number moves."],
    ["Prove", "Measure what changed and write it down, so the next project starts from here."]
  ];

  /* The numbers the site tells, in ONE place: the home page ("The studio, counted") and About ("at a glance") both read from here, so they cannot drift apart.
     Sources (content prototype, 16 Dec 2026): designers from the USI Design 2025 deck (it says 247+; the site rounds to the 250+ used on the home page);
     engagements and brands from the "Twelve years of the studio" page; proposals and industries from DDHub Client Proposals, 15 Dec 2026; cities and 2013 from the Studio deck. */
  /* 2026 figures supplied on 16 Dec: 416,219 hours billed by designers, 160 unique clients (these replace "100+ brands served" and the second "7"). */
  const stats = [["250+", "designers"], ["416,219", "hours billed by designers in 2026"], ["268", "client proposals"], ["200+", "active engagements"], ["160", "clients in 2026"], ["14", "industries"], ["7", "studios, one team"], ["6", "design skills"]];
  const glance = [["250+", "designers", "lime"], ["160", "clients in 2026", "cyan"], ["200+", "active engagements", "ink"], ["416,219", "hours billed by designers in 2026", "line"], ["14", "industries", "cyan"], ["268", "client proposals", "lime"], ["7", "studios, seven identities", "line"], ["2013", "the year we started", "paper"]];

  // The six pillars (from the pillars board, Dec 2026): [name, the business concern it answers, what it does for the business]
const pillars = [   // the same six as the service catalogue, in the same order: [name, the business concern, the business so-what]
    ["Uncover value through human insight", "Are we committing money and effort to the right problem?", "Improve the investment decision"],
    ["Make the future tangible", "How do I open a conversation beyond the work we already do?", "Create a broader opportunity"],
    ["Connect the experience across the enterprise", "We have a platform plan. What will each phase change for the business?", "Prioritise the transformation"],
    ["Design the human role in AI", "How do we improve service without continually adding effort and cost?", "Improve service economics"],
    ["Make experience quality measurable", "The demo looks good. Where will people struggle when it is used?", "Find and prioritise gaps in use"],
    ["Scale the experience advantage", "Will the solution work in practice without costly changes later?", "Protect delivery margin and value"]
  ];
  const summit = { state: "before", city: "Hyderabad", when: "29–30 January 2027", line: "250 designers, every studio, two days of talks, crits and work on the wall." };

  const recognition = [["2026", "Experience Summit: the first event with every studio on one floor", "Hyderabad"], ["2025", "Talk: Designing a claim around the moment of loss", "Pune studio"], ["2025", "Workshop: Research in three languages, open to every studio", "Pune research lab"], ["2024", "One design system shared by fourteen product teams", "Mumbai studio"]];

  // Studio logos (black artwork, shown white on the dark cards). Kolkata has none yet: its name is shown instead.
  const logos = { mumbai: "assets/studio-logos/khopchaa-k.png", pune: "assets/studio-logos/wada-k.png", bengaluru: "assets/studio-logos/namma-studio-k.png", hyderabad: "assets/studio-logos/m-k.png", chennai: "assets/studio-logos/madras-studio-k.png", gurugram: "assets/studio-logos/chaupaal-k.png", kolkata: "assets/studio-logos/kolkata-k.png" };
  /* Leadership on the home page: eight people. Names are invented placeholders until the real ones are supplied; roles and places are stand-ins too
     (1 Creative Fellow, 2 and 3 Group Creative Directors, 4 to 8 Creative Directors). `studio` is the slug of the studio the person is based in. */
  const leaders = [
    { name: "Arjun Mehta", role: "Creative Fellow", studio: "mumbai" },
    { name: "Ananya Rao", role: "Group Creative Director", studio: "pune" },
    { name: "Rohan Kulkarni", role: "Group Creative Director", studio: "hyderabad" },
    { name: "Meera Iyer", role: "Creative Director", studio: "bengaluru" },
    { name: "Vikram Nair", role: "Creative Director", studio: "chennai" },
    { name: "Kavya Banerjee", role: "Creative Director", studio: "kolkata" },
    { name: "Sameer Khanna", role: "Creative Director", studio: "gurugram" },
    { name: "Nikhil Desai", role: "Creative Director", studio: "mumbai" }
  ];
  return { glance, pillars, logos, leaders, useCaseImages, disciplines, studios, cases, posts, capabilities, capSpecs, voices, moves, stats, summit, recognition };
})();
