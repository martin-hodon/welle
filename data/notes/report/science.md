# science -- report

## Structure
files:
- _books (26) -- notes on 3 books: Why Nations Fail, Plato's Republic (questions), A Brief History of Intelligence (5 steps)
- acoustic (1) -- Helmholtz resonance only
- arithmetic (76) -- operations, primes, twin/cousin primes, perfect numbers, Lucas sequences, pi, zeta/Basel, Faulhaber, factorial, Pascal
- astronomy (230) -- magnitudes, spectral/luminosity class, distance ladder, cosmic rays, K40, stars/remnants, comets, meteor showers, galaxies, nebulae, orbits, nucleosynthesis, Milankovitch
- books (90) -- reading list `Author: Title (year) + Title (year)`, `*` prefix unexplained, `=biology` sub-block
- chemicals (62) -- single compounds (Si3N4, skatole, propionic acid, acrylamide), carboxylic acids, esters (aromas), sweeteners
- chemics (403) -- compound cards (name / formula / look / production / use), heterocycles, PAH, odor molecules
- chemistry (559) -- general chemistry: matter, mixtures, phases, SI, bonds, orbitals, solutions, kinetics, equilibrium, functional groups, industrial processes, dating methods
- elements (18) -- 5 elements: isotopes, allotropes (F, Na, Al, P, Rb)
- engineering (121) -- tensegrity, stress/strain, drives, sensors, thermocouples, heat pump/refrigerants, floodgates, clocks
- geometry (148) -- angles, conics, circle, triangle, polygons, non-Euclidean, curves/roulettes, solids of revolution
- graph_teory (19) -- graph terms + types (filename typo)
- logic (208) -- cognitive biases, social biases, propaganda, influence, fallacies, Bayes, distributions, marketing tricks (mostly psychology, little logic)
- material (193) -- heat treatment, alloys, steel, ceramics, glass, explosives, composites, carbon forms, coal, polymers, smart materials, PM
- math (79) -- number sets, golden ratio, linear algebra (vector/matrix/decompositions), Latin squares, CNF/DNF, quaternion
- physics (714) -- properties, particles, radiation, mechanics, order-of-magnitude tables (energy/speed/distance/mass), gases, solids/crystals, thermo, EM spectrum, luminescence, relativity, band theory, QM, EM, optics
- probability (15) -- Poisson, causality/correlation, regression to mean, outlier
- puzzles (1) -- water pouring heading only
- science (81) -- list of sciences (natural/social), model types, system/property/state terms, Meehl's paradox
- sun (102) -- solar system: planets + moons with diameters, asteroid belt, rings of Saturn, TNOs, Oort cloud, LHB (no entry for the Sun itself)
conventions:
- `#` > `=` (physics `#Mechanics` ... `=object sliding`; astronomy `#Stellar nucleosynthesis` > `=p-p chain`; sun `#Trans-Neptunian` > `=Kuiper belt`)
- deviations: arithmetic, probability use only `=` as top level (no `#`); astronomy:38/151/168 `=` blocks stand without `#` parent; technology/chemistry mostly `#` alone
- lowercase headings: engineering `#practical joke device`, `#machine tools`, `#clocks`, `#Temperature`; physics `#forces between particles`, `#optics`; geometry `#angles`, `#curve`; material `#Processing`..`#Performance` are 4 headings with no body
- separator `Term: fact` mostly; chemistry:1-52 + 283-294 + 466-469 use `Term - fact`; chemics:60-62, 93-96, 204-206 use `: ` prefix for reaction steps
- own notations: physics stacked SI prefixes (µfJ, kPPJ, PEg, png = 10^-21 g); chemics/chemicals ring notation `{C6}`, `|` = fused ring
- `--` separator line (physics:673, astronomy:101); `--Chalcedony`-like labels not used here
- trailing spaces: books 6 lines, physics 5, logic 3, chemistry 3, sun 2, technology 2, astronomy 1, elements 1 (elements:16 `stable, ` trailing comma)
- hidden char: engineering:24 zero-width space after `ΔL` in `ε = ΔL​ / L0`

## Applied fixes (check with `git diff -- science`)
arithmetic:9/10/11  `Exponentation`/`exponentation` -> `Exponentiation`/`exponentiation`
arithmetic:26  `pair of pprime farimes` -> `pair of primes`
arithmetic:70  `coeficients` -> `coefficients`
arithmetic:73  `triandle` -> `triangle`
astronomy:2/3  `magniture` -> `magnitude`
astronomy:51  `alfa` -> `alpha`
astronomy:53  `isotops` -> `isotopes`
astronomy:62  `ration` -> `ratio`
astronomy:222  `another neuron` -> `another neutron`
chemics:30  `metal oxid` -> `metal oxide`
chemics:81  `dessicant` -> `desiccant`
chemics:91  `exotermic` -> `exothermic`
chemics:284  `gass` -> `gas`
chemics:379  `combusion` -> `combustion`
chemistry:15  `dipsersed` -> `dispersed`
chemistry:32  `temperatute` -> `temperature`
chemistry:39  `becomed` -> `becomes`
chemistry:67  `numer` -> `number`
chemistry:90  `Definitive proportions` -> `Definite proportions`
chemistry:170  `substracting` -> `subtracting`
chemistry:180  `Mesomerisml` -> `Mesomerism`
chemistry:188  `organical` -> `organic`
chemistry:302  `enegy` -> `energy`
chemistry:315  `doughut` -> `doughnut`
chemistry:326  `endothermis` -> `endothermic`
chemistry:337  `H20` -> `H2O`
chemistry:340  `Tiration`, `tirant` -> `Titration`, `titrant`
chemistry:345  `psysical` -> `physical`
chemistry:390  `decres` -> `decrease`
chemistry:407  `moleculs` -> `molecules`
chemistry:415  `(H20)` -> `(H2O)`
chemistry:432  `#Combusion` -> `#Combustion`
chemistry:439  `metal oxid` -> `metal oxide`
chemistry:458  `polysilicone` -> `polysilicon`
chemistry:488  `Boltzman` -> `Boltzmann`
chemistry:492  `sequece` -> `sequence`
chemistry:495  `in same of` -> `in some of`
chemistry:504  `quatient` -> `quotient`
chemistry:532  `Dessicant` -> `Desiccant`
chemistry:535  `descrease` -> `decrease`
geometry:27  `directix` -> `directrix`
geometry:43  `equidistand` -> `equidistant`
geometry:52/53  `straing` -> `straight`
geometry:81  `perpendiculat` -> `perpendicular`
geometry:84  `dividible` -> `divisible`
geometry:85  `dividor` -> `divisor`
geometry:128  `polynome` -> `polynomial`
geometry:141  `sphere and plain` -> `sphere and plane`
graph_teory:13  `verices` -> `vertices`
graph_teory:14  `conntects` -> `connects`
logic:1  `persistant` -> `persistent`
logic:4  `illlusion` -> `illusion`
logic:14  `simultaneos` -> `simultaneous`
logic:75  `Ad nauseum` -> `Ad nauseam`
logic:78  `majority things so` -> `majority thinks so`
logic:111  `cloths` -> `clothes`
logic:140  `benefitial` -> `beneficial`
material:49/50  `silicone` -> `silicon` (Nicrosil, Nisil)
material:62  `Cas` -> `CaS`
material:98  `temperatrure` -> `temperature`
material:114/119  `Camphos`/`camphos` -> `Camphor`/`camphor`
material:115  `arome` -> `aroma`
material:127  `polyamid` -> `polyamide`
material:130  `this wood layers` -> `thin wood layers`
material:167  `elastomere` -> `elastomer`
math:18  `substraction` -> `subtraction`
math:50  `rowes` -> `rows`
math:64  `rectagonal` -> `rectangular`
physics:18  `nucleas` -> `nucleus`
physics:34  `muan` -> `muon`
physics:52  `emmitted` -> `emitted`
physics:53  `ration` -> `ratio`
physics:58  `Gama` -> `Gamma`
physics:67  `Augur effect` -> `Auger effect`
physics:179  `aplitude` -> `amplitude`
physics:181  `stimule` -> `stimuli`
physics:212  `Betelguese` -> `Betelgeuse`
physics:251  `Joul` -> `Joule`
physics:272/273/284/617  `temperate` -> `temperature`
physics:425  `Betelgueze` -> `Betelgeuse`
physics:442  `humam` -> `human`
physics:454  `litography` -> `lithography`
physics:463  `enegy` -> `energy`
physics:513  `Planc` -> `Planck`
physics:526  `spacially`, `observerr` -> `spatially`, `observer`
physics:531  `gravivational` -> `gravitational`
physics:551  `temperatute` -> `temperature`
physics:561  `donnor` -> `donor`
physics:574  `#Semicondactors` -> `#Semiconductors`
physics:625  `Leaning tower of Lyre` -> `Leaning tower of Lire`
physics:647  `speef` -> `speed`
physics:689  `#Quantumm` -> `#Quantum`
physics:709  `rares isotopes` -> `rarer isotopes`
probability:6  `between variable` -> `between variables`
science:65  `- close:` -> `- closed:`
sun:84  `Trans-Neptunion` -> `Trans-Neptunian`
technology:42  `catode` -> `cathode`
technology:101  `Phospate` -> `Phosphate`
technology:160  `litography` -> `lithography`
technology:168  `#Photolitography` -> `#Photolithography`
technology:225  `occuring` -> `occurring`
technology:278  `cotrolled` -> `controlled`
technology:298  `inclided` -> `inclined`

## Errors (proposed, not applied)
maths
math:5-6  `Integer number (N)` / `Natural number (Z)` -> `(Z)` / `(N)`  -- symbols swapped
math:11  `a+b / a = a / b` -> `(a+b) / a = a / b`  -- missing parentheses
math:27/29  `sum(v_i)`, `max(v_i)` -> `sum(|v_i|)`, `max(|v_i|)`  -- norms use absolute values
math:48  `determinant multiplies by scalar` -> `det(cA) = c^n * det(A)`  -- n-th power of scalar
math:64  `M = U * S * V` -> `M = U * S * V^T`  -- V transposed
math:68 ? `diagonal elements are 1` -> `subdiagonal elements are 1`  -- companion matrix layout
arithmetic:13  `natural number that is not product` -> `natural number > 1 that is not product`  -- 1 is not prime
arithmetic:14  `every even integer` -> `every even integer > 2`  -- 2 excluded
arithmetic:20  `∀ integer n` -> `∀ integer n > 1`  -- fails for n = 1
arithmetic:24  `every integer` -> `every integer > 1`  -- 0, 1 excluded
arithmetic:40-46  `x_n = P*x_n-1 - Q*x_n-2` vs `0/1/P+Q`, `2P+Q`  -- P/Q mean coefficients in header, previous terms in lines; pick one
arithmetic:56  `zeroes only at negative integers` -> `trivial zeroes at negative even integers, nontrivial zeroes on real part 1/2`  -- odd negatives are not zeros
arithmetic:61  `(1/p-1)` -> `1/(p+1)`  -- Faulhaber prefactor
geometry:11  `Obtuse: <180` -> `Obtuse: 90-180`  -- lower bound missing
geometry:35  `constant distance from two focus points` -> `constant sum of distances from two focus points`  -- ellipse definition
geometry:48  `x = a + cos t, y = b + sin t` -> `x = a + r*cos t, y = b + r*sin t`  -- radius missing
probability:8  `0 = no correlation, 1 = perfect` -> `range -1..1, ±1 = perfect`  -- negative correlation missing
logic:183  `P = successes+1 / total+2` -> `P = (successes+1) / (total+2)`  -- parentheses
logic:33-35  `other lack/do not/have` -> `others ...`  -- plural
physics
physics:20  `decreased with surface volume` -> `decreased with surface area`  -- surface term
physics:121  `constant speed` -> `constant velocity (straight line)`  -- direction matters
physics:247  `Work: force per displacement` -> `force times displacement`  -- W = F*s is product
physics:268  `J = D*C` -> `J = -D * dC/dx`  -- Fick: gradient, minus sign
physics:276  `volume ... proportional to mass` -> `proportional to amount of substance (moles)`  -- Avogadro's law
physics:285  `R is gas-specific constant` -> `R is universal gas constant (8.314 J/mol·K)`  -- with n, R universal
physics:372-375  cubic/tetragonal/orthorhombic `2 right angles` -> `3 right angles`; monoclinic `1 right angle` -> `2 right angles`  -- lattice angles
physics:398  `between H and C/O/F` -> `between H and N/O/F`  -- C does not H-bond
physics:458  `Far infrared: 1 mm - 15 mm` -> `15 µm - 1 mm`  -- far IR is inside IR range
physics:459  `Microwaves: 10 mm - 1 m` -> `1 mm - 1 m`  -- gap 1-10 mm
physics:460  `Radio waves: over 10mm` -> `over 1 m` (or `over 1 mm` incl. microwaves)  -- overlaps microwaves
physics:532  `light moves slower when gravity increases` -> `time passes slower in stronger gravity`  -- c is constant locally
physics:112  `Foe (supernova): 1 PPPJ` -> `0.1 PPPJ (10^44 J)`  -- foe = 10^44 J = 10^51 erg
physics:444  `hemoglobin: 250 png` -> `~100 png`  -- 64.5 kDa = 1.1e-19 g
physics:447 ? `proton: 1675 pfg` -> `1673 pfg`  -- 1675 is neutron
physics:210 ? `Sun to Jupiter: 740 Gm` -> `780 Gm`  -- 740 is perihelion, mean 778
physics:616  `different thermal conductivity` -> `different Seebeck coefficients (two metals)`  -- thermocouple principle
physics:661  `i * ℏ * ∂ψ/∂t` -> `i * ℏ * ∂ψ/∂t = Ĥψ`  -- right side missing
physics:665  `sum of uncertainties` -> `product of uncertainties (Δx*Δp >= ℏ/2)`  -- product, not sum
physics:631  `chain raises above jar` / `raises higher` -> `rises`  -- verb
astronomy
astronomy:49 ? `high energy particles from star` -> `from Sun, supernova remnants, active galaxies`  -- most come from outside solar system
astronomy:67  `10^10 stars in Milky way` -> `10^11`  -- 100-400 billion
astronomy:106  `mass 20x of Jupiter` -> `13-80x of Jupiter`  -- deuterium/hydrogen limits
astronomy:135 ? `Barred spiral: Milky way, Andromeda` -> Andromeda to `Spiral`  -- classified SA(s)b
astronomy:147  `Emission nebula: ... Ring, Omega` -> `Orion, Lagoon, Omega`  -- Ring is planetary nebula
astronomy:164  `stars and planets mostly share rotation axis of galaxy` -> drop / `spin axes mostly random`  -- solar system tilted ~60°
astronomy:215  `Ne20 -> Mg24` -> `Ne20 + He4 -> Mg24`  -- alpha capture
astronomy:229 ? `axial tilt ... caused by Sun+Moon torque` -> `caused by planetary perturbations`  -- Sun+Moon torque drives precession
sun:47  `F ring: outermost` -> `F ring: outermost main ring (G, E beyond)`  -- G and E rings outside F
chemistry / chemics / chemicals
chemistry:38  `increases ... if liquid is denser` -> `if solid is denser`  -- reversed (water: liquid denser, mp falls)
chemistry:153  `F, O, N, Cl, Br` -> `F, O, Cl, N, Br`  -- Pauling: Cl 3.16 > N 3.04
chemistry:293  `Oxidation-reduction - type of acid-base reaction` -> `electron transfer reaction`  -- redox is not acid-base
chemistry:16 vs 377  blood/paint = `Sol` (colloid) vs `Suspension`  -- contradiction inside file
chemistry:388  `depend on mass percentage` -> `depend on number of solute particles`  -- colligative definition
chemistry:392  `depression of boiling point` -> `depression of freezing point`  -- second item wrong
chemistry:461  `SiHCl3 -> Si + HCl + Cl2` -> `SiHCl3 + H2 -> Si + 3 HCl`  -- Siemens deposition step
chemistry:469  `forming heterocyclic compound` -> `forming aromatic compound`  -- aromatization
chemistry:483  `1/A = 1/A0 - kt` -> `1/A = 1/A0 + kt`  -- sign
chemistry:480  `catalyst)` -> `catalyst`  -- stray bracket
chemistry:67 ?  `= number of C-12 atoms in 12g` -> `6.02214076e23 exactly (since 2019)`  -- SI redefinition
chemics:13 / 18  NaCN line has `HCN + KOH -> KCN`, KCN line has `HCN + NaOH -> NaCN`  -- equations swapped
chemics:20  `Potassium cyanide, Ca(CN)2` -> `Calcium cyanide, Ca(CN)2`  -- wrong name
chemics:42  `-> NaCl + H2O + CO` -> `+ CO2`  -- carbon dioxide
chemics:91  `SO4-` -> `SO4 2-`  -- sulfate charge
chemics:256  `ClH2C=CH2Cl` -> `ClH2C-CH2Cl`  -- 1,2-dichloroethane single bond
chemics:315  `CH2-CH2-OH` -> `CH3-CH2-OH`  -- ethanol
chemics:355  `Paraaminobenzoic acid (PARA)` -> `(PABA)`  -- abbreviation
chemics:390  `CH3-CH-SH` -> `CH3-CH2-SH`  -- ethanethiol
chemics:339 ? `Xylene ... from benzene` -> `from catalytic reforming / toluene`  -- not made from benzene
chemicals:25 ? `ant/bee sting` -> `ant sting`  -- bee venom mainly melittin
material / engineering / technology
material:146  `hexadecimal structure` -> `hexagonal structure`  -- graphene lattice
material:60 ? `FeO + C -> Fe + CO2` -> `FeO + CO -> Fe + CO2`  -- indirect reduction
material:23 ? `Quenching ... reduces grain size` -> `forms martensite (hard)`  -- hardening mechanism
material:133  `cement + sand + water` -> `cement + sand + gravel + water`  -- aggregate missing
material:123 ? `Fiberglass (GFK)` -> `(GRP / GFRP)`  -- GFK is German
technology:8  `decreases required force by half` -> `(movable pulley) halves force`  -- fixed pulley gives none
technology:102  `LiMnO2` -> `LiMn2O4`  -- spinel LMO
technology:250  `ramjet but compression uses forward motion` -> `ramjet with supersonic combustion`  -- both ram-compress
technology:114 ? `alpha radiation, ... strontium` -> strontium-90 is beta  -- mixed list
engineering:24  zero-width space in `ΔL​ /`  -- invisible char
books
books:20  `Freakonomics (2009)` -> `(2005)`  -- 2009 = SuperFreakonomics
books:24  `Livewired (2014)` -> `(2020)`  -- publication year
books:40  `Penny Le Couteur: Napoleon's Buttons (1991)` -> `Penny Le Couteur, Jay Burreson: ... (2003)`  -- year, co-author
books:70 ? `Principles of Biochemistry (1970)` -> `(1982)`  -- 1970 was `Biochemistry`
books:89 ? `Quantum (2007)` -> `(2008)`  -- first published 2008
books:27  `Daron Acemoğlu` -> `Daron Acemoğlu, James A. Robinson`  -- co-author
_books:22-26  `bilaterals` -> `bilaterians`; `3 Simulating: tetrapods` -> `mammals`; `4 Mentalizing: social mammals` -> `primates`; `5 Modeling` -> `5 Speaking`  -- book's 5 breakthroughs
_books:16  `slaughter it` -> `slaughter them`  -- plural [REVIEW: ? -- `sheep` can be singular, so `it` is not clearly wrong; optional style change]

## Duplicates / misplaced
- books:46 + books:62-63  Jerry Coyne `Why Evolution Is True` twice, years differ (2008 / 2009; real 2009)
- books:27 + _books:1  Why Nations Fail in both
- math:1 + math:70  `#Combinatorics` twice; arithmetic:66-68 permutation/combination also combinatorics
- math:11,14 + arithmetic:41  golden ratio / Fibonacci convergence twice
- geometry:62 `#Triangle` + geometry:90 `=Triangle` (two triangle sections)
- geometry:90-98  Triangle, Pentagon, Hexagon, Quadrilateral -- quadrilateral after hexagon
- geometry:2-3 Edge/Vertex + graph_teory:2-3
- probability:13 + logic:146  regression to mean; probability:9 + logic:140  correlation vs causation; logic:181-190 `#Probability` -> probability
- physics:628  Birthday paradox -> probability; physics:621 Aristotle's wheel -> geometry; physics:625 block stacking -> arithmetic (series); physics:128 Chirality inside `#Kinematics`
- physics:421 + 424  `#Mass` twice (Dalton / table)
- physics:486  empty `#Ferromagnetism` + physics:605 Ferromagnetism
- physics:510 + 666  de Broglie λ twice
- physics:1-5 `#Properties` + chemistry:49-52 + science:69-71  intensive/extensive three times
- physics:385-401 Van der Waals + hydrogen bond, chemistry:232-237 same
- physics:277 + chemistry:373  Dalton's law; physics:303 + chemistry:539  Volatility; physics:72 + material:1  Isotropic; physics:321 + nature/minerals:3  Polymorphism
- physics:513 + chemistry:65  Planck constant; physics:143 + 194  escape velocity; physics:83-84 Orbit/Satellite + astronomy:152/174
- physics:218-225 forces (tension/compression/shear/elasticity) + engineering:9-35 stress/strain
- physics:615-619 thermocouple + engineering:57-62 thermocouple types + material:48-51 thermocouple alloys
- astronomy:58-63 K40 + chemistry:554 K-Ar dating; astronomy:53-54 C14 + chemistry:557
- sun:99-102 LHB + history/geologic_time_scale:17
- chemistry:9-16 `#Mixture` colloid + chemistry:375-385 `#Heterogenous mixtures` colloid
- chemistry:283-294 `#Chemical change` + chemistry:424-432 `#Redox reactions` + chemistry:465-469 `#Reaction types`
- chemistry:105-112 flame colours + elements:15 Rb flame colour
- chemics:226 + 358  cumene process twice; chemics:1-2 water + chemistry:415-417
- chemics vs chemicals: same kind of content (compound cards) in two files
- engineering vs technology: same kind (devices) in two files; technology:69-73 thermometer/barometer + engineering:56-66 thermometers; technology:116-118 instruments + engineering:43-45
- technology:266-272 data storage + it/hardware:25-34 (same CD/DVD lines)
- technology:285-355 bridges/dams/falsework -> culture/architecture or engineering
- technology:335-337 pacemaker + biology/organs, biology/medicine
- material:150-153 coal ranks + nature/minerals:246-248 coal
- material:191-193 particulate matter -> geography (environment)
- logic:113-115 mass suicides (Jonestown, 47 rōnin) -> history
- logic:192-203 marketing tricks -> economy/marketing; logic:13 sunk cost + economy/management:15
- logic: whole file = cognitive biases/psychology, overlaps culture/psychology, biology/psychology, culture/critical thinking
- science:1-53 classification of sciences + abstract/data (other classification, differs: Engineering under Physics vs own `=Science` group)
- science:63-77 system/property terms + abstract/data:1-4 systems theory
- _books -> notes on economy/philosophy/biology books, not science
- acoustic (1 line), puzzles (1 line), elements (5 elements) -- stub files

## Gaps (general-knowledge items clearly missing)
- physics: Ohm's law (V = R*I, P = V*I), Coulomb's law formula, Faraday induction, Maxwell's equations (only 2 Gauss laws)
- physics: Bernoulli's principle (fluids), Carnot efficiency / heat engine, entropy definition (S = k ln W)
- physics: black body: Stefan–Boltzmann, Wien's law
- physics: Standard Model bosons: gluon, W/Z, Higgs (only photon listed)
- constants: gravitational constant G (6.67e-11), gas constant R (8.314), absolute zero -273.15°C
- astronomy: Kepler's 3 laws; Big Bang + age of universe 13.8 Gy; Hubble's law / expansion
- sun: entry for the Sun (G2V, 1.39 Mm, 4.6 Gy, 5800 K surface, 15 MK core)
- chemistry: pH scale (pH = -log[H+], 0-14, water 7)
- chemistry: electrochemistry (galvanic cell, electrolysis, standard electrode potential)
- math: Euler's number e, Euler's identity; derivative/integral basics (analysis listed but empty)
- statistics: mean/median/mode, standard deviation, normal distribution 68-95-99.7
- elements: most common elements (H, He, C, N, O, Fe) with key data; element data scattered (chemistry flame colours, physics isotopes)

## Reorganization proposals
small steps
1. rename `graph_teory` -> `graph_theory`
2. fix duplicate headings: math `#Combinatorics` (merge 1 + 70), physics `#Mass` (421/424), physics empty `#Ferromagnetism` 486 (delete or merge with 605)
3. books: remove books:46 (Coyne duplicate), move `Why Nations Fail` note from _books to its books:27 line or vice versa
4. chemistry:16/377: decide blood/paint = suspension or sol, keep one
5. move one-liners: acoustic -> physics `#Oscillation`; puzzles -> math; elements:15 Rb flame -> chemistry `#Alkali metals`
6. physics:621-628 (Aristotle wheel, block stacking, birthday paradox) -> geometry / arithmetic / probability
7. logic:181-190 `#Probability` + `#Probability distribution` -> probability
8. unify `Term - fact` (chemistry top) to `Term: fact`
9. sun: rename `solar_system`; add `#Sun` block at top (line 1 orphan `below ~500km irregularly shaped` -> under `#Asteroid belt` or a `#Shape` note)
larger
10. merge chemicals + chemics -> one compounds file (cards), chemistry stays theory; move Hall–Héroult, Siemens, Solvay, Haber, contact process to one `#Industrial processes` block
11. merge engineering + technology, or split by rule: engineering = mechanics/materials principles, technology = devices/inventions; move bridges/dams/architecture to culture/architecture, data storage to it/hardware
12. logic -> rename `biases` (or move to culture/critical thinking / culture/psychology); keep formal logic (math:75-77 CNF/DNF, fallacy definitions) in a real `logic`
13. one `#Properties` (intensive/extensive) and one `#Intermolecular forces` (physics vs chemistry), cross-reference instead of repeat
14. dating methods (chemistry:553-558 + astronomy K40/C14) -> one `#Radiometric dating` block (physics or geography/geology)
15. books + _books -> culture (or a top-level `books`), with `=popular science`, `=history`, `=psychology/self-help` sub-groups; stories/books holds fiction already
16. science/science classification vs abstract/data: keep one taxonomy of knowledge (abstract) and link files to it
## Review: 87 proposals checked, 0 marked wrong, 1 marked uncertain [2026-10-19]
