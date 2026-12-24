// ─────────────────────────────────────────────────────────────
//  Everything the game says. Edit this file to change projects, links and cells.
//  Plain text only, no HTML. Keep summaries to a sentence or two.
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
  entero: { name: 'Gut cell', color: '#ab8cff', r: 1.35, speed: 1, act: 'Squeeze', recipe: 'Activin A, R-spondin-1', fact: 'Its microvilli soak up nutrients.' },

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

// ── the papers behind every pickup and cue ───────────────────
const R = (authors, year, title, journal, doi, url) => ({ authors, year, title, journal, doi, url });
export const SCIENCE = [
  { cell: 'ipsc', why: 'OCT4, SOX2, KLF4 and c-MYC turn fibroblasts into stem cells. Reset does the same.', refs: [
    R('Takahashi K, Yamanaka S', 2006, 'Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors', 'Cell 126(4):663–676', '10.1016/j.cell.2006.07.024'),
    R('Takahashi K et al.', 2007, 'Induction of pluripotent stem cells from adult human fibroblasts by defined factors', 'Cell 131(5):861–872', '10.1016/j.cell.2007.11.019')] },
  { cell: 'neuron', why: 'Dual-SMAD inhibition makes cells neural. Retinoic acid patterns them further.', refs: [
    R('Chambers SM et al.', 2009, 'Highly efficient neural conversion of human ES and iPS cells by dual inhibition of SMAD signaling', 'Nat Biotechnol 27(3):275–280', '10.1038/nbt.1529'),
    R('Wichterle H et al.', 2002, 'Directed differentiation of embryonic stem cells into motor neurons', 'Cell 110:385–397', '', 'https://pubmed.ncbi.nlm.nih.gov/?term=Wichterle+2002+Directed+differentiation+of+embryonic+stem+cells+into+motor+neurons')] },
  { cell: 'astrocyte', why: 'CNTF acts through JAK-STAT, and BMPs promote astroglial commitment.', refs: [
    R('Bonni A et al.', 1997, 'Regulation of gliogenesis in the central nervous system by the JAK-STAT signaling pathway', 'Science 278(5337):477–483', '', 'https://pubmed.ncbi.nlm.nih.gov/9334309/'),
    R('Gross RE et al.', 1996, 'Bone morphogenetic proteins promote astroglial lineage commitment by mammalian subventricular zone progenitor cells', 'Neuron 17(4):595–606', '10.1016/S0896-6273(00)80193-2'),
    R('Krencik R et al.', 2011, 'Specification of transplantable astroglial subtypes from human pluripotent stem cells', 'Nat Biotechnol 29(6):528–534', '10.1038/nbt.1877')] },
  { cell: 'endothelial', why: 'VEGF-A makes endothelial cells. Retinoic acid and shear stress tighten the barrier.', refs: [
    R('Lippmann ES et al.', 2012, 'Human blood-brain barrier endothelial cells derived from pluripotent stem cells', 'Nat Biotechnol 30(8):783–791', '10.1038/nbt.2247'),
    R('Lippmann ES et al.', 2014, 'A retinoic acid-enhanced, multicellular human blood-brain barrier model derived from stem cell sources', 'Sci Rep 4:4160', '10.1038/srep04160'),
    R('Patsch C et al.', 2015, 'Generation of vascular endothelial and smooth muscle cells from human pluripotent stem cells', 'Nat Cell Biol 17(8):994–1003', '10.1038/ncb3205'),
    R('Cucullo L et al.', 2011, 'The role of shear stress in blood-brain barrier endothelial physiology', 'BMC Neurosci 12:40', '10.1186/1471-2202-12-40')] },
  { cell: 'cardio', why: 'CHIR99021 switches Wnt on and IWP2 switches it off (the GiWi protocol).', refs: [
    R('Lian X et al.', 2012, 'Robust cardiomyocyte differentiation from human pluripotent stem cells via temporal modulation of canonical Wnt signaling', 'PNAS 109(27):E1848–E1857', '10.1073/pnas.1200250109')] },
  { cell: 'chondro', why: 'TGF-β3 and pressure work together. YAP/TAZ carry the mechanical signal.', refs: [
    R('Mackay AM et al.', 1998, 'Chondrogenic differentiation of cultured human mesenchymal stem cells from marrow', 'Tissue Eng 4(4):415–428', '10.1089/ten.1998.4.415'),
    R('Oldershaw RA et al.', 2010, 'Directed differentiation of human embryonic stem cells toward chondrocytes', 'Nat Biotechnol 28:1187–1194', '10.1038/nbt.1683'),
    R('Miyanishi K et al.', 2006, 'Effects of hydrostatic pressure and transforming growth factor-β3 on adult human mesenchymal stem cell chondrogenesis in vitro', 'Tissue Eng 12(6):1419–1428', '10.1089/ten.2006.12.1419'),
    R('Dupont S et al.', 2011, 'Role of YAP/TAZ in mechanotransduction', 'Nature 474(7350):179–183', '10.1038/nature10137'),
    R('Guilak F et al.', 2006, 'The pericellular matrix as a transducer of biomechanical and biochemical signals in articular cartilage', 'Ann N Y Acad Sci 1068', '10.1196/annals.1346.011')] },
  { cell: 'hsc', why: 'Cytokines with BMP-4 promote blood formation. Stem cells that engraft also need transcription factors.', refs: [
    R('Chadwick K et al.', 2003, 'Cytokines and BMP-4 promote hematopoietic differentiation of human embryonic stem cells', 'Blood 102(3):906–915', '10.1182/blood-2003-03-0832'),
    R('Sugimura R et al.', 2017, 'Haematopoietic stem and progenitor cells from human pluripotent stem cells', 'Nature 545(7655):432–438', '10.1038/nature22370')] },
  { cell: 'entero', why: 'Activin A makes endoderm. Wnt signalling and R-spondin-1 grow it into gut.', refs: [
    R("D'Amour KA et al.", 2005, 'Efficient differentiation of human embryonic stem cells to definitive endoderm', 'Nat Biotechnol 23(12):1534–1541', '10.1038/nbt1163'),
    R('Spence JR et al.', 2011, 'Directed differentiation of human pluripotent stem cells into intestinal tissue in vitro', 'Nature 470(7332):105–109', '10.1038/nature09691'),
    R('Sato T et al.', 2009, 'Single Lgr5 stem cells build crypt-villus structures in vitro without a mesenchymal niche', 'Nature 459(7244):262–265', '10.1038/nature07935')] },
  { cell: 'macrophage', why: 'Stem-cell-derived monocytes mature into macrophages with M-CSF. Dying cells call them in with a find-me signal.', refs: [
    R('Elliott MR et al.', 2009, 'Nucleotides released by apoptotic cells act as a find-me signal to promote phagocytic clearance', 'Nature 461(7261):282–286', '10.1038/nature08296'),
    R('van Wilgenburg B et al.', 2013, 'Efficient, long term production of monocyte-derived macrophages from human pluripotent stem cells under partly-defined and fully-defined conditions', 'PLoS ONE 8(8):e71098', '10.1371/journal.pone.0071098')] },
  { cell: 'neutrophil', why: 'Myeloid progenitors become neutrophils in the presence of G-CSF. In sterile injuries they take apart damaged vessels so new ones can grow.', refs: [
    R('Wang J et al.', 2017, 'Visualizing the function and fate of neutrophils in sterile injury and repair', 'Science 358(6359):111–116', '10.1126/science.aam9690'),
    R('Morishima T et al.', 2011, 'Neutrophil differentiation from human-induced pluripotent stem cells', 'J Cell Physiol 226:1283–1291', '10.1002/jcp.22456'),
    R('Brok-Volchanskaya VS et al.', 2019, 'Effective and rapid generation of functional neutrophils from induced pluripotent stem cells using ETV2-modified mRNA', 'Stem Cell Reports 13(6):1099–1110', '10.1016/j.stemcr.2019.10.007')] },
  { cell: 'dendritic', why: 'GM-CSF plus IL-4 is the classic recipe for dendritic cells. They pick up antigen from dying cells and present it to T cells.', refs: [
    R('Albert ML et al.', 1998, 'Dendritic cells acquire antigen from apoptotic cells and induce class I-restricted CTLs', 'Nature 392(6671):86–89', '10.1038/32183'),
    R('Sallusto F, Lanzavecchia A', 1994, 'Efficient presentation of soluble antigen by cultured human dendritic cells is maintained by GM-CSF plus interleukin 4 and downregulated by TNF-α', 'J Exp Med 179(4):1109–1118', '10.1084/jem.179.4.1109')] },
  { cell: 'tcell', why: 'Notch signalling, here from DLL4, picks T cells over B cells.', refs: [
    R('Radtke F et al.', 1999, 'Deficient T cell fate specification in mice with an induced inactivation of Notch1', 'Immunity 10(5):547–558', '10.1016/S1074-7613(00)80054-0'),
    R('Montel-Hagen A et al.', 2019, 'Organoid-induced differentiation of conventional T cells from human pluripotent stem cells', 'Cell Stem Cell 24(3)', '10.1016/j.stem.2018.12.011')] },
  { cell: 'nk', why: 'IL-15, with IL-3, IL-7, SCF and FLT3L, turns blood progenitors into natural killer cells.', refs: [
    R('Knorr DA et al.', 2013, 'Clinical-scale derivation of natural killer cells from human pluripotent stem cells for cancer therapy', 'Stem Cells Transl Med 2(4):274–283', '10.5966/sctm.2012-0084')] },
  { cell: 'bcell', why: 'Human stem cells can make B-lineage cells that express surface IgM. IL-7 and FLT3L stand in for a longer co-culture. Antibodies on an infected cell recruit killers and phagocytes.', refs: [
    R('Lu LL et al.', 2018, 'Beyond binding: antibody effector functions in infectious diseases', 'Nat Rev Immunol 18(1):46–61', '10.1038/nri.2017.106'),
    R('Carpenter L et al.', 2011, 'Human induced pluripotent stem cells are capable of B-cell lymphopoiesis', 'Blood 117(15):4008–4011', '10.1182/blood-2010-08-299941'),
    R('French A et al.', 2015, 'Human induced pluripotent stem cell-derived B lymphocytes express sIgM and can be generated via a hemogenic endothelium intermediate', 'Stem Cells Dev 24:1082–1095', '10.1089/scd.2014.0318')] },
];
