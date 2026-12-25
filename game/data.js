// ─────────────────────────────────────────────────────────────
//  Everything the game says. Edit this file to change projects, links and cells.
//  Plain text only, no HTML. Keep summaries to a sentence or two.
//  Where each scientific statement comes from is in sources.js. If you change a fact here, check its source there.
// ─────────────────────────────────────────────────────────────

export const PROFILE = {
  name: 'Melinda Szegedi',
  role: 'Biomedical Sciences MSc student and founder',
  links: [
    { label: 'Portfolio', url: '/portfolio.html' },
    { label: 'GitHub', url: 'https://github.com/melindaszegedi' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/melinda-szegedi/' },
    { label: 'Contact', url: '/contact/' },
  ],
};

export const ZONES = {
  research: { name: 'Research', color: '#58b8ff' },
  ventures: { name: 'Ventures', color: '#ffe14f' },
  code: { name: 'Code and tools', color: '#2ff5d0' },
  beyond: { name: 'Outside the lab', color: '#ff5ce1' },
};

// `label` floats above the landmark. `angle` is degrees clockwise from north on the map.
// `model` is the Blender landmark (lm_<model> in assets/landmarks.glb). `more` is the full text behind "Details", one string per paragraph.
export const PROJECTS = [
  { id: 'about', zone: 'beyond', model: 'helix', pos: [25, 11], label: 'About me', title: "Hi, I'm Melinda",
    summary: "I'm a Biomedical Sciences MSc student at the University of Amsterdam. I make hydrogels, organ-on-chip models, lab software and startups.",
    more: [
      'I\'m from Hungary and have lived in the Netherlands since 2021. I did my BSc in Biomedical Sciences at Maastricht University, with a minor in AI and Data-Driven Healthcare. Now I\'m in the Cell Biology and Advanced Microscopy track of the MSc in Amsterdam.',
      'I started early. In 9th grade I began e-Fásli, a smart bandage, and ran it until 2022. In the same years I took courses at the Milestone Institute in Budapest: molecular biology, bioinformatics, Python, R, statistics and robotics.',
      'My first research was with data. As an intern at Semmelweis University I did a network analysis of two Hungarian scientific journals, which won 1st prize at the Junior Bolyai Award of Sciences.',
      'Since then I have measured cell adhesion at ETH Zürich, made hydrogels at TU Delft and built blood-brain barrier models at Oxford. Most of my projects start with a question at the bench. Then I build the software or hardware to answer it.',
    ], profile: true },

  { id: 'eth', zone: 'research', angle: -48, model: 'fluidfm', label: 'ETH Zürich', title: 'Pulling single cells off a surface', when: "Bachelor's thesis, ETH Zürich, 2025",
    summary: 'I measured how strongly skin cells hold on to a surface, by pulling them off with FluidFM.',
    more: [
      'Skin cells have to hold on to whatever is under them. How strongly they do it is a force, so it can be measured.',
      'I used FluidFM, an atomic force microscope with a hollow cantilever. You lower its tiny opening onto one living cell, use suction to hold the cell, and pull up. The cantilever bends while the cell resists, and the bending tells you the force. The highest point is what it took to pull the cell off.',
      'I measured this for keratinocytes, the main cell type of the outer skin, in a 2D in vitro model.',
      'The method works one cell at a time. Rinsing or spinning cells off a dish only tells you about the whole group. Here you can see how much single cells differ from each other.',
    ] },
  { id: 'semmelweis', zone: 'research', angle: -24, model: 'plate', label: 'Semmelweis', title: 'Blood cancer samples', when: 'Lab intern, Semmelweis University, 2023',
    summary: 'I processed blood samples from lymphoma patients and ran qPCR.',
    more: [
      'I spent the summer of 2023 in a hemato-oncology lab at Semmelweis University in Budapest. The samples came from patients with non-Hodgkin lymphoma, a group of cancers that start in lymphocytes, a type of white blood cell.',
      'I processed the blood samples, ran qPCR and prepared the plasma data for analysis.',
      'qPCR copies one chosen piece of DNA again and again, and measures how much there is after each round. The earlier the signal shows up, the more of that piece was in the sample.',
    ] },
  { id: 'tudelft', zone: 'research', angle: 0, model: 'hydrogel', label: 'TU Delft', title: 'A hydrogel that feels like cartilage', when: 'MSc research internship, TU Delft, 2026',
    summary: 'Gels that copy the matrix around cartilage cells, so I could study stiffness and viscosity separately.',
    more: [
      'Cartilage cells, or chondrocytes, sit in a thin shell called the pericellular matrix. When you load a joint, the cells feel it through that shell. The shell is stiff, so it springs back, but it is also viscous, so it flows a little. In most gels the two change together, and then you can\'t tell which one the cell responds to.',
      'I made gels that copy this shell, from hyaluronic acid and PEG. Furan groups on the hyaluronic acid react with maleimide groups on the PEG, which links everything into a network. This is a Diels-Alder reaction.',
      'I could change four things: the polymer concentration, the shape of the crosslinker, the furan to maleimide ratio and the pH. That gave gels from about 1 to 10 kPa. With a 2-arm crosslinker the viscosity went up while the stiffness stayed the same, which is a way to tune the two separately.',
      'Then I put chondrocytes in the gels. They stayed alive and round, with actin along the edge of the cell, much like in real cartilage. From confocal stacks I measured the 3D shape of the nucleus and where H3K9me3 sat inside it. That is a mark of tightly packed DNA.',
      'I also cut pipette tips into funnels for the powder. That cut the PEG-maleimide waste by about 80%, and the group still uses them.',
    ] },
  { id: 'oxford', zone: 'research', angle: 24, model: 'vessel', label: 'Oxford', title: 'Blood-brain barrier models', when: 'Visiting MSc student, Oxford, 2026',
    summary: 'Models of the human blood-brain barrier, built from endothelial cells, pericytes and astrocytes.',
    more: [
      'The blood-brain barrier is the wall of the blood vessels in the brain. It keeps most drugs out, so anyone who makes a drug for the brain needs a good model of it.',
      'I build that model from human cells: endothelial cells for the wall, with pericytes and astrocytes to support it. I work first with immortalised cell lines, then with cells made from iPSCs, and I\'m writing the lab\'s iPSC protocol for this. I also work with BRFAA in Athens on drug tests in the models.',
      'Some models grow on transwells, small inserts with a porous membrane. Others grow in the MIMETAS OrganoPlate, where the cells sit against a gel and medium flows past them. In both I check the barrier with TEER, its electrical resistance. If the wall leaks, current gets through and the number drops.',
      'Flow changes how these cells behave, so I needed to know what it does in the chip. I wrote a flow model in Python and checked it against exact theory and a 3D OpenFOAM simulation. The shear stress on the channel floor matched to within 1%.',
      'To control the flow I designed a lid for the plate. One version has 160 valves outside the incubator and 160 tubes. A newer one has 80 valves on the lid itself, 8 tubes and one cable. It is a design so far and has not been tested.',
    ],
    links: [{ label: 'Flow explorer', url: '/demos/chip-flow/' }, { label: 'Chip CFD', url: 'https://github.com/melindaszegedi/organoplate-chip-cfd' }, { label: 'Pressure lid', url: 'https://github.com/melindaszegedi/organoplate-pressure-lid' }] },
  { id: 'mimetas', zone: 'research', angle: 48, model: 'chip', label: 'MIMETAS', title: 'Gut-on-a-chip', when: "Master's thesis, MIMETAS, from January 2027",
    summary: 'Next: a gut model on the OrganoPlate to study inflammatory bowel disease.',
    more: [
      'I start my master\'s thesis at MIMETAS in Leiden in January 2027.',
      'Inflammatory bowel disease is long-term inflammation of the gut. Crohn\'s disease and ulcerative colitis are the two main types. The lining of the gut gets damaged and leaky, and that keeps the inflammation going.',
      'The plan is to build a gut model on the OrganoPlate, a plate with many small chips. In each chip, gut cells can grow into a tiny tube next to a gel. You can reach both sides of the tube, so you can add something that causes inflammation and measure how much the wall leaks.',
      'I know the plate from Oxford, where I use it for blood-brain barrier models.',
    ] },

  { id: 'poiesy', zone: 'ventures', angle: 72, model: 'marrow', label: 'Poiesy', title: 'Poiesy', when: 'Co-founder, since 2023',
    summary: 'Predicts how a bone marrow transplant will go, using machine learning.',
    more: [
      'A bone marrow transplant gives a patient new blood stem cells, often from a donor. For some people with blood cancer it is the best chance of a cure. It is also risky: the new cells may not settle, they may attack the patient\'s body, or the cancer may come back.',
      'Poiesy uses hospital and lab data to predict how a transplant will go for one patient. Doctors make the decision, and the prediction is there to help them. We also want to improve how patients and donors are matched.',
      'I co-founded it in 2023. We have ethical approval, and the integration with the hospital\'s data system is done. Our advisors come from the Princess Máxima Center and Semmelweis University.',
    ] },
  { id: 'gradient', zone: 'ventures', angle: 96, model: 'organoid', label: 'Gradient Neuro', title: 'Gradient Neuro', when: 'Co-founder, science and technology',
    summary: "Brain organoids in a gradient gel on a chip, to see how far Alzheimer's drugs reach.",
    more: [
      'A drug for Alzheimer\'s first has to cross the blood-brain barrier. Then it has to travel through the tissue to the cells it is meant for. Barrier models measure the first step and stop there. We want to measure the second.',
      'In our design, human brain tissue grows in a hyaluronic acid gel on a chip. The gel is softer on one side and stiffer on the other, and channels along both sides keep a steady gradient across it. Endothelial cells on one side act as the barrier. You add a drug there and see how far it gets, how fast, and which cells it reaches.',
      'The gel sits in a cassette that lifts out, so you can take the tissue out and study it. Later it could also be used as a graft, for example in Parkinson\'s disease.',
      'It is still a concept. The first thing we have to show is a gradient that holds for 7 days with living cells in the gel. I do the science and technology, and my co-founder does finance and business.',
    ],
    links: [{ label: 'Website demo', url: '/demos/gradient-neuro/' }] },
  { id: 'efasli', zone: 'ventures', angle: 120, model: 'bandage', label: 'e-Fásli', title: 'e-Fásli', when: 'Founder, 2016 to 2022',
    summary: 'A smart bandage that warms or cools an injury. I started it in 9th grade.',
    more: [
      'e-Fásli is a bandage that keeps an injury at a set temperature. It uses the Peltier effect: when current runs through the element, one side gets cold and the other gets warm. Turn the current around and it swaps, so one device can both cool and heat.',
      'You control it from a web app. You enter the patient, the place and the type of injury, and set the temperature. The app shows what the device is doing, keeps the history and tracks whether the therapy helps.',
      'In 2020 we made a version for Covid patients with a fever. It measured body temperature all the time and sent it to a server every minute. If the fever went up, it cooled the patient with water flowing through a garment or mattress, and it warned the staff if that was not enough. It won the COVID-19 Idea and Startup Competition of NKFIH, the Hungarian research fund, which also paid for the work.',
      'I started in 9th grade, and the bandage went through four versions. It reached clinical trials, raised €1.5M and has a patent and a utility model. I ran it until 2022.',
    ],
    links: [{ label: 'Website', url: 'https://e-fasli.hu/?la=en' }] },
  { id: 'hydrobot', zone: 'ventures', angle: 144, model: 'robot', label: 'Hydrobot', title: 'Hydrobot', when: 'Founder',
    summary: 'An underwater robot that does inspections on its own.',
    more: [
      'Underwater inspections are usually done by divers, or by a robot on a cable with someone steering it. Hydrobot is a robot that does the inspection on its own.',
      'It won 1st prize in Vodafone\'s "Our planet and sustainability" competition in 2021.',
    ] },

  { id: 'rheology', zone: 'code', angle: 168, model: 'rheometer', label: 'RheoView', title: 'RheoView', when: 'Python app',
    summary: 'Turns rheometer files into figures for papers.',
    more: [
      'Rheology measures how a soft material behaves: how much it springs back (G′) and how much it flows (G″). For my hydrogels at TU Delft I measured 12 formulations over many days, so I needed a quick way to look at all of it.',
      'RheoView is a desktop app that opens the files from an Anton Paar rheometer directly. You can put many files in one plot and group the repeats. It then shows the mean and the spread, and keeps every repeat visible as a dot.',
      'It plots gelation over time, frequency sweeps, stress ramps and tan δ. It finds the moment a gel sets, for example where G′ crosses G″, and shows where the gel starts to stiffen and where it breaks. It also estimates the mesh size of the network from its stiffness.',
      'A heatmap and a table compare all conditions, and figures export at up to 600 dpi. The file reading and the first figure scripts are based on work by my supervisor, Dr. Irène Nagle.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/rheology-analysis-gui' }] },
  { id: 'segment', zone: 'code', angle: 192, model: 'zstack', label: 'Segmentation', title: '3D nucleus segmentation', when: 'Python pipeline',
    summary: 'Finds and measures nuclei and cell bodies in confocal stacks, then lets you check them by hand.',
    more: [
      'A confocal microscope records a cell as a stack of thin slices. To measure a nucleus in 3D, you first have to decide which pixels belong to it in every slice.',
      'The app opens the stack and shows all channels side by side, so you can pick the one with the nuclei. It finds them with an Otsu threshold, refines each one and leaves out objects that are too small or too big.',
      'Then you check every nucleus yourself, slice by slice. You see the nucleus, a second channel and the mask next to each other, and one key accepts, rejects or excludes it.',
      'It saves the masks, coloured overlays and the volume of each nucleus. For my gels I added the cell bodies too, matched each nucleus to its cell, and measured how H3K9me3 is spread from the centre of the nucleus to its edge.',
      'It runs with only Python and NumPy. If another library is missing it uses a built-in replacement, and in tests those gave exactly the same masks. The method builds on a pipeline by Dr. Irène Nagle.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/confocal-nucleus-segmentation' }] },
  { id: 'radar', zone: 'code', angle: 216, model: 'radar', label: 'Paper Radar', title: 'Paper Radar', when: 'Web app',
    summary: "Every morning it collects new papers on the blood-brain barrier, small vessel disease and Alzheimer's drugs.",
    more: [
      'I made this for the Salman lab in Oxford. The lab works on small vessel disease, the blood-brain barrier and drugs for Alzheimer\'s and similar diseases.',
      'Every morning a script searches PubMed, bioRxiv and medRxiv, plus news about trials and drugs. Each paper gets a score based on the lab\'s topics, so the closest ones come first. Papers in top journals are marked.',
      'You can look at a day, a week or a month, filter by topic and see how many papers came out each day. There are tabs for journal club and for trials. You can save a paper, copy its citation or mark it as read.',
      'New papers go into an archive and the site updates itself with GitHub Actions. If you sign in, it remembers your settings. The lab can also get the list by email.',
    ],
    links: [{ label: 'Open it', url: 'https://melindaszegedi.github.io/Salman-lab-paper-radar/' }, { label: 'Code', url: 'https://github.com/melindaszegedi/Salman-lab-paper-radar' }] },

  { id: 'awards', zone: 'beyond', angle: 240, model: 'trophy', label: 'Awards', title: 'Awards',
    summary: 'Forbes 30 Under 30 Hungary in 2020, Intel ISEF finalist in 2018.',
    more: [
      'Most of these came with e-Fásli. In 2017 it won gold at CASTIC, a science and technology contest for teenagers in China, and bronze and the audience award on Shanghai TV\'s The Junior Edison. In 2018 I was a finalist at Intel ISEF, the international science fair for high school students.',
      'In 2020 I was on the Forbes Hungary 30 Under 30 list, in the business category, and TransferWise named me one of Europe\'s 20 Most Talented Entrepreneurs Under 20. At the Startup Europe Awards in Hungary, e-Fásli was Best MedTech Project and I was Best Female Entrepreneur.',
      'In 2021 I won 1st prize at the Junior Bolyai Award of Sciences with a network analysis of two scientific journals, and 1st prize from Vodafone with Hydrobot.',
    ], links: [{ label: 'All awards', url: '/portfolio.html#awards' }] },
  { id: 'making', zone: 'beyond', angle: 264, model: 'book', label: 'Writing', title: 'Writing and making',
    summary: 'I write short stories in Hungarian and make small games like this one.',
    more: [
      'I won 1st prize for short stories three times: from Irodalmi Jelen and Jelenkor in 2020, and from the Mester Gallery in 2021. In 2022 I got the Örkény Scholarship for writing drama.',
      'Three pieces were published in 2021: "Operamese" in the book Felhőtánc és Napsugár, "Okos!" in A világot szétszerelni, and "Nesze nektek nesz!" in the journal Irodalmi Jelen.',
      'I also model in Blender, with Python. The cells and landmarks in this game were made that way.',
      'For my 25th birthday I made a 3D invitation with mini-games, and a photobook where guests could comment and add emoji.',
    ],
    links: [{ label: '3D invitation', url: '/demos/invite/' }, { label: 'Photobook', url: '/demos/photobook/' }] },
  { id: 'contact', zone: 'beyond', angle: 288, model: 'golgi', label: 'Say hello', title: 'Say hello',
    summary: 'Write to me about research, startups or this game.', profile: true },
];

// ── cells ────────────────────────────────────────────────────
// `from: 'hsc'` marks the immune cells: first become a blood stem cell, then pick up cytokines.
// `r` collision radius, `speed` relative speed, `act` what Space does,
// `prey` which neighbours it looks for and `did` what it does to them.
export const CELLS = {
  ipsc: { name: 'Stem cell', color: '#46ff8f', r: 1.65, speed: 1, act: 'Squeeze', recipe: 'You start here' },
  neuron: { name: 'Neuron', color: '#ff5ce1', r: 1.6, speed: 1.15, act: 'Fire', recipe: 'Noggin, SB431542, retinoic acid', fact: 'Blocking BMP and TGF-β turns stem cells neural.' },
  astrocyte: { name: 'Astrocyte', color: '#ff8f3d', r: 1.7, speed: 0.95, act: 'Squeeze', recipe: 'CNTF, BMP4', fact: 'Its end-feet wrap brain capillaries.' },
  endothelial: { name: 'Brain endothelial cell', color: '#2ff5d0', r: 2.1, speed: 1.1, act: 'Squeeze', recipe: 'VEGF-A, retinoic acid, or swim fast', fact: 'Flow tightens its junctions, so swimming fast counts.' },
  cardio: { name: 'Heart muscle cell', color: '#ff3d5a', r: 2.2, speed: 1, act: 'Beat', recipe: 'CHIR99021, IWP2', fact: 'Switch Wnt on, then off, and the cells start to beat.' },
  chondro: { name: 'Cartilage cell', color: '#58b8ff', r: 2.0, speed: 0.85, act: 'Squeeze', recipe: 'TGF-β3, or squeeze yourself', fact: 'It feels pressure through the matrix around it.' },
  hsc: { name: 'Blood stem cell', color: '#ffe14f', r: 1.4, speed: 1.25, act: 'Squeeze', recipe: 'SCF, BMP4', fact: 'Now pick up cytokines to become an immune cell.' },
  entero: { name: 'Gut cell', color: '#ab8cff', r: 1.35, speed: 1, act: 'Squeeze', recipe: 'Activin A, R-spondin-1', fact: 'Its microvilli give it more surface to take up nutrients.' },

  macrophage: { name: 'Macrophage', from: 'hsc', color: '#ff7447', r: 2.1, speed: 1, act: 'Engulf', prey: 'dying', did: 'cleared', recipe: 'M-CSF, GM-CSF', fact: 'Eats dying cells before they leak.' },
  neutrophil: { name: 'Neutrophil', from: 'hsc', color: '#6fe0ff', r: 1.6, speed: 1.45, act: 'Rush', prey: 'dying', did: 'cleared', recipe: 'G-CSF', fact: 'Reaches damaged tissue first and clears the debris.' },
  dendritic: { name: 'Dendritic cell', from: 'hsc', color: '#19ffb2', r: 1.8, speed: 1.05, act: 'Sample', prey: 'dying', did: 'sampled', recipe: 'GM-CSF, IL-4', fact: 'Eats dying cells and shows the pieces to T cells.' },
  tcell: { name: 'T cell', from: 'hsc', color: '#6f86ff', r: 1.5, speed: 1.2, act: 'Strike', prey: 'infected', did: 'killed', recipe: 'DLL4, IL-7', fact: 'Killer T cells destroy infected cells on contact.' },
  nk: { name: 'Natural killer cell', from: 'hsc', color: '#ff3d9e', r: 1.6, speed: 1.2, act: 'Strike', prey: 'infected', did: 'killed', recipe: 'IL-15', fact: 'Kills infected cells without prior exposure.' },
  bcell: { name: 'B cell', from: 'hsc', color: '#ffb52e', r: 1.5, speed: 1.1, act: 'Antibodies', prey: 'infected', did: 'tagged', recipe: 'IL-7, FLT3L', fact: 'Once activated, its antibodies tag infected cells for others to kill.' },
};

// Pickups. `fx` is how far each one pushes a cell type; 100 and you are it.
export const FACTORS = {
  ipsc: [
    { name: 'Noggin', fx: { neuron: 34 } }, { name: 'SB431542', fx: { neuron: 34 } }, { name: 'Retinoic acid', fx: { neuron: 20, endothelial: 16 } },
    { name: 'CNTF', fx: { astrocyte: 36 } }, { name: 'BMP4', fx: { astrocyte: 18, hsc: 24 } }, { name: 'VEGF-A', fx: { endothelial: 34, hsc: 6 } },
    { name: 'CHIR99021', fx: { cardio: 34, entero: 8 } }, { name: 'IWP2', fx: { cardio: 34 } }, { name: 'TGF-β3', fx: { chondro: 34 } },
    { name: 'SCF', fx: { hsc: 40 } }, { name: 'Activin A', fx: { entero: 34 } }, { name: 'R-spondin-1', fx: { entero: 34 } },
  ],
  hsc: [
    { name: 'M-CSF', fx: { macrophage: 40 } }, { name: 'G-CSF', fx: { neutrophil: 40 } }, { name: 'GM-CSF', fx: { dendritic: 28, macrophage: 20 } }, { name: 'IL-4', fx: { dendritic: 38 } },
    { name: 'DLL4', fx: { tcell: 40 } }, { name: 'IL-7', fx: { bcell: 24, tcell: 22 } }, { name: 'FLT3L', fx: { bcell: 38, dendritic: 8 } }, { name: 'IL-15', fx: { nk: 40 } },
  ],
};

// ── the cells' own worlds ────────────────────────────────────
// Become one of these cells and a channel in the big membrane opens. How each world works is in worlds.js and worlds/.
// `parts` names the five scenes. `organ` is the first caption, `who` the cells of the organ and what they do, `you` the parts of your own cell.
// `told` is the science behind the game, for the Sources screen. `steps` is what to do now, `hints` what you hear after a try. `cases` comes after the game: why it matters, then the diseases,
// some with a button and the text after pressing it. `win` is the last card, `project` the landmark its button leads to.
export const WORLDS = {
  neuron: { name: 'Brain', project: 'gradient', link: 'See Gradient Neuro',
    parts: ['The brain', 'Its cells', 'You', 'One signal', 'Your turn', 'When it goes wrong'],
    organ: 'It holds 61 to 99 billion neurons, by current estimates. Thinking, feeling and moving all depend on the signals they pass to each other.',
    who: [
      ['neuron', 'Neuron', 'Sends electric signals along its axon and passes them on at synapses. Most neurons have thousands of these contacts.'],
      ['astrocyte', 'Astrocyte', 'Clears up potassium and glutamate after neurons fire, and keeps contact with the blood vessels.'],
      ['oligodendrocyte', 'Oligodendrocyte', 'Wraps axons in myelin, so signals travel faster. One cell wraps many axons.'],
      ['microglia', 'Microglia', "The brain's immune cells. Their arms keep feeling around for damage and debris."],
      ['endothelial', 'Endothelial cell', 'Lines the blood vessels and forms the blood-brain barrier.']],
    you: [
      ['dendrites', 'Dendrites', 'Your branches. Signals from other neurons arrive here, at thousands of synapses. Some excite you, others calm you down.'],
      ['soma', 'Cell body', 'The signals from all your branches add up here. At rest you are at about −70 mV. If they lift you to about −55 mV, you fire.'],
      ['axon', 'Axon and myelin', 'Your cable to other cells. It can be more than a metre long, and myelin wraps it so the signal stays fast.']],
    job: [
      ['rest', 'Charged and ready', 'Even at rest you work. Pumps push sodium out and potassium in, which keeps you charged like a small battery. They are the biggest energy users in the cell.'],
      ['fire', 'You fire', 'Enough input lifts you to the threshold. At the root of your axon, sodium channels open, sodium rushes in and a signal starts.'],
      ['jump', 'The signal jumps', 'It leaps from gap to gap between the myelin. Bare axons in the cortex carry it at 0.1 to 2 metres a second. Thick axons with myelin reach up to 100.'],
      ['pass', 'You pass it on', 'At the end of the axon, calcium flows in and small bubbles, called vesicles, release glutamate. It crosses to the next neuron and excites it.'],
      ['learn', 'Your synapses change', 'They get stronger or weaker with use. This is thought to be an important part of how we learn and remember.'],
      ['why', 'Why you matter', 'Adult neurons can hardly be replaced. When one dies, its thousands of connections are lost too.']],
    told: { connect: 'Neurons pass signals on at synapses.', charge: 'Glutamate brings you closer to the threshold and GABA pulls you away from it. Each signal fades again, so they only add up when they come close together.', word: 'Along the myelin, the signal jumps from gap to gap.' },
    steps: { connect: 'Swim to three neurons to connect with them.', charge: 'Catch glutamate quickly. Signals only add up when they come close together.', word: 'You fire! Guess the word to carry the signal.' },
    hints: { hit: 'The signal got through.', miss: 'Not in this word.', lost: 'The signal faded. It was', gaba: 'GABA pulls you away from the threshold.', fire: 'Threshold reached.' },
    cases: [
      ['healthy', 'Why the signal matters', 'Your signal has to start at the right time, travel along the axon and cross the synapse. These diseases each break a different step.'],
      ['ms', 'Multiple sclerosis', 'The immune system attacks the myelin. Signals slow down or stop, which can cause numbness, weakness or loss of vision.', 'Repair the myelin', 'New myelin lets the signal through again. In multiple sclerosis this repair often stays incomplete.'],
      ['epilepsy', 'Epilepsy', 'Too many neurons fire at the same time. That is a seizure. In epilepsy it can happen again and again.'],
      ['alzheimer', "Alzheimer's disease", 'Synapses disappear. Of all the changes in the brain, this loss matches the memory problems best.']],
    win: ['Signal sent', 'Catch glutamate, reach the threshold, fire, pass it on. Every thought and movement rests on this chain, and your neurons are running it right now.'] },

  chondro: { name: 'Cartilage', project: 'tudelft', link: 'See my cartilage gels',
    parts: ['The knee', 'Its cells', 'You', 'One step', 'Your turn', 'When it goes wrong'],
    organ: 'Every step presses on its cartilage, a smooth layer 2 to 4 mm thick. It spreads the load and lets the bones glide. It has no blood vessels and no nerves.',
    who: [
      ['chondro', 'Cartilage cell', 'Builds the cartilage and looks after it. These cells fill only 1 to 5% of the tissue, so each one takes care of a lot of matrix.'],
      ['osteocyte', 'Osteocyte', 'Sits inside the bone under the cartilage and senses the load.'],
      ['osteoclast', 'Osteoclast', 'A giant cell with many nuclei. It dissolves old bone so new bone can take its place.'],
      ['synovial', 'Synovial fibroblast', 'Lines the joint. It makes the joint fluid slippery with hyaluronan and lubricin.'],
      ['macrophage', 'Macrophage', 'Lines up along the edge of the joint and shields it from inflammation.']],
    you: [
      ['shell', 'Your shell', 'The pericellular matrix, a thin layer around you. Every push on the tissue reaches you through it.'],
      ['fibres', 'Collagen and aggrecan', 'You make both. Collagen is the net that holds the tissue together. Aggrecan sits in it and draws in water.'],
      ['water', 'Water', 'About 70 to 80% of the tissue. It carries much of the load, seeps out under pressure and flows back.']],
    job: [
      ['land', 'Your foot lands', 'Sensors in knee implants show that walking loads the knee with about two to three and a half times your body weight. The pressure in the cartilage rises at once.'],
      ['carry', 'Water takes the load', 'It cannot escape from the matrix quickly, so it carries the load first. Then collagen and aggrecan take over.'],
      ['sense', 'You feel it', 'Pressure opens channels in your membrane and calcium flows in. The channel TRPV4 answers to normal loads, while PIEZO1 takes part when the load is harmful.'],
      ['build', 'You build', 'Normal loads make you produce more matrix, the collagen and aggrecan around you. Cartilage needs movement to stay healthy.'],
      ['feed', 'The load lifts', 'Water flows back into the tissue. The flow also carries nutrients to you, because no blood vessel reaches you.'],
      ['why', 'Why you matter', 'Cartilage has no blood supply and few cells, so it hardly heals. Keeping it healthy is up to you. In 2020, 595 million people had osteoarthritis.']],
    told: { play: 'The marked zone never goes above 10 MPa, about the highest normal pressure. The matrix passes it on to the cells. Without load cartilage gets thinner, and a hard blow can kill its cells.' },
    steps: { play: 'Hold to load the joint. Let go in the marked zone.' },
    rounds: [{ name: 'First steps', need: 3 }, { name: 'Walking', need: 4 }, { name: 'Running', need: 5 }],
    hints: { ready: 'Hold, and let go in the zone.', low: 'Too little. The matrix gets thinner.', high: 'Too much. Two cells died.', still: 'No load, so the matrix gets thinner.', dead: 'Too many cells died. Start this round again.', hit: 'The matrix passes it on.', more: 'more to go.' },
    cases: [
      ['healthy', 'Why the pressure matters', 'Normal pressure helps cartilage cells build matrix. If it is too high or lasts too long, they break it down.', 'Press'],
      ['unload', 'No movement', 'Without load the cartilage gets thinner. In rats this shows within weeks.', 'Press'],
      ['impact', 'A hard blow', 'It can kill cartilage cells. After a torn cruciate ligament or meniscus, the odds of knee osteoarthritis are four to six times higher.', 'Press'],
      ['oa', 'Osteoarthritis', 'The cells cluster and release enzymes that cut the matrix. It cracks and can no longer spread the load.', 'Press']],
    win: ['The tissue feels it', 'Up to about 10 MPa is normal for cartilage. You feel it through the matrix around you, and normal loads keep you building.'] },

  astrocyte: { name: 'Brain capillary', project: 'oxford', link: 'See my blood-brain barrier models',
    parts: ['The brain', 'Around a capillary', 'You', 'A busy moment', 'Your turn', 'When it goes wrong'],
    organ: 'It is about 2% of your weight but uses about 20% of your energy. Blood brings the fuel, and astrocytes link the vessels to the neurons.',
    who: [
      ['astrocyte', 'Astrocyte', 'Reaches from the neurons to the vessels and looks after both. Its end-feet wrap almost the whole capillary.'],
      ['endothelial', 'Endothelial cell', 'Forms the wall of the capillary. Its tight junctions seal the blood-brain barrier.'],
      ['pericyte', 'Pericyte', 'Holds on to the capillary from outside. When it relaxes, more blood flows through.'],
      ['neuron', 'Neuron', 'Uses the most energy and stores very little, so it depends on the blood.'],
      ['microglia', 'Microglia', "The brain's immune cells. They look for damage, also along the vessels."]],
    you: [
      ['feet', 'End-feet', 'They hold the capillary. This puts you between the blood and the neurons, in touch with both.'],
      ['water', 'Water channels', 'The end-feet are packed with aquaporin-4, a channel that lets water in and out.'],
      ['branches', 'Fine branches', 'They wrap around synapses. One human astrocyte may reach between 270,000 and 2 million of them.']],
    job: [
      ['leak', 'The neurons fire', 'Every signal lets potassium out, and many synapses also release glutamate. Both collect in the narrow space between the cells.'],
      ['clean', 'You clean up', 'You take up most of the glutamate and help to lower the potassium. Glutamate that stays too long overexcites neurons and can kill them.'],
      ['recycle', 'You recycle', 'You turn the glutamate into glutamine and hand it back. The neurons use it to make new glutamate and GABA.'],
      ['call', 'You call for blood', 'If the neurons stay busy, calcium rises in your end-feet. In mice, this widens the small vessels further, so more blood comes in.'],
      ['why', 'Why you matter', 'Neurons depend on you, and so does the barrier. In mice, the blood-brain barrier starts to leak as soon as astrocytes are lost, and it leaks for weeks.']],
    told: { play: 'The marked zone lies around 3 mM. Above about 12 mM a wave can silence the neurons. When neurons are busy, astrocytes help to widen the capillary.', move: 'In mice, potassium in the cortex rises by 0.6 to 1 mM when they start to run. That is why the marked zone moves up.' },
    steps: { play: 'Hold to take up potassium. Keep it in the marked zone.', move: 'The zone goes up when you move. Watch for neurons that fire all at once.' },
    rounds: [{ name: 'Quiet neurons', time: 7 }, { name: 'Busy neurons', time: 8 }, { name: 'Very busy neurons', time: 8 }],
    hints: { ready: 'The neurons fire and potassium leaks out.', high: 'Too much. The neurons fire too easily.', low: 'Too little. Let go.', good: 'Good. Hold it there.', wave: 'Over 12 mM! A wave silences the neurons. Try again.', hit: 'Balanced. You widen the capillary and more blood comes in.' },
    cases: [
      ['healthy', 'Why the balance matters', 'Potassium leaks out whenever neurons fire. If it stays high, they fire too easily. You bring it down and call for more blood.'],
      ['migraine', 'Migraine aura', 'Neurons lose their charge in a wave that creeps over the cortex at about 3 mm a minute. Potassium shoots up to 30 mM or more. Many people see zigzag lines.'],
      ['stroke', 'Stroke', 'A clot blocks the vessel. Without blood, the neurons run out of energy within minutes.', 'Remove the clot', 'The sooner the blood flows again, the more brain survives. In animals, pericytes can keep capillaries narrow even after that.'],
      ['svd', 'Small vessel disease', 'The small vessels stiffen and their barrier leaks. It is a common cause of stroke and dementia.']],
    win: ['Potassium under control', 'Potassium is down, glutamate is cleared and more blood comes in. Neurons depend on this care every time they fire.'] },

  cardio: { name: 'Heart', project: null,
    parts: ['The heart', 'Its cells', 'You', 'One heartbeat', 'Your turn', 'Bad rhythms'],
    organ: 'It beats about 100,000 times a day. Its building block is the heart muscle cell, the cardiomyocyte. When these cells pull together, the heart pumps.',
    who: [
      ['cardio', 'Heart muscle cell', 'Contracts with every beat, and that is what pumps the blood. In the ventricles, about half of the cells are heart muscle cells.'],
      ['pacemaker', 'Pacemaker cell', 'Sits in the sinoatrial node, at the top of the right atrium, and starts every normal heartbeat.'],
      ['fibroblast', 'Fibroblast', 'Makes the collagen that holds the muscle together.'],
      ['endothelial', 'Endothelial cell', 'Lines the blood vessels. Oxygen passes through it to the muscle.'],
      ['pericyte', 'Pericyte', 'Wraps around the smallest vessels and keeps them stable.'],
      ['macrophage', 'Macrophage', 'In mice, it takes up worn-out mitochondria from the muscle cells and helps the signal cross from the atria to the ventricles.']],
    you: [
      ['sarcomere', 'Sarcomeres', 'The stripes inside you are rows of tiny motors, built from two kinds of protein threads: actin and myosin. When they shorten, the whole cell pulls.'],
      ['mito', 'Mitochondria', 'They fill about a third of the cell and make ATP, the fuel for every beat. The whole heart makes about 6 kg of it a day.'],
      ['gap', 'Gap junctions', 'Channels that open straight into the next cell. The electric signal goes through them, so the cells can beat as one.']],
    job: [
      ['in', 'The signal arrives', 'It comes from the next cell, through your gap junctions. Your sodium channels open, sodium rushes in, and the charge across your membrane flips.'],
      ['calcium', 'Calcium gives the order', 'The signal also opens calcium channels. The little calcium that comes in makes your inner stores release much more.'],
      ['pull', 'You pull', 'Calcium clears the way for myosin. It grabs the actin threads and pulls them inwards, so every stripe gets shorter and you contract.'],
      ['rest', 'You let go', 'Pumps move the calcium back into the stores and out of the cell. You relax and are ready for the next beat.'],
      ['why', 'Why you matter', 'You can hardly be replaced. In adults, less than 1% of heart muscle cells are renewed each year. A heart attack can kill up to a billion, and the scar in their place does not pump.']],
    told: { rate: 'The heart beats slower when you sleep, 60 to 100 times a minute at rest, and faster when you run.', beat: 'Gap junctions make heart cells beat together.', extra: 'In long recordings, most people have an extra beat now and then. It starts in the ventricle and comes too early. The heart usually pauses after it.', run: 'The heart beats faster when you run.' },
    steps: { rate: 'Set your Hz until you match the tissue.', beat: 'Now tap when the ring closes around you.', extra: 'Tap when the ring closes. Extra beats come too early: let them pass, and the pause after them too.', run: 'You run and the heart speeds up. Keep tapping when the ring closes.' },
    rounds: [{ name: 'Asleep', hz: [0.8, 0.9, 1.0] }, { name: 'At rest', hz: [1.0, 1.1, 1.2, 1.3] }, { name: 'Running', hz: [1.5, 1.6, 1.7], to: [2.2, 2.3, 2.4] }],
    hints: { fast: 'You beat faster than the tissue.', slow: 'You beat slower than the tissue.', hold: 'That fits. Stay there.', tap: 'Wait for the ring, then tap.', good: 'In time. A gap junction opens.', early: 'Too early.', late: 'Too late.', extra: 'An extra beat! Let it pass.', fooled: 'The heart pauses here. Wait for the ring.', missed: 'You missed a beat.', hit: 'You beat as one.' },
    cases: [
      ['sinus', 'Why the rhythm matters', 'The heart pumps well only when its cells contract in order: first the atria, then the ventricles. At rest that is 60 to 100 times a minute.'],
      ['af', 'Atrial fibrillation', 'The atria quiver instead of pumping together. The small P wave is gone and the beats come at random. Blood can clot in the atria and cause a stroke.'],
      ['block', 'Complete heart block', 'The signal from the atria no longer reaches the ventricles, so they beat slowly on their own. A pacemaker can take over.'],
      ['vt', 'Ventricular tachycardia', 'A circuit in the ventricle takes over, often around the scar of a heart attack. The heart beats dangerously fast, and it can turn deadly.'],
      ['vf', 'Ventricular fibrillation', 'The ventricles only quiver and the circulation collapses. This is a cardiac arrest, and every minute without a shock counts.', 'Shock', 'The shock stops the chaotic waves, so a regular rhythm can return. The sooner it comes, the better it works.']],
    win: ['One heartbeat', 'Gap junctions link your cells, so they beat as one. The heart can hardly grow new muscle cells, so every one of them counts.'] },

  // ── the immune cells: each one fights in its own way. No numbers in the games themselves, only in the texts ──
  macrophage: { name: 'Lung', project: 'semmelweis', link: 'See my blood cancer samples',
    parts: ['The lungs', 'Its cells', 'You', 'One meal', 'Your turn', 'When it goes wrong'],
    organ: 'Every breath carries dust and germs into tiny air sacs. Macrophages crawl from one air sac to the next and clear away what does not belong there.',
    who: [
      ['macrophage', 'Macrophage', 'Eats germs, debris and used surfactant, the film that lines the air sacs.'],
      ['type1', 'Type 1 cell', 'Thin and flat. It covers most of the air sac and lets oxygen pass into the blood.'],
      ['type2', 'Type 2 cell', 'Makes surfactant, which keeps the air sacs from collapsing. It can also replace damaged cells.'],
      ['endothelial', 'Endothelial cell', 'Lines the capillary on the other side, where the blood picks up the oxygen.'],
      ['neutrophil', 'Neutrophil', 'Comes in from the blood during an infection. When it dies, macrophages clear it away.']],
    you: [
      ['receptors', 'Receptors', 'You check the surface of every cell you touch. Some signals say "eat me", others say "don\'t eat me".'],
      ['arms', 'Your membrane', 'It reaches around the target and closes over it. The target ends up in a bubble inside you, called a phagosome.'],
      ['lysosome', 'Lysosomes', 'Small bags of acid and enzymes. They merge with the phagosome and break down your meal.']],
    job: [
      ['find', '"Find me"', 'A dying cell releases signals such as ATP. You follow them to where they come from.'],
      ['read', '"Eat me"', 'A healthy cell keeps a fat called phosphatidylserine on the inside of its membrane. A dying cell turns it to the outside. That tells you to eat it.'],
      ['spare', '"Don\'t eat me"', 'Healthy cells carry a protein called CD47. It binds your receptor SIRPα and holds you back.'],
      ['eat', 'You eat', 'You close around the dying cell before it can burst, and digest it. What you gain from one meal helps you eat the next.'],
      ['calm', 'You calm things down', 'After the meal you release signals such as IL-10. They end the inflammation and help the tissue to heal.'],
      ['why', 'Why you matter', 'About 200 to 300 billion cells in your body die and are replaced every day. If no one cleared them, they would burst, leak and inflame the tissue.']],
    told: { eat: 'Dying cells show phosphatidylserine. Healthy cells show CD47.', mask: 'Tumour cells can hide behind extra CD47. An antibody can cover it.' },
    steps: { eat: 'Follow the signals to the dying cells and eat them before they burst. Spare the healthy ones.', mask: 'Tumour cells hide behind extra CD47. Fetch an antibody, unmask them, then eat them.' },
    hints: { swim: 'Swim to a cell to read its surface.', ps: 'Phosphatidylserine says "eat me". Hold on to it.', cd47: 'CD47 says "don\'t eat me". This cell is healthy.', bite: 'You hurt a healthy cell. The tissue gets inflamed.', burst: 'One burst before you got there. It leaks.', mask: 'Extra CD47 holds you back. Find an antibody.', ab: 'You carry an antibody. Take it to a tumour cell.', open: 'Unmasked. Now eat it.', eat: 'Keep holding.', hit: 'Eaten.', done: 'The tissue is clean.', over: 'Too much inflammation. Start this round again.' },
    cases: [
      ['healthy', 'Why clearing up matters', 'You eat dying cells before they leak, and nobody notices. These diseases show what happens when that fails, or when a cell tricks you.'],
      ['pap', 'Alveolar proteinosis', 'In this rare disease, macrophages in the lung cannot clear used surfactant. It fills the air sacs and makes it hard to breathe.'],
      ['athero', 'Atherosclerosis', 'In a narrowed artery, macrophages can fall behind. Dead cells pile up into a soft core. If the plaque tears, a clot can form.'],
      ['cancer', 'Cancer', 'Many tumour cells carry extra CD47. You touch them, feel "don\'t eat me" and move on.', 'Block CD47', 'An antibody covers the CD47 and you can eat them. In an early lymphoma trial about half of the patients responded. Two larger leukaemia trials were stopped because the antibody did not help.']],
    win: ['The lung is clean', 'You read every surface, ate the dying cells in time and saw through the disguise. Macrophages do this all over your body, every day.'] },

  neutrophil: { name: 'Infected lung', project: 'semmelweis', link: 'See my blood cancer samples',
    parts: ['The bone marrow', 'Its cells', 'You', 'One chase', 'Your turn', 'When it goes wrong'],
    organ: 'It fills the inside of your bones and makes your blood cells. By common estimates, that includes about 100 billion neutrophils a day.',
    who: [
      ['neutrophil', 'Neutrophil', 'Grows up here and leaves for the blood. It is one of the first cells to reach an infection.'],
      ['hsc', 'Blood stem cell', 'Renews itself, and its daughter cells can become any type of blood cell.'],
      ['stromal', 'Stromal cell', 'Sits next to the blood vessels and makes CXCL12, a signal that blood stem cells need.'],
      ['megakaryocyte', 'Megakaryocyte', 'A giant cell. Small pieces of it become platelets, which stop a bleeding.']],
    you: [
      ['nucleus', 'Lobed nucleus', 'Your nucleus is split into several lobes and is very flexible. This is thought to help you squeeze through narrow gaps.'],
      ['granules', 'Granules', 'Small bags of enzymes and other weapons. You carry them ready-made, so you can strike at once.'],
      ['sensors', 'Receptors', 'They pick up signals from infected or damaged tissue and tell you which way to crawl.']],
    job: [
      ['roll', 'You roll', 'Near an infection, the wall of the blood vessel puts out selectins. They catch you, and you roll along the wall.'],
      ['stick', 'You stop and slip out', 'Integrins hold you to the wall. Then you squeeze out of the vessel, usually between two of its cells.'],
      ['eat', 'You eat and kill', 'A mould spore is small enough to swallow. Inside you, an enzyme called NADPH oxidase makes reactive oxygen that is highly toxic to it.'],
      ['swarm', 'You call the others', 'A clump of fungus can be larger than you. With a signal called LTB4 you call more neutrophils, and you attack it together as a swarm.'],
      ['net', 'Your last weapon', 'You can also throw a net. Your DNA swells until it tears your nucleus and your membrane, and spills out as a sticky web that holds the fungus back.'],
      ['why', 'Why you matter', 'Mould spores are everywhere, and we breathe them in often. With enough neutrophils you rarely notice. With too few, the mould can grow into the lung and its blood vessels.']],
    told: { roll: 'Selectins slow a neutrophil down in the blood, and integrins stop it.', spores: 'A neutrophil can swallow spores, but not long threads.', net: 'Nets of DNA help a swarm to hold back growing fungus.' },
    steps: { roll: 'The blood sweeps you along. Grab each selectin as it reaches you to slow down.', spores: 'You are out. Swallow the spores before they grow into threads.', net: 'Threads are too long to swallow. Swim to a growing tip and hold to throw your net.' },
    hints: { ready: 'Wait for a selectin.', grab: 'Got it. You slow down.', miss: 'Missed. You speed up again.', stop: 'Integrins hold you. Now squeeze through.', eat: 'Swallowed and killed.', grow: 'A spore has grown a thread. It is too long to swallow.', lost: 'Too many grew. More spores land.', near: 'Hold to throw your net.', far: 'Get closer to a growing tip.', swell: 'Your DNA swells.', net: 'The net holds. The next neutrophil of the swarm takes over.', blank: 'The net caught nothing. The next neutrophil takes over.', vessel: 'The mould reached the blood vessel. Start this round again.', hit: 'The mould is held back.' },
    cases: [
      ['healthy', 'Why you need every weapon', 'You leave the blood, swallow spores and net the threads. In these diseases one of these steps is missing, or goes too far.'],
      ['neutropenia', 'Too few neutrophils', 'Chemotherapy often lowers their number. Then mould can grow through the lung with little to stop it.', 'Give G-CSF', 'This growth factor makes the bone marrow produce more neutrophils. It lowers the risk of fever and infection after chemotherapy.'],
      ['cgd', 'Chronic granulomatous disease', 'A gene fault stops NADPH oxidase, so neutrophils cannot make reactive oxygen. They swallow spores but cannot kill them well. A stem cell transplant can cure it.'],
      ['clots', 'Too many nets', 'Nets can also form inside blood vessels. Platelets and red blood cells get stuck in them, and this can help a clot to form.']],
    win: ['The mould is held back', 'You left the blood, swallowed the spores and gave your own DNA to stop the threads. Your bone marrow is already making the next billions.'] },

  dendritic: { name: 'Lymph node', project: 'semmelweis', link: 'See my blood cancer samples',
    parts: ['The lymph node', 'Its cells', 'You', 'One message', 'Your turn', 'When it goes wrong'],
    organ: 'You have about 300 to 600 of them, depending on the estimate. Here dendritic cells show T cells what they found in the tissue.',
    who: [
      ['dendritic', 'Dendritic cell', 'Collects pieces of what it finds in the tissue and brings them here.'],
      ['tcell', 'T cell', 'Looks for the one piece that fits its receptor. Very few T cells fit the same piece.'],
      ['bcell', 'B cell', 'Gathers in areas called follicles. With help from T cells, it learns to make better antibodies.'],
      ['reticular', 'Reticular cell', 'Builds the scaffold of the lymph node and makes CCL21, a signal that guides T cells and dendritic cells.']],
    you: [
      ['arms', 'Long arms', 'You keep stretching them out and pulling them back. That way you reach far more T cells.'],
      ['mhc', 'MHC molecules', 'Small holders on your surface. Each carries a short piece of protein for the T cells to read.'],
      ['alarm', 'Alarm receptors', 'They notice signs of danger, such as parts of a virus or damaged tissue.']],
    job: [
      ['sample', 'You sample', 'In the tissue you keep swallowing bits of what is around you, including the remains of infected cells.'],
      ['alarm', 'The alarm goes off', 'Your receptors notice a virus. You mature: you swallow less and put more MHC molecules on your surface.'],
      ['travel', 'You travel', 'You now carry a receptor called CCR7. It follows the signals CCL19 and CCL21 through the lymph vessels to a lymph node.'],
      ['show', 'You show the piece', 'T cells crawl past and test it. As few as one in 100,000 to one in a million of them may recognise it.'],
      ['signals', 'You give three signals', 'The right piece is the first signal. Proteins on your surface give the second, and messengers called cytokines the third.'],
      ['why', 'Why you matter', 'You wake the T cells that have never met an enemy before. In mice, one such T cell can multiply up to 400,000 times.']],
    told: { search: 'Only a few T cells recognise the same piece.', signals: 'A T cell needs the right piece, a second signal and cytokines. Then it multiplies.' },
    steps: { search: 'You carry a piece of a virus. Swim to the T cells and find the receptor that fits it.', signals: 'It fits. Hold on until you have given all three signals.' },
    hints: { swim: 'The virus is spreading. Test a T cell.', look: 'Do the shapes fit? Then hold on.', yes: 'It fits! Hold on.', wrong: 'It does not fit. You lost time.', early: 'You let go too early. It needs all three signals.', hit: 'It multiplies and leaves to fight the virus.', over: 'The virus spread too far. Start this round again.' },
    cases: [
      ['healthy', 'When there is no alarm', 'You also show pieces of healthy cells. Without an alarm, this helps T cells learn to leave them alone. That is called tolerance.'],
      ['asthma', 'Allergic asthma', 'Dendritic cells show T cells harmless things such as pollen or dust, as if they were dangerous. The T cells then keep the airways inflamed.'],
      ['cancer', 'Cancer', 'Some tumours have hardly any dendritic cells inside. In mice, T cells then do not find their way in, and the tumour keeps growing.', 'Give a vaccine', 'A personal mRNA vaccine carries the code for pieces of the tumour. In a first small trial in pancreatic cancer, it raised new T cells in 8 of 16 patients.']],
    win: ['Message delivered', 'You found the T cells that fit and gave them all three signals. Without you, most of them would never have known about the virus.'] },

  tcell: { name: 'Infected airway', project: 'semmelweis', link: 'See my blood cancer samples',
    parts: ['The thymus', 'Its cells', 'You', 'One kill', 'Your turn', 'When it goes wrong'],
    organ: 'This is the school of the T cells, just above the heart. By estimate, more than 90% of them die here, because their receptor is useless or would attack your own body.',
    who: [
      ['tcell', 'Killer T cell', 'Kills infected cells and cancer cells.'],
      ['helper', 'Helper T cell', 'Supports other immune cells. Without it, B cells could not make their best antibodies.'],
      ['regulatory', 'Regulatory T cell', 'Holds other immune cells back, so they do not attack healthy tissue.'],
      ['epithelial', 'Thymic epithelial cell', 'Shows young T cells pieces from all over the body. T cells that react too strongly are removed.']],
    you: [
      ['tcr', 'Your receptor', 'It reads the short pieces of protein that cells show on their surface, held by MHC molecules.'],
      ['granules', 'Killer granules', 'They carry perforin, which makes holes, and granzymes, which start the death of the target.'],
      ['brake', 'PD-1, your brake', 'It keeps you from going too far. Some tumours press it to stop you.']],
    job: [
      ['scan', 'You check', 'You crawl over the cells and read what they show. Healthy cells show pieces of themselves, so you move on.'],
      ['match', 'You find it', 'This cell shows a piece of a virus, and it fits your receptor. The virus is making copies of itself inside.'],
      ['dock', 'You aim', 'You press yourself against the cell and send your granules to the point of contact, the immunological synapse.'],
      ['shoot', 'You shoot', 'Perforin opens the membrane of the target and granzymes get in. They switch on its own death programme.'],
      ['next', 'You move on', 'Your own membrane keeps perforin off, so you survive. Tumour cells can repair small damage, so it often takes several hits from several T cells.'],
      ['why', 'Why you matter', 'Killing the infected cells takes away the place where the virus makes its copies. Some of you stay for a long time as memory cells, ready to multiply again.']],
    told: { spread: 'Killer T cells find infected cells by the pieces of virus they show.', tumour: 'PD-L1 on tumour cells holds T cells back. Several hits add up.' },
    steps: { spread: 'Touch the cells to read them. Shoot the infected ones before the virus spreads.', tumour: 'Tumour cells press your brake with PD-L1. Fetch an antibody, then hit each of them three times before it repairs itself.' },
    hints: { swim: 'Get close to a cell to read it.', self: 'It shows only its own pieces. Leave it.', virus: 'A piece of virus! Shoot.', miss: 'That cell was healthy. You lost time.', hit: 'Killed. Its neighbours are safe.', brake: 'PD-L1 presses your brake. Find an antibody.', free: 'Your brake is blocked for a while. Go!', go: 'A tumour cell. Shoot!', one: 'Damaged. Hit it again before it repairs.', heal: 'It repaired the damage.', slow: 'The antibody has worn off. Fetch another.', done: 'The spread is stopped.', over: 'The virus is everywhere. Start this round again.' },
    cases: [
      ['healthy', 'Why aim matters', 'You find the infected cells and spare the healthy ones next to them. In these diseases you get tired, hit the wrong cells or see nothing.'],
      ['exhaustion', 'Exhaustion', 'In cancer and in long infections, T cells meet their target for too long. They slow down and hardly kill any more.', 'Release the brake', 'Antibodies against PD-1 or PD-L1 bring part of the T cells back to work. This has changed the treatment of cancer, but it helps only some of the patients.'],
      ['t1d', 'Type 1 diabetes', 'T cells take part in destroying the beta cells of the pancreas, which make insulin. Why this starts is still not clear.'],
      ['hide', 'Tumours that hide', 'Some tumour cells stop showing MHC molecules. Killer T cells can no longer see them. Natural killer cells can.']],
    win: ['The spread is stopped', 'You read the cells, killed the infected ones and spared their neighbours. Your memory cells stay behind in case the virus comes back.'] },

  nk: { name: 'Liver', project: 'semmelweis', link: 'See my blood cancer samples',
    parts: ['The liver', 'Its cells', 'You', 'One check', 'Your turn', 'When it goes wrong'],
    organ: 'Nearly 80% of its blood comes from the gut, full of foreign molecules. Natural killer cells keep watch: in humans they are almost half of the lymphocytes in the liver.',
    who: [
      ['nk', 'Natural killer cell', 'Checks the cells it meets. It can kill stressed, infected and cancerous cells without having seen them before.'],
      ['hepatocyte', 'Liver cell', 'Two thirds of all the cells here. They make bile and proteins and control sugar and fat in the blood.'],
      ['endothelial', 'Endothelial cell', 'Lines the fine blood channels. Its wall has small pores, so the blood can reach the liver cells.'],
      ['macrophage', 'Kupffer cell', 'The macrophage of the liver. It catches germs and debris from the blood.'],
      ['stellate', 'Stellate cell', 'Stores vitamin A. When the liver is damaged, it makes scar tissue.']],
    you: [
      ['brakes', 'Brakes', 'Receptors such as KIR and NKG2A. They read MHC class I, a kind of ID that healthy cells show, and hold you back.'],
      ['gas', 'Triggers', 'Receptors such as NKG2D. They read stress signals that infected or cancerous cells put on their surface.'],
      ['granules', 'Killer granules', 'Filled with perforin and granzymes, as in a killer T cell. Yours are loaded before you ever meet a target.']],
    job: [
      ['check', 'You check the ID', 'Healthy cells show MHC class I. It presses your brake, and you let them go.'],
      ['missing', 'The ID is missing', 'Some tumour cells and infected cells take MHC class I off to hide from T cells. That releases your brake.'],
      ['stress', 'You see the stress', 'Stressed cells put up proteins called MICA and MICB. They bind your receptor NKG2D and push you to attack.'],
      ['tag', 'You read the tag', 'Your receptor CD16 grabs antibodies that stick to a cell. It is your strongest trigger.'],
      ['kill', 'You decide', 'You add up brakes and triggers. If the triggers win, you kill, and then you can go on to the next target.'],
      ['why', 'Why you matter', 'You catch cells that killer T cells cannot see. You also help to stop tumour cells that travel through the body before they settle.']],
    told: { id: 'Missing MHC class I releases the brake of a natural killer cell.', stress: 'Stress signals and antibodies push a natural killer cell to attack.', mask: 'Tumour cells can borrow MHC class I from platelets, show more HLA-E or shed MICA.' },
    steps: { id: 'Check the ID of each cell. Kill the ones without MHC class I and let the others go.', stress: 'Infected cells can keep their ID. Look for stress signals and antibody tags too.', mask: 'Now the tumour cells wear masks. Look closer before you decide.' },
    hints: { next: 'Next cell.', ask: 'Let it go or kill it?', healthy: 'Right. It is healthy.', missing: 'Right. No MHC class I, so nothing holds you back.', stress: 'Right. The stress signals beat the brake.', tag: 'Right. Your CD16 grabbed the antibodies.', platelet: 'Right. The MHC class I belonged to platelets on its surface.', hlae: 'Right. It hid behind HLA-E, but the stress signals are there.', shed: 'Right. It had cut off its stress signals.', hurt: 'That cell was healthy: it had its ID and no stress signals.', escMissing: 'It got away. It had no MHC class I.', escStress: 'It got away. It was full of stress signals.', escTag: 'It got away. It was covered in antibodies.', escMask: 'It got away. Its ID was a mask.', look: 'You look closer.', lookClean: 'Nothing hidden here.', slip: 'The mask slips!', over: 'Three mistakes. Start this round again.', hit: 'No one got past you.' },
    labels: { kill: 'Kill', spare: 'Let go', look: 'Look', mhc: 'MHC class I', stress: 'Stress signals', tag: 'Antibodies', platelet: 'Platelets', hlae: 'HLA-E', shed: 'Shed MICA' },
    cases: [
      ['healthy', 'Why the balance matters', 'Too much brake and tumour cells slip past. Too little and healthy cells get hurt. Tumours know how to tip this balance.'],
      ['shed', 'Cut-off signals', 'Many tumours cut MICA and MICB off their surface. You can no longer see that something is wrong.', 'Stop the cutting', 'An antibody blocks the place where they are cut. In mice, the signals stayed on the cells and natural killer cells slowed the tumours.'],
      ['hlae', 'A false ID', 'Some tumour cells show extra HLA-E. It presses your brake NKG2A, even while they travel in the blood.', 'Block NKG2A', 'With the brake covered you attack them again in the lab. In patients it is harder: a large trial in head and neck cancer did not show longer survival.'],
      ['deficiency', 'No natural killer cells', 'A few people are born without working natural killer cells. Herpes viruses, which most of us carry without trouble, can kill them.']],
    win: ['No one got past you', 'You checked the ID, read the stress signals and saw through the masks. This is how your natural killer cells find cells that T cells miss.'] },

  bcell: { name: 'Germinal centre', project: 'semmelweis', link: 'See my lymphoma samples',
    parts: ['The germinal centre', 'Its cells', 'You', 'One antibody', 'Your turn', 'When it goes wrong'],
    organ: 'These bright spots light up inside a lymph node after an infection or a vaccine. Here B cells change their antibodies, and the best ones are kept.',
    who: [
      ['bcell', 'B cell', 'Carries its antibody on its surface as a receptor and keeps changing it.'],
      ['helper', 'Helper T cell', 'Gives help to only a few B cells. The ones that get it survive and divide.'],
      ['fdc', 'Follicular dendritic cell', 'Holds pieces of the virus on its long arms, so B cells can test their receptor.'],
      ['macrophage', 'Macrophage', 'Eats the many B cells that fail the test.'],
      ['plasma', 'Plasma cell', 'What a B cell can turn into. It releases about 1,000 antibodies every second.']],
    you: [
      ['receptor', 'Your receptor', 'An antibody that sits in your membrane. Human B cells can make at least a trillion different ones.'],
      ['genes', 'Antibody genes', 'An enzyme called AID changes them on purpose. They mutate about a million times faster than the rest of your DNA.'],
      ['mhc', 'MHC molecules', 'They show helper T cells a piece of what your receptor caught.']],
    job: [
      ['meet', 'You meet the virus', 'Your receptor happens to fit it a little. You swallow what you caught and show a piece to a helper T cell.'],
      ['mutate', 'You change', 'You divide, and your antibody genes mutate at random. Most changes make the fit worse. A few make it better.'],
      ['test', 'You are tested', 'You go back to the follicular dendritic cells. If you fit better, you are more likely to get help from a T cell.'],
      ['lose', 'Most of you lose', 'B cells without help die and are eaten by macrophages. The winners divide and go round again.'],
      ['plasma', 'You become a factory', 'Some winners turn into plasma cells and release their antibodies into the blood. Others stay as memory cells.'],
      ['why', 'Why you matter', 'Antibodies can keep a virus from entering your cells. Some plasma cells live for decades, so one infection or vaccine can protect you for a long time.']],
    told: { pick: 'In each round, B cells with a better fit are kept.', shoot: 'Mutations can make an antibody bind a virus better and block it better.' },
    steps: { pick: 'Your receptor mutated. Keep the one that fits the virus best.', shoot: 'Now shoot your antibodies. Cover each virus before it reaches the cells.' },
    hints: { pick: 'Compare the shapes.', best: 'The best fit. It gets help and divides.', worse: 'This one fits worse. It dies, and a macrophage eats it. Choose again.', ok: 'It fits, but another one fits better. Choose again.', weak: 'A weak fit. Many antibodies fall off again.', mid: 'A better fit. More of them hold on.', strong: 'A strong fit. They hold on firmly.', block: 'Blocked. It cannot enter a cell any more.', in: 'A virus got into a cell.', over: 'Too many got in. Try again.', hit: 'All the viruses are blocked.' },
    cases: [
      ['healthy', 'What a vaccine does', 'It shows you a harmless piece of the virus, so you can train before you meet it. After an mRNA vaccine, germinal centres kept working for at least 12 weeks.'],
      ['lupus', 'Lupus', 'B cells make antibodies against parts of the body\'s own cell nuclei. These form clumps that settle in organs and damage them, for example the kidneys.'],
      ['lymphoma', 'Lymphoma', 'Changing genes is risky. Mistakes can hit other genes too, and most B cell cancers start in germinal centres.', 'Send CAR T cells', 'These are T cells changed in the lab to recognise CD19 on B cells. They have cleared lymphomas in patients after other treatments had failed.'],
      ['xla', 'No B cells', 'Boys with a fault in the BTK gene have almost no B cells and no antibodies, so infections keep coming back.', 'Give antibodies', 'Antibodies from donors lower the risk of severe infections. They have to be given regularly, because the body cannot make its own.']],
    win: ['Every virus is blocked', 'You changed, were tested and came out with a better antibody. If the same virus returns, you will be ready much sooner.'] },

  // ── the wall, the gut and the marrow
  endothelial: { name: 'Blood-brain barrier', project: 'oxford', link: 'See my blood-brain barrier models',
    parts: ['The brain', 'Around the wall', 'You', 'One delivery', 'Your turn', 'When the wall fails'],
    organ: 'Its blood vessels add up to about 640 km. In the finest ones, the wall is a single layer of cells that decides what gets into the brain.',
    who: [
      ['endothelial', 'Endothelial cell', 'Forms the wall of the vessel. It is sealed tightly to its neighbours.'],
      ['pericyte', 'Pericyte', 'Sits on the outside of the capillary and helps to keep the wall tight.'],
      ['astrocyte', 'Astrocyte', 'Wraps its endfeet around the vessel. In mice, the wall leaks when astrocytes are lost.'],
      ['macrophage', 'Perivascular macrophage', 'Lives in the narrow space around the vessels and swallows what should not be there.'],
      ['tcell', 'T cell', 'Keeps watch at the borders of the brain. The wall strictly controls which immune cells get through.']],
    you: [
      ['junctions', 'Tight junctions', 'They zip you to your neighbours, so hardly anything slips through between you. Claudin-5 is one of their main proteins.'],
      ['door', 'Doors', 'Carrier proteins for what the brain needs. The one for sugar is called GLUT1.'],
      ['pump', 'Pumps', 'Proteins such as P-glycoprotein. They push unwanted molecules back into the blood.']],
    job: [
      ['seal', 'You close the gaps', 'Tight junctions seal you to your neighbours. What dissolves in water can hardly slip through between you, so it has to go past your control.'],
      ['oxygen', 'Oxygen needs no door', 'Small molecules that dissolve in fat, such as oxygen, pass straight through your membrane.'],
      ['sugar', 'You let sugar in', 'Glucose is the main fuel of the brain, but it cannot get through your membrane alone. GLUT1 carries it into you from the blood and out again on the brain side.'],
      ['iron', 'You ferry iron', 'Iron travels in the blood on a protein called transferrin. Your receptors catch it, and you take it in with a small bubble of membrane.'],
      ['pump', 'You throw things out', 'Some foreign molecules do slip into you. P-glycoprotein and other pumps push them back into the blood.'],
      ['why', 'Why you matter', 'You let fuel in and keep toxins, blood cells and germs out. You are so strict that more than 98% of small-molecule drugs do not get in either.']],
    told: { sugar: 'Glucose cannot cross on its own. GLUT1 carries it.', sort: 'Pumps push many foreign molecules back into the blood.', leak: 'Inflammation can open tight junctions, and the wall starts to leak.' },
    steps: { sugar: 'Slide along the wall and catch the glucose with your door, GLUT1.', sort: 'Now toxins come too. Use the door for glucose and the pump for toxins.', leak: 'Inflammation opens gaps between you and your neighbours. Stay at a gap to close it, and keep sorting.' },
    hints: { fuel: 'Glucose is in. The brain can use it.', out: 'Thrown back into the blood.', shut: 'The door does not fit a toxin. Use the pump.', waste: 'The pump does not let glucose in. Use the door.', leak: 'A toxin got into the brain.', gap: 'A gap has opened. Swim to it and stay there.', sealed: 'Sealed again.', done: 'The brain is fed and safe.', over: 'Too many toxins got in. Start this round again.', empty: 'The brain ran out of fuel. Start this round again.' },
    cases: [
      ['healthy', 'When the wall holds', 'Fuel gets in, and toxins and germs stay out. Each of these problems is about a different part of the wall.'],
      ['ms', 'Multiple sclerosis', 'Early in the disease the wall leaks where it is inflamed, and immune cells get into the brain. There they attack the myelin.', 'Block their grip', 'The antibody natalizumab keeps immune cells from holding on to the wall. Relapses become rarer, but a dangerous brain infection called PML can follow.'],
      ['glut1', 'GLUT1 deficiency', 'Some children are born with too few working doors for sugar. Their brain runs short of fuel, which can cause seizures and problems with movement.', 'Change the fuel', 'On a ketogenic diet, which is very high in fat, the body makes ketones. The brain can use them as fuel in place of glucose.'],
      ['tumour', 'A wall that is too good', 'The wall also keeps out many drugs that could help against a brain tumour.', 'Use ultrasound', 'Ultrasound with tiny gas bubbles opens the wall for a short time. In a first trial, about four to six times more of two cancer drugs reached the brain.']],
    win: ['The wall holds', 'You let the fuel in, threw the toxins out and closed the gaps. Without you, the brain would be open to whatever is in the blood.'] },

  entero: { name: 'Small intestine', project: 'mimetas', link: 'See my gut model project',
    parts: ['The gut', 'Its cells', 'You', 'One meal', 'Your turn', 'When it goes wrong'],
    organ: 'The small intestine is where most of your food gets into the body. Its lining is only one cell thick. It has to let food in and keep germs out.',
    who: [
      ['entero', 'Enterocyte', 'Takes up nutrients. It is the most common cell of the lining.'],
      ['goblet', 'Goblet cell', 'Makes the mucus that covers and protects the lining.'],
      ['paneth', 'Paneth cell', 'Sits at the bottom of small pits called crypts, next to the stem cells. It releases proteins that kill germs.'],
      ['stem', 'Gut stem cell', 'Divides about once a day and keeps making new cells for the lining.'],
      ['eec', 'Enteroendocrine cell', 'Scattered between the others. It reports on your meal with hormones such as GLP-1.']],
    you: [
      ['brush', 'Microvilli', 'Tiny fingers, packed closely on top of you. They give you more surface to take up food.'],
      ['enzymes', 'Enzymes', 'They sit on the microvilli and cut double sugars into single ones, which you can take up.'],
      ['carrier', 'SGLT1', 'A carrier protein. It takes in one glucose together with two sodium ions.']],
    job: [
      ['cut', 'You cut', 'Many sugars in food come in pairs. Table sugar is glucose plus fructose, and milk sugar is glucose plus galactose. Your enzymes split them.'],
      ['in', 'You take them in', 'SGLT1 brings in glucose and galactose, pulled along by sodium. Fructose has its own door, GLUT5.'],
      ['out', 'You pass them on', 'On your other side, a door called GLUT2 lets the sugars out, and the blood carries them away.'],
      ['pump', 'You pump', 'The sodium has to leave again. Your pumps push it out, so that more sodium can come in and pull sugar with it.'],
      ['renew', 'You make room', 'After three to five days your work is done and you are shed into the gut. New cells from the stem cells take your place.'],
      ['why', 'Why you matter', 'Food can only feed the body once it has crossed the gut wall. You bring it across, and you are also part of the barrier that keeps germs out.']],
    told: { bread: 'Table sugar is glucose plus fructose. Maltose, from starch, is two glucose.', milk: 'Milk sugar is glucose plus galactose. Lactase cuts it.', feast: 'Sodium pulls the sugar in, and pumps push the sodium out again.' },
    steps: { bread: 'Cut each sugar with the enzyme that fits. Then hold to take up the single sugars.', milk: 'Milk sugar comes too, and it needs lactase. Keep an eye on your sodium.', feast: 'A big meal. Cut fast, take the sugars up, and let go when your sodium gets high.' },
    hints: { cut: 'Cut. Now hold to take the sugars up.', wrong: 'This enzyme does not fit. Look at the shapes.', none: 'No sugar in reach yet.', lost: 'That sugar moved on to the colon.', full: 'Too much sodium inside. Let go, so your pumps can work.', in: 'It is on its way to the blood.', done: 'The meal has reached the blood.', over: 'Too much sugar moved on. Start this meal again.' },
    cases: [
      ['healthy', 'When the gut works', 'Food is cut, taken up and passed on, and the lining stays closed. In these diseases one of these steps fails.'],
      ['lactose', 'Lactose intolerance', 'By estimate, about two thirds of adults cannot digest milk sugar well. It moves on to the colon, where bacteria turn it into gas.', 'Take lactase', 'A tablet brings the missing enzyme and cuts the milk sugar in the gut. It can ease the symptoms, but the effect is modest.'],
      ['coeliac', 'Coeliac disease', 'Gluten, a protein in wheat, sets off an immune reaction against the lining. The villi, the folds that take up food, shrink.', 'Leave out gluten', 'Without gluten the lining can recover, but it takes time. In adults, about a third had healed after two years and two thirds after five.'],
      ['ibd', "Crohn's disease", 'The gut stays inflamed, and its wall lets more through than it should. People can have a leaky gut years before they fall ill. The cause is still unknown.'],
      ['cholera', 'Severe diarrhoea', 'The cholera toxin makes gut cells push out salt, and water follows. Without treatment, more than half of the people with severe cholera die.', 'Sugar and salt', 'SGLT1 still works, so sugar pulls salt back in, and water follows. With enough fluid, by mouth or into a vein, far fewer than 1 in 100 die.']],
    win: ['The meal is in', 'You cut the sugars, took them in with sodium and passed them on to the blood. In a few days a new cell will do the same in your place.'] },

  hsc: { name: 'Bone marrow', project: 'poiesy', link: 'See Poiesy',
    parts: ['The bone marrow', 'The niche', 'You', 'The way home', 'Your turn', 'When it goes wrong'],
    organ: 'Your blood is made inside your bones. In adults this happens mostly in the ribs, the breastbone, the spine and the back of the pelvis.',
    who: [
      ['hsc', 'Blood stem cell', 'Can copy itself and make every kind of blood cell. It rests most of the time.'],
      ['reticular', 'Stromal cell', 'Makes CXCL12 and SCF, two signals that keep the stem cells in place and healthy.'],
      ['endothelial', 'Endothelial cell', 'Lines the blood vessels of the marrow. Its signals help to maintain the stem cells next to them.'],
      ['megakaryocyte', 'Megakaryocyte', 'A giant cell that makes platelets. In mice it also helps to keep stem cells at rest.'],
      ['macrophage', 'Macrophage', 'Helps red cells to mature. It gives them iron and eats the nucleus they push out.']],
    you: [
      ['antenna', 'CXCR4', 'Your antenna for CXCL12, the signal that leads you to the marrow and keeps you there.'],
      ['sleep', 'Deep sleep', 'You divide only rarely. This rest helps to protect your DNA from damage.'],
      ['choice', 'An open future', 'Your daughter cells can become red cells, platelets or any of the white blood cells.']],
    job: [
      ['float', 'You are in the blood', 'This is how it goes after a stem cell transplant. You float in the blood of another person and have to find the bone marrow by yourself.'],
      ['follow', 'You follow a signal', 'Cells in the marrow release CXCL12. You move to where there is more of it.'],
      ['hold', 'You hold on', 'Sticky proteins on the vessel wall, such as E-selectin, slow you down. Then you squeeze through the wall into the marrow.'],
      ['settle', 'You move in', 'You settle next to cells that give you CXCL12 and SCF. This place is called the niche.'],
      ['divide', 'You divide', 'When you divide, one daughter can stay a stem cell while the other goes on to become blood.'],
      ['why', 'Why you matter', 'The body replaces about 330 billion cells a day, and almost 90% of them are blood cells. By one estimate, 50,000 to 200,000 stem cells like you supply the white blood cells.']],
    told: { home: 'Stem cells find the marrow by following CXCL12.', day: 'Red cells last about 120 days, platelets 8 to 10 days, and neutrophils, a kind of white cell, about a day.', alarm: 'Blood loss and infections call for more blood cells. Stem cells that divide too much can wear out.' },
    steps: { home: 'Follow the CXCL12 signal to the marrow and find a free niche.', day: 'Keep all three kinds of blood cell going. Each one costs you a stem cell, so copy yourself in time.', alarm: 'First a wound, then an infection. Make what the body needs, and do not use up your stem cells.' },
    hints: { warm: 'The signal gets stronger.', cold: 'The signal gets weaker. Turn around.', taken: 'This niche is taken. Look for another one.', stay: 'A free niche! Stay here to move in.', settled: 'You are home.', copy: 'You copied yourself.', full: 'The niches are full. There is no room for more stem cells.', last: 'You are the last stem cell. Copy yourself first.', made: 'New blood is on its way.', wound: 'A wound! Platelets and red cells are being lost.', germs: 'An infection! White cells are being used up fast.', calm: 'The body has all the blood it needs.', over: 'The blood ran out. Start this round again.' },
    cases: [
      ['healthy', 'When the marrow works', 'New blood cells replace the worn-out ones, and the stem cells last. In these diseases the supply fails, or its cells are faulty.'],
      ['aplastic', 'Aplastic anaemia', 'In most cases the immune system seems to attack the stem cells. The marrow empties and fills with fat, and too few blood cells are made.', 'Give stem cells', 'Stem cells from a healthy donor move into the marrow and make blood again. This cures many patients, but the new immune cells can sometimes attack the body.'],
      ['sickle', 'Sickle cell disease', 'A mutation in the gene for haemoglobin makes the red cells bend into a sickle shape. They break easily and can block small vessels.', 'Edit the stem cells', "CRISPR switches a second kind of haemoglobin back on in the patient's own stem cells. In one trial, 29 of 30 patients had no pain crisis for at least a year."],
      ['clone', 'One clone takes over', 'With age, a stem cell with a mutation can outgrow the others. About 0.5% of these people get a blood cancer each year, roughly ten times more than usual.']],
    win: ['The supply is safe', 'You found your way home, made what the body needed and kept enough stem cells for later. All your blood goes back to cells like you.'] },
};
// Words for the brain world: the word (A to Z only, 11 letters at most), its clue, and the round it comes in, from 0 (well known) to 2 (hard)
export const WORDS = [
  ['SYNAPSE', 'Where one neuron passes its signal to the next', 1], ['AXON', 'The long fibre that carries the signal away', 1], ['DENDRITE', 'The branches that receive signals', 1],
  ['MYELIN', 'The fatty layer that speeds up signals', 1], ['VESICLE', 'The tiny bubble that stores transmitter', 2], ['RECEPTOR', 'The protein a transmitter binds to', 1],
  ['DOPAMINE', "The transmitter that runs low in Parkinson's disease", 0], ['SEROTONIN', 'The transmitter many antidepressants act on', 0], ['GLUTAMATE', "The brain's main excitatory transmitter", 1], ['GABA', "The brain's main inhibitory transmitter", 2],
  ['SODIUM', 'The ion that rushes in when a neuron fires', 0], ['POTASSIUM', 'The ion that flows out to reset a neuron after it fires', 0], ['CALCIUM', 'The ion that makes a neuron release its transmitter', 0],
  ['ASTROCYTE', 'The star-shaped helper cell', 2], ['MICROGLIA', "The brain's own immune cells", 2], ['HIPPOCAMPUS', 'It helps turn experiences into memories', 1], ['CEREBELLUM', 'It fine-tunes movement, at the back of the brain', 1],
  ['AMYGDALA', 'The almond-shaped region involved in fear', 2], ['CORTEX', 'The folded outer layer of the brain', 0], ['THALAMUS', 'Most senses pass through it on the way up', 2], ['RETINA', 'The tissue in the eye that senses light', 0],
  ['REFLEX', 'A quick reaction that does not wait for the brain', 0], ['AMYLOID', "The protein in the plaques of Alzheimer's disease", 2], ['ORGANOID', 'A mini tissue grown from stem cells', 2],
];
