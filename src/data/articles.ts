import type { Article, NewsCategory } from '../types/editorial';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Top Stories',
  'India',
  'World',
  'Business',
  'Technology',
  'Science',
  'Politics',
  'Entertainment',
  'Sports',
  'Lifestyle',
  'Opinion',
];

export const TRENDING_TOPICS = [
  'Civic Architecture',
  'Ocean Observatories',
  'Slow Craft Economy',
  'Public Rail Grids',
  'Independent Print',
  'Battery Metallurgy',
  'Coastal Resilience',
  'Typography & Reading',
];

const IMG_ARCH = '/src/assets/images/editorial_architecture_lead_1796567766930.jpg';
const IMG_OCEAN = '/src/assets/images/editorial_ocean_science_1796567768634.jpg';
const IMG_CRAFT = '/src/assets/images/editorial_craft_atelier_1796567769632.jpg';
const IMG_SPIRAL = '/src/assets/images/magazine_cover_monograph_1796567769613.jpg';
const IMG_HIMACHAL = '/src/assets/images/magazine_cover_meridian_1796567770866.jpg';
const IMG_STILL = '/src/assets/images/magazine_cover_atelier_1796567771492.jpg';

export const SAMPLE_ARTICLES: Article[] = [
  {
    id: 'quiet-monuments-civic-stone',
    headline: 'The Quiet Return of Limestone, Timber, and Shade in Public Civic Architecture',
    subtitle:
      'Across warm-climate cities from Ahmedabad to Valencia, architects are retiring sealed glass towers in favor of passive thermal courtyards designed to endure a century.',
    summary:
      'A long-form architectural report examining how load-bearing stone, shaded colonnades, and cross-ventilated courtyards are redefining low-energy public museums and libraries.',
    category: 'World',
    secondaryCategories: ['Lifestyle', 'Science'],
    format: 'longform',
    featuredTier: 'lead',
    author: {
      id: 'meera-kulkarni',
      name: 'Meera Kulkarni',
      role: 'Architecture & Urbanism Correspondent',
      location: 'Mumbai & Lisbon',
      bio: 'Covers civic infrastructure, material history, and passive urban design across South Asia and Europe.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-06T06:00:00Z',
    updatedAt: '2026-12-06T09:15:00Z',
    readingMinutes: 9,
    heroImage: IMG_ARCH,
    heroCaption:
      'Fig. 1 — Late afternoon sun tracing structural bays across a limestone and cedar civic courtyard.',
    heroCredit: 'Editorial Study Plate · Folio Archive',
    visualAccent: 'stone',
    sourceAttribution: 'The Folio Editorial Demonstration Desk (Sample Feature)',
    originalSourceUrl: 'https://example.org/folio/quiet-monuments-civic-stone',
    isSampleContent: true,
    trendingRank: 1,
    editorsPick: true,
    tags: ['Architecture', 'Climate Design', 'Public Space', 'Limestone', 'Urbanism'],
    relatedIds: ['deep-drift-ocean-observatory', 'stoneware-economy-atelier', 'slow-reading-manifesto'],
    body: [
      {
        type: 'paragraph',
        text: 'Walk into a newly opened municipal library in western India at three o’clock in May and the first sensation is not the hum of a chiller plant, nor the sudden shock of refrigerated air. It is the dry, mineral coolness of forty-centimeter dressed sandstone absorbing the afternoon glare before it ever reaches the reading tables.',
      },
      {
        type: 'paragraph',
        text: 'For nearly four decades, civic ambition was measured in curtain walls—expanses of double-glazed glass imported from temperate design playbooks and strapped onto concrete frames regardless of latitude. The energy cost of keeping those buildings habitable grew quietly alongside summer peak loads. Now, a generation of structural engineers and public commissioners is rewriting the specification from the quarry up.',
      },
      {
        type: 'subheading',
        text: 'I. Thermal Mass as a Civic Instrument',
      },
      {
        type: 'paragraph',
        text: 'Unlike mechanical systems that depreciate within fifteen years, thick masonry and recessed colonnades perform their thermal work silently for generations. By shifting structural budgets away from short-lived façade cladding and back into deep overhangs, shaded plinths, and operable timber shutters, recent cultural commissions have cut annual cooling demand by more than half.',
      },
      {
        type: 'pullquote',
        text: '“A building should know where the sun rises without consulting a thermostat. Shade is the oldest public utility we possess.”',
        attribution: 'Prof. Arvind Deshmukh, Structural Design Colloquium (Illustrative Commentary)',
      },
      {
        type: 'chart',
        chartTitle: 'Operational Cooling Load by Envelope Typology',
        chartSubtitle: 'Illustrative benchmark (kWh / m² per year) across warm semi-arid civic libraries',
        items: [
          { label: 'Sealed Curtain-Wall Glass', detail: 'High solar gain, continuous mechanical cooling', value: 148, unit: 'kWh/m²' },
          { label: 'Composite Facade + Louvers', detail: 'External shading with hybrid air handling', value: 84, unit: 'kWh/m²' },
          { label: 'Load-Bearing Stone & Courtyard', detail: 'Night-flush ventilation + high thermal mass', value: 46, unit: 'kWh/m²' },
        ],
      },
      {
        type: 'subheading',
        text: 'II. The Acoustic Rhythm of Open Arcades',
      },
      {
        type: 'paragraph',
        text: 'There is a social consequence to replacing sealed lobbies with porous stone arcades. Citizens linger in the threshold between street and gallery. Rain becomes audible rather than sealed behind triple glazing; footsteps echo softly across travertine paving; daylight shifts hourly across reading alcoves so visitors instinctively sense the passage of the afternoon.',
      },
      {
        type: 'image',
        imageUrl: IMG_SPIRAL,
        figureNumber: 'Fig. 2',
        caption: 'Helical cast stone stairways serve as natural thermal chimneys, drawing warm air upward toward rooftop oculi.',
        credit: 'Folio Architectural Monograph Study',
      },
      {
        type: 'paragraph',
        text: 'Procurement departments initially hesitated at the slower pace of quarried stone and seasoned timber joinery. Yet lifecycle audits tell a persuasive fiscal story: when maintenance cycles, façade replacement, and thirty-year electricity tariffs are tallied together, quiet vernacular modernism routinely outperforms glass-box construction by double-digit margins.',
      },
      {
        type: 'subheading',
        text: 'III. Designing for the Second Century',
      },
      {
        type: 'paragraph',
        text: 'Perhaps the most radical change is psychological. Architects working in this idiom no longer design solely for opening-day photographs. They specify limestone that darkens gracefully in monsoon rain, brass handrails polished by thousands of palms, and cedar soffits that smell faintly of resin after a summer shower. The measure of success is no longer novelty—it is permanence.',
      },
    ],
  },
  {
    id: 'deep-drift-ocean-observatory',
    headline: 'Listening Below the Thermocline: Inside the Autonomous Deep-Ocean Acoustics Network',
    subtitle:
      'Low-power benthic sensors and research vessels are mapping deep-sea current shifts with unprecedented fidelity across sub-polar basins.',
    summary:
      'An investigative science report following an autonomous ocean-monitoring mission mapping abyssal temperature gradients and acoustic corridors.',
    category: 'Science',
    secondaryCategories: ['Technology', 'World'],
    format: 'investigative',
    featuredTier: 'featured',
    author: {
      id: 'henrik-solberg',
      name: 'Henrik Solberg',
      role: 'Senior Science Writer',
      location: 'Bergen',
      bio: 'Reports on oceanography, atmospheric physics, and long-horizon environmental instrumentation.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-05T14:30:00Z',
    updatedAt: '2026-12-06T04:00:00Z',
    readingMinutes: 8,
    heroImage: IMG_OCEAN,
    heroCaption:
      'Fig. 1 — Research vessel navigating calm sub-polar dawn mist during acoustic mooring calibration.',
    heroCredit: 'Editorial Marine Plate · Folio Archive',
    visualAccent: 'slate',
    sourceAttribution: 'The Folio Science Desk (Sample Investigative Feature)',
    originalSourceUrl: 'https://example.org/folio/deep-drift-ocean-observatory',
    isSampleContent: true,
    trendingRank: 2,
    editorsPick: true,
    tags: ['Oceanography', 'Climate Science', 'Acoustics', 'Instrumentation'],
    relatedIds: ['quiet-monuments-civic-stone', 'grid-scale-sodium-cells'],
    body: [
      {
        type: 'paragraph',
        text: 'Four thousand meters below the grey swell of the northern Atlantic, sunlight vanishes entirely, yet the water column is never silent. Low-frequency pressure waves—generated by shifting ice shelves, abyssal currents, and distant storms—travel thousands of kilometers through the deep sound channel with negligible attenuation.',
      },
      {
        type: 'takeaways',
        chartTitle: 'Investigation Summary',
        items: [
          { label: 'Depth Range', detail: 'Moorings operate between 1,800m and 4,500m with five-year lithium-thionyl endurance.' },
          { label: 'Acoustic Precision', detail: 'Travel-time shifts of milliseconds reveal basin-wide warming trends of 0.01°C.' },
          { label: 'Open Telemetry', detail: 'Surfaced gliders relay compressed acoustic packets via low-earth satellite links every 14 days.' },
        ],
      },
      {
        type: 'subheading',
        text: 'Measuring Heat Through Sound Speed',
      },
      {
        type: 'paragraph',
        text: 'Because sound travels faster through warmer water, ocean physicists can treat an entire ocean basin as an acoustic thermometer. Instead of relying solely on sparse ship transects taken once a decade, autonomous gliders now surface on quiet schedules to upload continuous acoustic delay profiles.',
      },
      {
        type: 'pullquote',
        text: '“Satellites read the skin of the sea magnificently, but ninety percent of the planet’s thermal memory lives in the dark below.”',
        attribution: 'Dr. Clara Lindqvist, Acoustic Oceanography Lab (Illustrative Note)',
      },
      {
        type: 'paragraph',
        text: 'Deploying instrumentation in harsh sub-polar seas demands mechanical restraint over silicon complexity. Engineers aboard survey vessels favor titanium pressure housings, zero-moving-part buoyancy bladders, and ceramic hydrophones calibrated to survive pressures exceeding four hundred atmospheres.',
      },
    ],
  },
  {
    id: 'stoneware-economy-atelier',
    headline: 'The Economics of Small-Batch Permanence: How Independent Craft Studios Built Resilient Local Supply Chains',
    subtitle:
      'In an era of volatile global freight, regional ceramicists, weavers, and woodworkers are discovering that transparent provenance outperforms scale.',
    summary:
      'A business and design study of small workshops combining archival craft traditions with direct-to-collector subscription models.',
    category: 'Business',
    secondaryCategories: ['Lifestyle'],
    format: 'interview',
    featuredTier: 'featured',
    author: {
      id: 'ananya-rao',
      name: 'Ananya Rao',
      role: 'Business & Material Culture Editor',
      location: 'Bengaluru',
      bio: 'Writes about design-led manufacturing, independent studios, and sustainable trade economics.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-05T08:15:00Z',
    readingMinutes: 6,
    heroImage: IMG_CRAFT,
    heroCaption:
      'Fig. 1 — Throwing unglazed stoneware cylinders in a daylight-lit cooperative studio.',
    heroCredit: 'Editorial Craft Plate · Folio Archive',
    visualAccent: 'ochre',
    sourceAttribution: 'The Folio Business & Design Desk (Sample Interview)',
    originalSourceUrl: 'https://example.org/folio/stoneware-economy-atelier',
    isSampleContent: true,
    trendingRank: 3,
    editorsPick: true,
    tags: ['Craft Economy', 'Design', 'Small Business', 'Ceramics', 'Supply Chains'],
    relatedIds: ['quiet-monuments-civic-stone', 'slow-reading-manifesto'],
    body: [
      {
        type: 'paragraph',
        text: 'Inside a converted textile mill on the edge of Pune, twelve studio makers share a gas-reduction kiln, a clay pugmill, and an accounting cooperative. Their waitlist stretches seven months ahead—not through viral marketing, but through restaurants and households tired of disposable tableware.',
      },
      {
        type: 'subheading',
        text: 'A Conversation with Studio Founder Kavita Nair (Illustrative Dialogue)',
      },
      {
        type: 'interview-qa',
        speaker: 'Kavita Nair',
        question: 'Conventional business wisdom insists a workshop must scale volume to protect margins. Why did your studio cap annual output?',
        answer: 'Once you double kiln output blindly, you inherit warehousing, middlemen, and damaged breakage rates that erase the margin you chased. Capping output at four thousand vessels a year lets us source local river clay, price honestly, and know the name of every dining room using our plates.',
      },
      {
        type: 'interview-qa',
        speaker: 'Kavita Nair',
        question: 'How has direct digital patronage changed how apprentices learn?',
        answer: 'Previously, an apprentice waited five years to see whether their work resonated with buyers. Now, seasonal studio dispatches let patrons follow a firing cycle from raw clay wedging to final glaze testing. People value an object differently when they understand its calendar.',
      },
      {
        type: 'paragraph',
        text: 'Across regional craft guilds, similar cooperative models are quietly replacing solitary studio burnout with shared energy contracts, communal photography rooms, and collective export logistics.',
      },
    ],
  },
  {
    id: 'himachal-terraces-photo-essay',
    headline: 'Above the Cedar Line: A Visual Dispatch from the High Terraces of the Western Himalaya',
    subtitle:
      'Documenting dry-stone retaining walls, seasonal grazing paths, and traditional kath-kuni timber houses before winter snow closes the passes.',
    summary:
      'A serene documentary photo essay tracing mountain agriculture and vernacular stone architecture across terraced northern valleys.',
    category: 'India',
    secondaryCategories: ['Lifestyle', 'World'],
    format: 'photo-essay',
    featuredTier: 'visual',
    author: {
      id: 'rohan-dev',
      name: 'Rohan Dev',
      role: 'Documentary Photographer & Writer',
      location: 'Shimla & New Delhi',
      bio: 'Focuses on mountain ecology, vernacular architecture, and rural visual archives across northern India.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-04T11:00:00Z',
    readingMinutes: 5,
    heroImage: IMG_HIMACHAL,
    heroCaption:
      'Plate I — Morning cloud inversion parting over hand-built agricultural terraces and deodar ridges.',
    heroCredit: 'Meridian Documentary Series · Sample Plate',
    visualAccent: 'ochre',
    sourceAttribution: 'The Folio India Desk (Sample Photo Essay)',
    originalSourceUrl: 'https://example.org/folio/himachal-terraces-photo-essay',
    isSampleContent: true,
    trendingRank: 4,
    editorsPick: false,
    tags: ['India', 'Photography', 'Himalaya', 'Vernacular Architecture', 'Ecology'],
    relatedIds: ['quiet-monuments-civic-stone', 'rail-corridors-india'],
    body: [
      {
        type: 'paragraph',
        text: 'At dawn in early December, clouds settle into the river gorges like poured milk, leaving only the terraced ridges exposed to the first pale amber sun. Each contour band represents decades of dry-stone masonry stacked without mortar so monsoon meltwater drains through rather than washing the slope away.',
      },
      {
        type: 'image',
        imageUrl: IMG_STILL,
        figureNumber: 'Plate II',
        caption: 'Hand-woven raw wool textiles and carved local slate vessels prepared for winter household storage.',
        credit: 'Meridian Documentary Series',
      },
      {
        type: 'pullquote',
        text: '“Every stone wall in the hills is a slow conversation with gravity, rebuilt a meter at a time after each spring thaw.”',
        attribution: 'Field Journal Notes, Tirthan Valley Study',
      },
      {
        type: 'paragraph',
        text: 'Local conservation groups have begun cataloging these interlocking timber-and-stone construction methods—known regionally as kath-kuni—whose flexible joints have weathered seismic tremors far more gracefully than rigid reinforced slabs.',
      },
    ],
  },
  {
    id: 'rail-corridors-india',
    headline: 'Regional Electric Rail Corridors Are Reshaping Inter-City Commutes Across Western and Southern India',
    subtitle:
      'Faster semi-high-speed links and modernized station concourses are turning once-distant tier-two towns into daily cultural and economic neighbors.',
    summary:
      'An explainer examining electrified rail timetables, multimodal bus integration, and urban transit shifts across regional Indian corridors.',
    category: 'India',
    secondaryCategories: ['Business', 'Politics'],
    format: 'explainer',
    featuredTier: 'brief',
    author: {
      id: 'vikram-menon',
      name: 'Vikram Menon',
      role: 'Infrastructure & Policy Reporter',
      location: 'New Delhi',
      bio: 'Covers public transit, urban policy, and municipal financing across India.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-06T03:45:00Z',
    readingMinutes: 6,
    visualAccent: 'umber',
    sourceAttribution: 'The Folio India Policy Desk (Sample Explainer)',
    originalSourceUrl: 'https://example.org/folio/rail-corridors-india',
    isSampleContent: true,
    trendingRank: 5,
    tags: ['India', 'Railways', 'Public Transit', 'Infrastructure', 'Urban Policy'],
    relatedIds: ['quiet-monuments-civic-stone', 'grid-scale-sodium-cells'],
    body: [
      {
        type: 'paragraph',
        text: 'When travel time between two regional cities drops from four hours to ninety minutes, commuting ceases to be a weekend exception and becomes an ordinary Tuesday decision. Planners studying newly upgraded electric rail corridors report brisk shifts in university attendance, specialist healthcare visits, and small-enterprise distribution.',
      },
      {
        type: 'takeaways',
        chartTitle: 'Why Regional Rail Matters Now',
        items: [
          { label: 'Full Electrification', detail: 'Traction modernization reduces diesel dependence and enables regenerative braking on dense stops.' },
          { label: 'Last-Mile Integration', detail: 'Unified transit cards linking suburban feeder buses with mainline platforms cut door-to-door friction.' },
          { label: 'Distributed Growth', detail: 'Affordable housing in secondary towns eases pressure on metropolitan cores without highway sprawl.' },
        ],
      },
      {
        type: 'subheading',
        text: 'The Station as a Civic Living Room',
      },
      {
        type: 'paragraph',
        text: 'Equally consequential is how stations themselves are being reimagined: clearer wayfinding typography, shaded pedestrian concourses, and quiet waiting rooms that treat rail passengers with the same spatial dignity traditionally reserved for aviation terminals.',
      },
    ],
  },
  {
    id: 'grid-scale-sodium-cells',
    headline: 'Why Sodium-Ion Storage Is Quietly Winning the Stationary Grid Reliability Race',
    subtitle:
      'Lower material volatility, wider thermal operating windows, and abundant salt feedstocks make sodium chemistry an ideal partner for solar microgrids.',
    summary:
      'A technology explainer breaking down the physics, cost curve, and grid applications of next-generation sodium-ion battery storage.',
    category: 'Technology',
    secondaryCategories: ['Science', 'Business'],
    format: 'explainer',
    featuredTier: 'brief',
    author: {
      id: 'elena-rostova',
      name: 'Elena Rostova',
      role: 'Energy & Systems Columnist',
      location: 'Zurich',
      bio: 'Examines grid engineering, semiconductor fabrication, and open industrial hardware.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-05T19:00:00Z',
    readingMinutes: 7,
    visualAccent: 'slate',
    sourceAttribution: 'The Folio Technology Desk (Sample Explainer)',
    originalSourceUrl: 'https://example.org/folio/grid-scale-sodium-cells',
    isSampleContent: true,
    editorsPick: true,
    tags: ['Technology', 'Energy Storage', 'Batteries', 'Clean Grid'],
    relatedIds: ['deep-drift-ocean-observatory', 'rail-corridors-india'],
    body: [
      {
        type: 'paragraph',
        text: 'For mobile electronics and long-range vehicles, energy density per kilogram reigns supreme. Stationary grid storage plays by an entirely different ledger: concrete pads do not care if a battery rack weighs twenty percent more, provided it lasts fifteen years, shrugs off winter frost, and avoids supply-chain bottlenecks.',
      },
      {
        type: 'chart',
        chartTitle: 'Stationary Storage Profile Comparison',
        chartSubtitle: 'Illustrative relative index (higher favors utility resilience)',
        items: [
          { label: 'Cold-Weather Retention (-20°C)', detail: 'Sodium-ion maintains >88% usable discharge capacity', value: 88, unit: '%' },
          { label: 'Supply Chain Abundance', detail: 'Zero cobalt, zero lithium carbonate dependency', value: 95, unit: 'idx' },
          { label: 'Thermal Runaway Margin', detail: 'Stable cathode lattice under puncture & overcharge tests', value: 92, unit: 'idx' },
        ],
      },
      {
        type: 'paragraph',
        text: 'Utilities deploying container-sized sodium banks beside regional wind and solar farms emphasize predictability: cells can be shipped completely discharged at zero volts, eliminating transport fire hazards and simplifying insurance underwriting for municipal districts.',
      },
    ],
  },
  {
    id: 'slow-reading-manifesto',
    headline: 'In Defense of the Finite Edition: Why Readers Are Returning to Calm, Curated Publications',
    subtitle:
      'After fifteen years of infinite feeds and algorithmic urgency, readers are rediscovering the intellectual clarity of a publication that has a beginning, a middle, and an end.',
    summary:
      'An opinion essay on digital reading ergonomics, typographic calm, and why finite editions cultivate deeper comprehension.',
    category: 'Opinion',
    secondaryCategories: ['Technology', 'Lifestyle'],
    format: 'opinion',
    featuredTier: 'opinion',
    author: {
      id: 'julian-vance',
      name: 'Julian Mercer',
      role: 'Editor-at-Large',
      location: 'London',
      bio: 'Essays on publishing history, typography, attention economics, and the craft of journalism.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-06T05:00:00Z',
    readingMinutes: 5,
    visualAccent: 'stone',
    sourceAttribution: 'The Folio Opinion Pages (Sample Essay)',
    originalSourceUrl: 'https://example.org/folio/slow-reading-manifesto',
    isSampleContent: true,
    editorsPick: true,
    tags: ['Opinion', 'Reading', 'Typography', 'Publishing', 'Media'],
    relatedIds: ['quiet-monuments-civic-stone', 'stoneware-economy-atelier'],
    body: [
      {
        type: 'paragraph',
        text: 'Hold a well-printed Sunday newspaper or an independent quarterly magazine and notice what it never tries to do. It does not pulse red to demand your immediate gaze. It does not rearrange its own paragraphs while you are midway through a sentence. Most mercifully of all, it finishes—allowing you to close the back cover with the quiet satisfaction of having completed a thought.',
      },
      {
        type: 'pullquote',
        text: '“Typography is not decoration; it is the acoustic architecture of silence in which an idea can finally be heard.”',
        attribution: 'Editorial Note, The Folio',
      },
      {
        type: 'paragraph',
        text: 'When software designers mimic the cadence of paper—warm low-glare surfaces, generous line heights, deliberate pacing between headlines and long-form essays—something measurable happens to reading comprehension. Readers slow down, retain nuance, and remember arguments days later rather than seconds.',
      },
      {
        type: 'paragraph',
        text: 'The future of digital journalism does not belong to louder notifications or faster summaries. It belongs to instruments built with the care of a fine book and the effortless fluidity of modern mobile craft.',
      },
    ],
  },
  {
    id: 'municipal-water-compacts',
    headline: 'Live Briefing: Coastal Cities Finalize Shared Watershed Resilience Compact Ahead of Monsoon Planning',
    subtitle:
      'Mayors and hydrological boards from fourteen coastal districts outline joint sponge-park corridors and aquifer recharge benchmarks.',
    summary:
      'A structured breaking briefing summarizing the key milestones and timeline of the regional watershed planning accord.',
    category: 'Politics',
    secondaryCategories: ['World', 'Science'],
    format: 'breaking',
    featuredTier: 'brief',
    author: {
      id: 'nadia-bhatt',
      name: 'Nadia Bhatt',
      role: 'Civic Governance Correspondent',
      location: 'New Delhi & Geneva',
      bio: 'Tracks municipal coalitions, water treaties, and urban climate governance.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-06T07:30:00Z',
    updatedAt: '2026-12-06T09:45:00Z',
    readingMinutes: 4,
    visualAccent: 'umber',
    sourceAttribution: 'The Folio Civic Desk (Sample Briefing)',
    originalSourceUrl: 'https://example.org/folio/municipal-water-compacts',
    isSampleContent: true,
    tags: ['Politics', 'Climate Policy', 'Cities', 'Water Governance'],
    relatedIds: ['rail-corridors-india', 'deep-drift-ocean-observatory'],
    body: [
      {
        type: 'paragraph',
        text: 'Municipal delegates concluded three days of technical talks this morning with a unified watershed blueprint prioritizing permeable urban parks, restored tidal marshes, and shared hydrological telemetry across fourteen coastal metropolitan areas.',
      },
      {
        type: 'timeline',
        chartTitle: 'Briefing Timeline (Sample Chronology)',
        items: [
          { label: '09:45 IST', detail: 'Joint technical committee publishes open flood-plain mapping standard for participating municipalities.' },
          { label: '08:10 IST', detail: 'Municipal bond framework approved to co-finance urban wetland restoration across three river basins.' },
          { label: 'Yesterday', detail: 'Hydrologists release five-year storm-surge permeability findings showing 38% peak runoff reduction in pilot wards.' },
        ],
      },
      {
        type: 'paragraph',
        text: 'Policy analysts note that cross-boundary city compacts increasingly move faster than national frameworks because mayors bear direct day-to-day responsibility for drainage, drinking water reserves, and coastal transport links.',
      },
    ],
  },
  {
    id: 'independent-cinema-soundscapes',
    headline: 'The Return of Analog Foley and Natural Room Tone in Contemporary Independent Cinema',
    subtitle:
      'Directors and sound designers are stepping away from hyper-compressed scores in favor of tactile, location-recorded acoustic environments.',
    summary:
      'An arts and entertainment dispatch exploring how analog sound craft is transforming intimate theatrical cinema.',
    category: 'Entertainment',
    secondaryCategories: ['Culture' as unknown as 'Lifestyle'],
    format: 'longform',
    featuredTier: 'brief',
    author: {
      id: 'soren-lind',
      name: 'Soren Lind',
      role: 'Film & Sound Critic',
      location: 'Copenhagen',
      bio: 'Writes criticism on world cinema, acoustic design, and theatrical exhibition.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-03T16:20:00Z',
    readingMinutes: 5,
    heroImage: IMG_STILL,
    heroCaption: 'Tactile objects—linen, stone, wood—have become essential instruments inside modern analog foley stages.',
    heroCredit: 'Atelier Acoustic Study',
    visualAccent: 'stone',
    sourceAttribution: 'The Folio Culture & Arts Desk (Sample Feature)',
    originalSourceUrl: 'https://example.org/folio/independent-cinema-soundscapes',
    isSampleContent: true,
    tags: ['Entertainment', 'Cinema', 'Sound Design', 'Arts'],
    relatedIds: ['slow-reading-manifesto', 'stoneware-economy-atelier'],
    body: [
      {
        type: 'paragraph',
        text: 'In a screening room filled with three hundred viewers, the loudest moment of a recent festival favorite was not an orchestral swell—it was the unmistakable scrape of a ceramic cup crossing an unvarnished wooden table during ten seconds of complete dialogue silence.',
      },
      {
        type: 'paragraph',
        text: 'Sound supervisors across independent film hubs are pushing back against wall-to-wall synthetic underscoring. By recording ambient room tone on location and building custom foley textures with physical materials, filmmakers are giving audiences space to inhabit a scene rather than being instructed how to feel about it.',
      },
    ],
  },
  {
    id: 'endurance-test-cricket-craft',
    headline: 'The Geometry of Patience: How Data-Informed Field Placement Met Classical Test Craft',
    subtitle:
      'Across five-day matches, captains are pairing biomechanics telemetry with timeless seam-position artistry to turn flat pitches into chessboards.',
    summary:
      'A sports analysis essay looking at tactical patience, bowling angles, and the enduring drama of long-form cricket and endurance athletics.',
    category: 'Sports',
    format: 'opinion',
    featuredTier: 'brief',
    author: {
      id: 'kabir-sen',
      name: 'Kabir Sen',
      role: 'Sports Essayist',
      location: 'Kolkata',
      bio: 'Writes long-form sports journalism covering Test cricket, endurance running, and athletic strategy.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-02T12:00:00Z',
    readingMinutes: 5,
    visualAccent: 'ochre',
    sourceAttribution: 'The Folio Sports Desk (Sample Analysis)',
    originalSourceUrl: 'https://example.org/folio/endurance-test-cricket-craft',
    isSampleContent: true,
    tags: ['Sports', 'Cricket', 'Strategy', 'Analytics'],
    relatedIds: ['slow-reading-manifesto', 'rail-corridors-india'],
    body: [
      {
        type: 'paragraph',
        text: 'Few spectacles in modern sport reward sustained attention like the fourth afternoon of a closely contested five-day match. While highlight reels celebrate single explosive strokes, the real turning points often unfold quietly over forty consecutive deliveries pitched on an uncompromising corridor outside off stump.',
      },
      {
        type: 'pullquote',
        text: '“Analytics can map every past shot a batter prefers, yet pressure remains an unmistakably human geometry.”',
        attribution: 'From the Pavilion Notebook',
      },
      {
        type: 'paragraph',
        text: 'Today’s most compelling captains treat data not as a rigid script, but as a quiet briefing before intuition takes over—adjusting a catching fielder three paces finer simply because the afternoon breeze has shifted across the ground.',
      },
    ],
  },
  {
    id: 'tactile-home-libraries',
    headline: 'The Architecture of a Reading Room: Natural Daylight, Warm Timber, and Quiet Acoustics',
    subtitle:
      'Interior architects share how even modest apartments can carve out restorative reading corners free from visual noise.',
    summary:
      'A lifestyle and interior design guide to lighting temperature, book shelving, and calm domestic ergonomics.',
    category: 'Lifestyle',
    format: 'longform',
    featuredTier: 'opinion',
    author: {
      id: 'claire-beaumont',
      name: 'Claire Beaumont',
      role: 'Design & Living Editor',
      location: 'Paris & Kyoto',
      bio: 'Explores domestic architecture, tactile objects, and intentional everyday rituals.',
    },
    publicationName: 'The Folio — Sample Edition',
    publishedAt: '2026-12-01T10:30:00Z',
    readingMinutes: 5,
    heroImage: IMG_STILL,
    heroCaption: 'Unbleached linen, matte limestone, and diffused window shadow create a low-glare reading environment.',
    heroCredit: 'Atelier Living Plate',
    visualAccent: 'stone',
    sourceAttribution: 'The Folio Lifestyle Desk (Sample Essay)',
    originalSourceUrl: 'https://example.org/folio/tactile-home-libraries',
    isSampleContent: true,
    tags: ['Lifestyle', 'Interior Design', 'Reading', 'Minimalism'],
    relatedIds: ['stoneware-economy-atelier', 'slow-reading-manifesto'],
    body: [
      {
        type: 'paragraph',
        text: 'A restorative reading space requires far less square footage than most people imagine. What it asks for instead is optical gentleness: matte paper-toned walls that diffuse glare, a chair angled ninety degrees to a daylight window, and a single warm 2700K task lamp for dusk.',
      },
      {
        type: 'paragraph',
        text: 'Designers note that eliminating glossy surfaces and blue-white overhead fixtures measurably lowers visual fatigue during evening reading—transforming a single quiet corner into an evening sanctuary.',
      },
    ],
  },
];
