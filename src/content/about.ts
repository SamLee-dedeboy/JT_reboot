// Everything the About us page says. Layout stays in features/background; change the words
// here. Add a bio to a person in `TEAM.members` and they move from the names list into the
// bios.

const IMAGES = '/images'

export const ABOUT_HERO = {
  title: 'About us',
  lede: 'Just Transitions in the Delta is a University of California research project about participatory scenario planning for equitable water management in the Sacramento–San Joaquin Delta.',
  image: `${IMAGES}/workshop-session.jpg`,
}

export const ABOUT_PROJECT = {
  id: 'project',
  eyebrow: 'The Project',
  title: 'What we do',
  lead: 'We work with Delta communities, researchers and practitioners to envision equitable futures for water management amid drought, salinity, and sea-level rise.',
  body: 'Through interviews, workshops, exhibitions and UC courses, public participants help define the future scenarios we study and the criteria used to compare them. The research team then models and evaluates each scenario so that its tradeoffs can be weighed side by side, in public.',
}

export interface TeamMember {
  /** The name as the person wants it shown, credentials included. */
  name: string
  /** The bio after the name, starting with its own punctuation (", is a…" or " is a…"). */
  bio?: string
}

export const TEAM: {
  id: string
  eyebrow: string
  title: string
  lead: string
  /** Heading over the people whose bios aren't in yet, and the line under it. */
  pendingTitle: string
  pendingNote: string
  members: TeamMember[]
} = {
  id: 'team',
  eyebrow: 'The Team',
  title: 'Who we are',
  lead: 'A multidisciplinary research team, with participatory scenario planning at its center, linked to parallel research units across the state.',
  pendingTitle: 'Also on the team',
  pendingNote: 'Their bios are forthcoming.',
  members: [
    {
      name: 'Brett Milligan, MLA',
      bio: ' is a landscape architect and professor of landscape architecture and environmental design at the University of California, Davis. He is a co-founder of the Dredge Research Collaborative, a nonprofit organization dedicated to exploring the human alteration and design of sedimentary landscapes, and at UC Davis, the director of the Metamorphic Landscapes Lab, dedicated to prototyping landscape-based adaptations to conditions of accelerated climatic and environmental change through transdisciplinary design research. Much of his work is based in California and the Bay-Delta region, undoing and reworking colonial legacies of land reclamation, water infrastructure, flood control and fire suppression.',
    },
    {
      name: 'Ana M. Zepeda, Ph.D.',
      bio: ', is a Postdoctoral Scholar at UC Davis, where she earned her PhD in Geography with a designated emphasis in Feminist Theory and Methodology. She brings social science perspectives and qualitative research approaches to multidisciplinary projects that examine the social dimensions of environmental change.',
    },
    {
      name: 'Maggie Gallagher',
      bio: ' is a PhD student in the Geography Graduate Group at UC Davis. Her research focuses on climate adaptation, disaster risk management, and environmental governance in the Bay-Delta region. For Just Transitions, she analyzed the potential effects of upper watershed ecological restoration upon the Delta, conducting an extensive scientific literature review and developing a scenario-based model to estimate the effects of large-scale upstream restoration.',
    },
    {
      name: 'Ashley N. DePew, Ph.D.',
      bio: ' is a Postdoctoral Scholar at University of California, Davis, where she earned her Ph.D. in Energy Systems. She focuses on energy and climate change solutions, with special attention to environmental justice, decision-making strategy, and life cycle assessment (LCA). For Just Transitions, she led the environmental justice initiative, led subject matter sub-teams on data analysis methodologies and results interpretation and standardization, as well as assumed project management responsibilities.',
    },
    {
      name: 'K Tomari, MS. MA.',
      bio: ' is a Ph.D. candidate in Geography at UC Davis. They study the role of agricultural drones in reshaping Maya peasant economies in Central America, focusing on Indigenous data sovereignty and autonomy. As part of Just Transitions, they examined scenario governance using social network analysis.',
    },
    { name: 'Jessica Rudnick, Ph.D.' },
    {
      name: 'Kwan-Liu Ma, Ph.D.',
      bio: ' is a distinguished professor of computer science at the University of California, Davis. His research interests include visualization, computer graphics, human-AI interaction, and high-performance computing. For Just Transitions, he leads the visualization team.',
    },
    {
      name: 'Yun-Hsin Kuo',
      bio: ' is a Ph.D. candidate in Computer Science at the University of California, Davis, specializing in visual communication and high-dimensional data visualization. For Just Transitions, she designs visualizations and develops the project website to make scenario modeling and evaluation more accessible to researchers, stakeholders, and the public.',
    },
    {
      name: 'Sam YuTe Lee',
      bio: ' holds a Ph.D. in Computer Science from the University of California, Davis, specializing in visual analytics and human-AI collaboration for text analysis. For Just Transitions, he develops AI-assisted workflows for analyzing stakeholder interviews, making qualitative findings more transparent and verifiable for researchers, stakeholders, and the public.',
    },
    {
      name: 'Josue Medellin-Azuara, Ph.D.',
      bio: ' is a Professor in Civil and Environmental Engineering and an Agronomist in the Agricultural Experiment Station at UC Merced. His research interests include large-scale modeling of water supply and quality from climate and regulation on agricultural production. For Just Transitions, he supervised development of economic impacts of various salinity and land use conversion scenarios on the Delta agriculture and the regional economy.',
    },
    {
      name: 'Jeffrey Jenkins, Ph.D.',
      bio: ' is an Associate Professor of Parks and Outdoor Recreation in Management of Complex Systems at UC Merced. His research includes assessing the influence of climatic drivers on the volume and timing of visitor access to mountain parks, inland waterways, and coastal units. As part of Just Transitions, he analyzed the effect of river runoff on water-dependent recreational opportunities during periods of drought and wet conditions.',
    },
    {
      name: 'Isaac T. Sanchez',
      bio: ' is a Ph.D. Candidate in Management of Complex Systems at University of California, Merced. For Just Transitions, he analyzed methods, data, and ideas integrating social, economic, and environmental disciplines to assess salinity and temperature thresholds that inform seasonal recreation based outcomes.',
    },
    {
      name: 'Daniel Cayan, Ph.D.',
      bio: ' is a Research Meteorologist at the Scripps Institution of Oceanography, University of California, San Diego. He has a lengthy career of study of climate variability and changes over western North America. For Just Transitions, he provided historical and projected future hydroclimate and weather datasets and evaluated future drought and sea level rise scenarios that may affect the Delta and its watershed.',
    },
    {
      name: 'Justin Marsh',
      bio: ' is a multidisciplinary artist and designer with a background in exhibitions and visual art. He has inaugurated multiple visual art institutions in Northern California, including the Crocker Art Museum and the Anderson Collection at Stanford University, specializing in the development, design, and management of public-facing museum exhibitions. His current research practice focuses on social and critical design community campaigns that engage complex heritage sites, where multiple modalities and interests intersect, often manifesting tumultuous and ephemeral landscapes.',
    },
    {
      name: 'John Durand, Ph.D.',
      bio: ' is a research scientist at University of California Davis. His research interests include tidal wetland and seagrass meadow restorations, aquatic food webs, the response of fish to environmental stressors, and the functional ecology of estuaries. For Just Transitions, he has brought 25 years of experience thinking about Delta ecology, food webs, and habitats to help inform the scenarios.',
    },
    {
      name: 'Lynette Williams Duman',
      bio: ' is a PhD candidate in Ecology at the University of California Davis. Her research focuses on multi-taxa trophic responses to restoration and various wetland types in the San Francisco Estuary. For Just Transitions, with Elsie Platzer and John Durand, she designed evaluation criteria to assess ecological metrics under different salinity futures.',
    },
    {
      name: 'Elsie Platzer',
      bio: ' is a PhD candidate in Ecology at the University of California. Her research focuses on wetland restoration in the San Francisco Estuary. For Just Transitions, alongside her teammate Lynette, she designed evaluation criteria to assess ecological metrics under different salinity futures.',
    },
    { name: 'Jenna Israel, Ph.D.' },
    { name: 'Laurel Larsen, Ph.D.' },
    { name: 'Steve Culberson, Ph.D.' },
    {
      name: 'Yu Cai, Ph.D.',
      bio: ' is a Postdoctoral Research Associate in the Department of Agricultural Economics at Texas A&M University. Her research focuses on agricultural, environmental, and water resource economics. For Just Transitions, she modeled the economic impacts of salinity and land use conversion scenarios on Delta agriculture and the regional economy as a postdoctoral scholar at UC Merced.',
    },
  ],
}
