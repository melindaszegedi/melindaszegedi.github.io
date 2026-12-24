// ─────────────────────────────────────────────────────────────
//  Everything the game says. Edit this file to change projects, links and cells.
//  Plain text only, no HTML. Keep summaries to a sentence or two.
// ─────────────────────────────────────────────────────────────

export const PROFILE = {
  name: 'Melinda Szegedi',
  role: 'Biomedical Sciences MSc student and founder',
  links: [
    { label: 'Official portfolio', url: '/portfolio.html' },
    { label: 'GitHub', url: 'https://github.com/melindaszegedi' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/melinda-szegedi/' },
    { label: 'Contact', url: '/contact/' },
  ],
};

export const ZONES = {
  research: { name: 'Research', color: '#58b8ff' },
  ventures: { name: 'Ventures', color: '#ffe14f' },
  code: { name: 'Code and tools', color: '#2ff5d0' },
  beyond: { name: 'Beyond the bench', color: '#ff5ce1' },
};

// `label` floats above the landmark. `angle` is degrees clockwise from north on the map.
// `model` is the Blender landmark (lm_<model> in assets/landmarks.glb). `more` hides behind "Details".
export const PROJECTS = [
  { id: 'about', zone: 'beyond', model: 'helix', pos: [25, 11], label: 'About me', title: "Hi, I'm Melinda",
    summary: "I'm a Biomedical Sciences MSc student at the University of Amsterdam. I build hydrogels, organ-on-chip models, analysis software and companies.",
    more: ['Track: Cell Biology and Advanced Microscopy. BSc from Maastricht University.', 'Hungarian, living in the Netherlands since 2021.', 'Heading for work where medicine, research and company-building meet.'], profile: true },

  { id: 'eth', zone: 'research', angle: -48, model: 'fluidfm', label: 'ETH Zürich', title: 'Pulling single cells off a surface', when: "Bachelor's thesis",
    summary: 'I measured how hard a single cell holds on. A hollow cantilever (FluidFM) grabs it by suction and pulls until it lets go.' },
  { id: 'semmelweis', zone: 'research', angle: -24, model: 'plate', label: 'Semmelweis', title: 'Blood cancer samples', when: 'Semmelweis University, Budapest',
    summary: 'Clinical lab research in hemato-oncology, running qPCR on patient samples.' },
  { id: 'tudelft', zone: 'research', angle: 0, model: 'hydrogel', label: 'TU Delft', title: 'A hydrogel that feels like cartilage', when: "Master's thesis, Koenderink lab, 2026",
    summary: 'Tunable gels that mimic the matrix around cartilage cells, made to separate what stiffness does from what viscosity does.',
    more: ['HA-furan / PEG-maleimide gels, tuned across about 1 to 10 kPa.', 'A 2-arm crosslinker lets viscosity rise while stiffness holds.', 'Chondrocytes stayed viable, round and native-like.', 'Cut pipette tips as powder funnels: about 80% less PEG-maleimide wasted.'] },
  { id: 'oxford', zone: 'research', angle: 24, model: 'vessel', label: 'Oxford', title: 'Blood-brain barrier models', when: 'Visiting MSc researcher, Aug to Dec 2026',
    summary: 'Human blood-brain barrier models from endothelial cells, pericytes and astrocytes, tested for how tightly they seal.',
    more: ['Transwell models with TEER, and the MIMETAS OrganoPlate with OrganoTEER.', 'OpenFOAM flow simulations of the chip.', 'A lid manifold, drawn in AutoCAD, for pressure control per chip.'],
    links: [{ label: 'Flow explorer', url: '/demos/chip-flow/' }, { label: 'Chip CFD', url: 'https://github.com/melindaszegedi/organoplate-chip-cfd' }, { label: 'Pressure lid', url: 'https://github.com/melindaszegedi/organoplate-pressure-lid' }] },
  { id: 'mimetas', zone: 'research', angle: 48, model: 'chip', label: 'MIMETAS', title: 'Gut-on-a-chip', when: "Master's thesis, from January 2027",
    summary: 'Coming up: a gut model on the OrganoPlate to study inflammatory bowel disease.' },

  { id: 'poiesy', zone: 'ventures', angle: 72, model: 'marrow', label: 'Poiesy', title: 'Poiesy', when: 'Co-founder',
    summary: 'Machine learning that predicts how a bone marrow transplant will go.',
    more: ['Through ethical approval and hospital API integration.', 'Advisors from Princess Máxima Center and Semmelweis University.'] },
  { id: 'gradient', zone: 'ventures', angle: 96, model: 'organoid', label: 'Gradient Neuro', title: 'Gradient Neuro', when: 'Co-founder, science and technology',
    summary: "Brain organoids grown inside gradient hydrogels on a chip, for research on Alzheimer's and neurodegeneration.",
    links: [{ label: 'Website demo', url: '/demos/gradient-neuro/' }] },
  { id: 'efasli', zone: 'ventures', angle: 120, model: 'bandage', label: 'e-Fásli', title: 'e-Fásli', when: 'Founder',
    summary: 'A smart bandage that delivers controlled warmth where it is needed.',
    more: ['Taken into clinical trials.', 'Two patents.', '€1.5M raised.'] },
  { id: 'hydrobot', zone: 'ventures', angle: 144, model: 'robot', label: 'Hydrobot', title: 'Hydrobot', when: 'Founder',
    summary: 'An autonomous underwater robot for inspection work.' },

  { id: 'rheology', zone: 'code', angle: 168, model: 'rheometer', label: 'RheoView', title: 'RheoView', when: 'Python app',
    summary: 'Turns rheometer exports into publication-ready figures in a few clicks.',
    more: ['Overlays, tan δ, strain stiffening, rupture and mesh size.', 'Used for the 12 formulations in my hydrogel thesis.'],
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/rheology-analysis-gui' }] },
  { id: 'segment', zone: 'code', angle: 192, model: 'zstack', label: 'Segmentation', title: '3D nucleus segmentation', when: 'Python pipeline',
    summary: 'Finds and measures nuclei and cell bodies in confocal stacks, with a fast manual review step.',
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/confocal-nucleus-segmentation' }] },
  { id: 'radar', zone: 'code', angle: 216, model: 'radar', label: 'Paper Radar', title: 'Paper Radar', when: 'Web app',
    summary: 'Collects new papers on the blood-brain barrier, small vessel disease and neurodegeneration drugs, and updates itself.',
    links: [{ label: 'Open it', url: 'https://melindaszegedi.github.io/Salman-lab-paper-radar/' }, { label: 'Code', url: 'https://github.com/melindaszegedi/Salman-lab-paper-radar' }] },

  { id: 'awards', zone: 'beyond', angle: 240, model: 'trophy', label: 'Awards', title: 'Recognition',
    summary: 'Forbes 30 Under 30 Hungary, and Intel ISEF finalist.', links: [{ label: 'All awards', url: '/portfolio.html#awards' }] },
  { id: 'making', zone: 'beyond', angle: 264, model: 'book', label: 'Writing', title: 'Writing and making',
    summary: 'I write novels in Hungarian, model in Blender with Python and build small games like this one.' },
  { id: 'contact', zone: 'beyond', angle: 288, model: 'golgi', label: 'Say hello', title: 'Say hello',
    summary: 'Cells pack messages into vesicles. A normal message works too.', profile: true },
];

// ── cells ────────────────────────────────────────────────────
// `from: 'hsc'` marks the immune cells: first become a blood stem cell, then pick up cytokines.
// `r` collision radius, `speed` relative speed, `act` what Space does,
// `prey` which neighbours it looks for and `did` what it does to them.
export const CELLS = {
  ipsc: { name: 'Stem cell', color: '#46ff8f', r: 1.65, speed: 1, act: 'Squeeze', recipe: 'Where everyone starts' },
  neuron: { name: 'Neuron', color: '#ff5ce1', r: 1.6, speed: 1.15, act: 'Fire', recipe: 'Noggin, SB431542, retinoic acid', fact: 'Blocking BMP and TGF-β together turns stem cells neural.' },
  astrocyte: { name: 'Astrocyte', color: '#ff8f3d', r: 1.7, speed: 0.95, act: 'Squeeze', recipe: 'CNTF, BMP4', fact: 'Its end-feet wrap brain capillaries.' },
  endothelial: { name: 'Brain endothelial cell', color: '#2ff5d0', r: 2.1, speed: 1.1, act: 'Squeeze', recipe: 'VEGF-A, retinoic acid, or swim fast', fact: 'Flow tightens its junctions. That is why speed counts.' },
  cardio: { name: 'Heart muscle cell', color: '#ff3d5a', r: 2.2, speed: 1, act: 'Beat', recipe: 'CHIR99021, IWP2', fact: 'Wnt on, then Wnt off, and the dish starts beating.' },
  chondro: { name: 'Cartilage cell', color: '#58b8ff', r: 2.0, speed: 0.85, act: 'Squeeze', recipe: 'TGF-β3, or squeeze yourself', fact: 'It feels load through the matrix around it.' },
  hsc: { name: 'Blood stem cell', color: '#ffe14f', r: 1.4, speed: 1.25, act: 'Squeeze', recipe: 'SCF, BMP4', fact: 'Now pick up cytokines to become an immune cell.' },
  entero: { name: 'Gut cell', color: '#ab8cff', r: 1.35, speed: 1, act: 'Squeeze', recipe: 'Activin A, R-spondin-1', fact: 'Those bristles are microvilli, for soaking up nutrients.' },

  macrophage: { name: 'Macrophage', from: 'hsc', color: '#ff7447', r: 2.1, speed: 1, act: 'Engulf', prey: 'dying', did: 'cleared', recipe: 'M-CSF, GM-CSF', fact: 'Eats dying cells before they spill their contents.' },
  neutrophil: { name: 'Neutrophil', from: 'hsc', color: '#6fe0ff', r: 1.6, speed: 1.45, act: 'Rush', prey: 'dying', did: 'cleared', recipe: 'G-CSF', fact: 'First to reach damaged tissue, where it clears the wreckage.' },
  dendritic: { name: 'Dendritic cell', from: 'hsc', color: '#19ffb2', r: 1.8, speed: 1.05, act: 'Sample', prey: 'dying', did: 'sampled', recipe: 'GM-CSF, IL-4', fact: 'Takes up dying cells and shows the pieces to T cells.' },
  tcell: { name: 'T cell', from: 'hsc', color: '#6f86ff', r: 1.5, speed: 1.2, act: 'Strike', prey: 'infected', did: 'killed', recipe: 'DLL4, IL-7', fact: 'Killer T cells destroy infected cells on contact.' },
  nk: { name: 'Natural killer cell', from: 'hsc', color: '#ff3d9e', r: 1.6, speed: 1.2, act: 'Strike', prey: 'infected', did: 'killed', recipe: 'IL-15', fact: 'Kills infected cells without having met the virus before.' },
  bcell: { name: 'B cell', from: 'hsc', color: '#ffb52e', r: 1.5, speed: 1.1, act: 'Antibodies', prey: 'infected', did: 'tagged', recipe: 'IL-7, FLT3L', fact: 'Once activated, it releases antibodies that tag infected cells for others to kill.' },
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
  { cell: 'ipsc', why: 'OCT4, SOX2, KLF4 and c-MYC reprogram fibroblasts into stem cells. This is the reset button.', refs: [
    R('Takahashi K, Yamanaka S', 2006, 'Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors', 'Cell 126(4):663–676', '10.1016/j.cell.2006.07.024'),
    R('Takahashi K et al.', 2007, 'Induction of pluripotent stem cells from adult human fibroblasts by defined factors', 'Cell 131(5):861–872', '10.1016/j.cell.2007.11.019')] },
  { cell: 'neuron', why: 'Dual-SMAD inhibition makes cells neural; retinoic acid patterns them further.', refs: [
    R('Chambers SM et al.', 2009, 'Highly efficient neural conversion of human ES and iPS cells by dual inhibition of SMAD signaling', 'Nat Biotechnol 27(3):275–280', '10.1038/nbt.1529'),
    R('Wichterle H et al.', 2002, 'Directed differentiation of embryonic stem cells into motor neurons', 'Cell 110:385–397', '', 'https://pubmed.ncbi.nlm.nih.gov/?term=Wichterle+2002+Directed+differentiation+of+embryonic+stem+cells+into+motor+neurons')] },
  { cell: 'astrocyte', why: 'CNTF acts through JAK-STAT, and BMPs promote astroglial commitment.', refs: [
    R('Bonni A et al.', 1997, 'Regulation of gliogenesis in the central nervous system by the JAK-STAT signaling pathway', 'Science 278(5337):477–483', '', 'https://pubmed.ncbi.nlm.nih.gov/9334309/'),
    R('Gross RE et al.', 1996, 'Bone morphogenetic proteins promote astroglial lineage commitment by mammalian subventricular zone progenitor cells', 'Neuron 17(4):595–606', '10.1016/S0896-6273(00)80193-2'),
    R('Krencik R et al.', 2011, 'Specification of transplantable astroglial subtypes from human pluripotent stem cells', 'Nat Biotechnol 29(6):528–534', '10.1038/nbt.1877')] },
  { cell: 'endothelial', why: 'VEGF-A drives endothelial fate, retinoic acid and shear stress tighten the barrier.', refs: [
    R('Lippmann ES et al.', 2012, 'Human blood-brain barrier endothelial cells derived from pluripotent stem cells', 'Nat Biotechnol 30(8):783–791', '10.1038/nbt.2247'),
    R('Lippmann ES et al.', 2014, 'A retinoic acid-enhanced, multicellular human blood-brain barrier model derived from stem cell sources', 'Sci Rep 4:4160', '10.1038/srep04160'),
    R('Patsch C et al.', 2015, 'Generation of vascular endothelial and smooth muscle cells from human pluripotent stem cells', 'Nat Cell Biol 17(8):994–1003', '10.1038/ncb3205'),
    R('Cucullo L et al.', 2011, 'The role of shear stress in blood-brain barrier endothelial physiology', 'BMC Neurosci 12:40', '10.1186/1471-2202-12-40')] },
  { cell: 'cardio', why: 'CHIR99021 switches Wnt on and IWP2 switches it off (the GiWi protocol).', refs: [
    R('Lian X et al.', 2012, 'Robust cardiomyocyte differentiation from human pluripotent stem cells via temporal modulation of canonical Wnt signaling', 'PNAS 109(27):E1848–E1857', '10.1073/pnas.1200250109')] },
  { cell: 'chondro', why: 'TGF-β3 and pressure work together; YAP/TAZ carry the mechanical signal.', refs: [
    R('Mackay AM et al.', 1998, 'Chondrogenic differentiation of cultured human mesenchymal stem cells from marrow', 'Tissue Eng 4(4):415–428', '10.1089/ten.1998.4.415'),
    R('Oldershaw RA et al.', 2010, 'Directed differentiation of human embryonic stem cells toward chondrocytes', 'Nat Biotechnol 28:1187–1194', '10.1038/nbt.1683'),
    R('Miyanishi K et al.', 2006, 'Effects of hydrostatic pressure and transforming growth factor-β3 on adult human mesenchymal stem cell chondrogenesis in vitro', 'Tissue Eng 12(6):1419–1428', '10.1089/ten.2006.12.1419'),
    R('Dupont S et al.', 2011, 'Role of YAP/TAZ in mechanotransduction', 'Nature 474(7350):179–183', '10.1038/nature10137'),
    R('Guilak F et al.', 2006, 'The pericellular matrix as a transducer of biomechanical and biochemical signals in articular cartilage', 'Ann N Y Acad Sci 1068', '10.1196/annals.1346.011')] },
  { cell: 'hsc', why: 'Cytokines with BMP-4 promote blood formation. Truly engraftable stem cells also need transcription factors.', refs: [
    R('Chadwick K et al.', 2003, 'Cytokines and BMP-4 promote hematopoietic differentiation of human embryonic stem cells', 'Blood 102(3):906–915', '10.1182/blood-2003-03-0832'),
    R('Sugimura R et al.', 2017, 'Haematopoietic stem and progenitor cells from human pluripotent stem cells', 'Nature 545(7655):432–438', '10.1038/nature22370')] },
  { cell: 'entero', why: 'Activin A makes endoderm; Wnt signalling and R-spondin-1 grow it into gut.', refs: [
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
  { cell: 'tcell', why: 'Notch signalling, here from its ligand DLL4, decides for T cells over B cells.', refs: [
    R('Radtke F et al.', 1999, 'Deficient T cell fate specification in mice with an induced inactivation of Notch1', 'Immunity 10(5):547–558', '10.1016/S1074-7613(00)80054-0'),
    R('Montel-Hagen A et al.', 2019, 'Organoid-induced differentiation of conventional T cells from human pluripotent stem cells', 'Cell Stem Cell 24(3)', '10.1016/j.stem.2018.12.011')] },
  { cell: 'nk', why: 'IL-15, with IL-3, IL-7, SCF and FLT3L, takes blood progenitors to natural killer cells.', refs: [
    R('Knorr DA et al.', 2013, 'Clinical-scale derivation of natural killer cells from human pluripotent stem cells for cancer therapy', 'Stem Cells Transl Med 2(4):274–283', '10.5966/sctm.2012-0084')] },
  { cell: 'bcell', why: 'Human stem cells can make B-lineage cells that express surface IgM. IL-7 and FLT3L stand in for a longer co-culture protocol. Antibodies on an infected cell recruit killers and phagocytes.', refs: [
    R('Lu LL et al.', 2018, 'Beyond binding: antibody effector functions in infectious diseases', 'Nat Rev Immunol 18(1):46–61', '10.1038/nri.2017.106'),
    R('Carpenter L et al.', 2011, 'Human induced pluripotent stem cells are capable of B-cell lymphopoiesis', 'Blood 117(15):4008–4011', '10.1182/blood-2010-08-299941'),
    R('French A et al.', 2015, 'Human induced pluripotent stem cell-derived B lymphocytes express sIgM and can be generated via a hemogenic endothelium intermediate', 'Stem Cells Dev 24:1082–1095', '10.1089/scd.2014.0318')] },
];
