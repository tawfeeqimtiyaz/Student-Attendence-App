// ============================================
// Mechanical Engineering — ME101, ME201, ME301
// ============================================

import type { CourseCurriculum } from './types.js';

export const ME: CourseCurriculum[] = [
  // ---------------------------------------------------------------- ME101
  {
    code: 'ME101',
    description:
      'Statics and dynamics of particles and rigid bodies: force systems, equilibrium, trusses, friction, centroids and moments of inertia, kinematics and kinetics.',
    modules: [
      {
        number: 1,
        title: 'Force Systems and Resultants',
        hours: 8,
        description: 'Vectors, forces, moments and the resultant of a force system.',
        topics: ['Laws of mechanics', 'Resolution and composition of forces', 'Parallelogram and triangle laws', 'Moment of a force and Varignon’s theorem', 'Couples', 'Resultant of coplanar concurrent and non-concurrent forces'],
        notes: `## Basics
Mechanics rests on Newton's three laws, the parallelogram law of forces and the principle of transmissibility (a force may slide along its line of action without changing its external effect on a rigid body). Forces are vectors with magnitude, direction, sense and point of application.

**Resolution**: a force F at angle θ to the x-axis has components Fx = F cosθ and Fy = F sinθ.
**Resultant of concurrent forces**: R = √((ΣFx)² + (ΣFy)²), at angle α = tan⁻¹(ΣFy / ΣFx) measured with the correct quadrant.
**Parallelogram law** for two forces P and Q at angle θ: R² = P² + Q² + 2PQ cosθ.

## Moments and couples
The **moment** of a force about a point is M = F × d, where d is the perpendicular distance from the point to the line of action (counter-clockwise is usually positive). **Varignon's theorem**: the moment of the resultant about any point equals the sum of the moments of its components about that point.

A **couple** is two equal, opposite, parallel forces separated by a distance d. Its moment F·d is the same about every point — a couple produces pure rotation and cannot be balanced by a single force.

## Non-concurrent forces
For a general coplanar system, R = √((ΣFx)² + (ΣFy)²) and its position x̄ is found from R·x̄ = ΣM about a chosen point. Any force can be replaced by an equal force at another point plus a couple (force–couple system).`,
      },
      {
        number: 2,
        title: 'Equilibrium of Rigid Bodies',
        hours: 8,
        description: 'Free-body diagrams, equilibrium equations, supports and beams.',
        topics: ['Free-body diagrams', 'Equations of equilibrium', "Lami's theorem", 'Types of supports and reactions', 'Types of beams and loads', 'Support reactions of beams'],
        notes: `## Equilibrium
A body is in equilibrium when the resultant force and the resultant moment are both zero. In 2-D: **ΣFx = 0, ΣFy = 0, ΣM = 0** — three independent equations, so at most three unknowns can be found (statically determinate).

**Free-body diagram (FBD)**: isolate the body, then show all external forces — applied loads, weight (at the centre of gravity) and reactions at the supports. The FBD is the most important step in solving any statics problem.

**Lami's theorem**: if three concurrent coplanar forces are in equilibrium, each force is proportional to the sine of the angle between the other two: P / sinα = Q / sinβ = R / sinγ. Useful for strings and smooth spheres.

## Supports
- **Roller / smooth surface** — one reaction, perpendicular to the surface.
- **Hinge (pin)** — two reaction components (Rx, Ry); no moment.
- **Fixed support** — Rx, Ry and a moment M.

## Beams
Beam types: simply supported, cantilever, overhanging, fixed and continuous. Loads: point loads, uniformly distributed loads (UDL — replace w kN/m over length L by wL acting at the centre of the length) and uniformly varying loads (triangular — total ½wL acting at L/3 from the larger end).

Example: a simply supported beam of span L with a point load W at distance a from support A gives R_B = W·a / L (taking moments about A) and R_A = W − R_B.`,
      },
      {
        number: 3,
        title: 'Trusses and Friction',
        hours: 9,
        description: 'Analysis of plane trusses and problems involving dry friction.',
        topics: ['Perfect, deficient and redundant trusses', 'Method of joints', 'Method of sections', 'Laws of dry friction', 'Angle of friction and angle of repose', 'Ladder and wedge friction', 'Belt friction'],
        notes: `## Trusses
A **truss** is made of straight two-force members pinned at joints, loaded only at the joints. A plane truss is **perfect** (statically determinate) when m = 2j − 3 (m members, j joints); m < 2j − 3 is deficient (a mechanism) and m > 2j − 3 is redundant.

- **Method of joints**: start at a joint with at most two unknown member forces; apply ΣFx = 0 and ΣFy = 0 at each joint. Assume members are in tension (forces pulling away from the joint); a negative answer means compression.
- **Method of sections**: cut through at most three members whose forces are unknown and apply the three equilibrium equations to one part. Taking moments about the intersection of two cut members gives the third force directly — ideal when only a few member forces are required.
- **Zero-force members**: at an unloaded joint with two non-collinear members, both are zero-force; at an unloaded joint with three members, two of which are collinear, the third is zero-force.

## Friction
Coulomb's laws of dry friction: friction opposes impending motion; limiting friction F = μN is independent of the contact area; kinetic friction is slightly less than static friction.
- **Angle of friction** φ: tanφ = μ. The **angle of repose** equals φ.
- On an inclined plane, a block is on the point of sliding when tanθ = μ.
- **Ladder problems**: apply friction at the floor and the wall (if rough) plus the three equilibrium equations.
- **Wedges**: draw separate FBDs of the wedge and the block with friction on every sliding surface.
- **Belt friction**: T1 / T2 = e^(μθ), where θ is the angle of lap in radians and T1 is the tight-side tension.`,
      },
      {
        number: 4,
        title: 'Centroid, Centre of Gravity and Moment of Inertia',
        hours: 8,
        description: 'Geometric properties of areas used in statics and strength of materials.',
        topics: ['Centroid of lines and areas', 'Centroid of composite areas', 'Centre of gravity', 'Second moment of area', 'Parallel and perpendicular axis theorems', 'Moment of inertia of standard and composite sections', 'Radius of gyration'],
        notes: `## Centroid
The **centroid** is the geometric centre of an area: x̄ = ΣA_i·x_i / ΣA_i and ȳ = ΣA_i·y_i / ΣA_i. For a composite area, split it into standard shapes and **subtract** holes (enter them with negative area).

Standard centroids: rectangle — at the centre; triangle — h/3 from the base; semicircle — 4r/(3π) from the diameter; quarter circle — 4r/(3π) from each straight edge.

The **centre of gravity** is the point through which the total weight acts; for a homogeneous body of uniform thickness it coincides with the centroid.

## Moment of inertia (second moment of area)
I_x = ∫y² dA and I_y = ∫x² dA. It measures resistance to bending and is used in the bending equation M/I = σ/y.
- Rectangle (b × d) about its centroidal axis parallel to b: I = b·d³/12; about the base: b·d³/3.
- Triangle about its centroidal axis parallel to the base: b·h³/36; about the base: b·h³/12.
- Circle about a diameter: π·d⁴/64. Semicircle about its diameter: π·d⁴/128.

**Parallel axis theorem**: I_AB = I_G + A·h², where h is the distance between the centroidal axis and the parallel axis AB.
**Perpendicular axis theorem**: I_z = I_x + I_y for a plane area (the polar moment of inertia, J = π·d⁴/32 for a circle).

**Radius of gyration**: k = √(I/A).

For a composite section (T, I, L or channel): find the centroid, then use the parallel axis theorem for each part and add.`,
      },
      {
        number: 5,
        title: 'Dynamics of Particles',
        hours: 9,
        description: 'Kinematics and kinetics: Newton’s laws, work-energy and impulse-momentum.',
        topics: ['Rectilinear motion and equations of motion', 'Curvilinear motion and projectiles', "Newton's second law and D'Alembert's principle", 'Work-energy principle', 'Impulse and momentum', 'Impact and coefficient of restitution', 'Principle of virtual work'],
        notes: `## Kinematics
For uniform acceleration: v = u + at, s = ut + ½at², v² = u² + 2as. For variable acceleration use a = dv/dt = v·dv/ds.

**Projectiles** (no air resistance): horizontal velocity is constant; vertical motion has acceleration −g. Time of flight T = 2u·sinθ/g; maximum height H = u²·sin²θ/(2g); horizontal range R = u²·sin2θ/g, which is maximum at θ = 45°.

**Curvilinear motion**: tangential acceleration a_t = dv/dt and normal (centripetal) acceleration a_n = v²/r.

## Kinetics
**Newton's second law**: ΣF = m·a. **D'Alembert's principle** adds an inertia force −m·a so that dynamics problems can be solved as equilibrium problems (ΣF − m·a = 0) — useful for connected bodies and lifts.

## Work and energy
Work done by a force: W = F·s·cosθ. **Work-energy principle**: the net work done on a body equals its change in kinetic energy: ΣW = ½m·v² − ½m·u². With only conservative forces, total mechanical energy (KE + PE) is conserved. Power = work / time = F·v.

## Impulse and momentum
Impulse = F·Δt = change in momentum m(v − u). Without external impulse, total momentum is conserved (collisions, recoil of a gun).

**Impact**: the coefficient of restitution e = (v2 − v1)/(u1 − u2) — the relative velocity of separation divided by that of approach. e = 1 for a perfectly elastic impact (kinetic energy conserved), e = 0 for a perfectly plastic impact (the bodies move together).

**Virtual work**: for a body in equilibrium, the total work done by the forces during any small virtual displacement is zero — an efficient way to find reactions in mechanisms.`,
      },
    ],
    textbooks: [
      { title: 'Vector Mechanics for Engineers: Statics and Dynamics', authors: 'Ferdinand P. Beer, E. Russell Johnston Jr.', publisher: 'McGraw Hill', kind: 'TEXTBOOK' },
      { title: 'Engineering Mechanics: Statics & Dynamics', authors: 'R. C. Hibbeler', publisher: 'Pearson', edition: '14th', year: 2016, kind: 'TEXTBOOK' },
      { title: 'Engineering Mechanics', authors: 'S. S. Bhavikatti', publisher: 'New Age International', kind: 'REFERENCE' },
      { title: 'Engineering Mechanics', authors: 'J. L. Meriam, L. G. Kraige', publisher: 'Wiley', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Engineering Mechanics (IIT Madras)',
        url: 'https://nptel.ac.in/courses/112106286',
        description: 'NPTEL course by Prof. K. Ramesh: free-body diagrams, equilibrium of rigid bodies, trusses and beams, friction, virtual work, and rigid-body kinematics and kinetics.',
      },
    ],
    questionBank: `## ME101 Question bank

### Short answer (2 marks)
1. State the principle of transmissibility.
2. State Varignon's theorem.
3. State Lami's theorem.
4. What is the condition for a perfect truss?
5. Define angle of repose and relate it to the coefficient of friction.
6. State the parallel axis theorem.

### Long answer (10 marks)
1. Find the resultant of four coplanar concurrent forces given in magnitude and direction.
2. Find the reactions of an overhanging beam carrying a point load and a UDL.
3. Find the forces in all members of a given truss by the method of joints and check two of them by the method of sections.
4. A ladder 5 m long rests against a rough wall and a rough floor (μ = 0.25). Find how far up a 75 kg person can climb before it slips.
5. Find the moment of inertia of an I-section about its centroidal axes.
6. Two balls collide directly with e = 0.6. Find their velocities after impact and the loss of kinetic energy.`,
    assignment: {
      title: 'Assignment 1 — Truss analysis',
      moduleNumber: 3,
      maxMarks: 20,
      description:
        'A simply supported Warren truss with span 6 m (three 2 m panels, equilateral triangles) carries a 10 kN load at each bottom panel point. Check that the truss is perfect, find the support reactions, and determine the force in every member using the method of joints. Verify the forces in the three members cut at mid-span using the method of sections.',
      instructions: 'Tabulate the member forces, marking each as tension (T) or compression (C). Draw clear free-body diagrams.',
      sampleAnswers: [
        'The truss has 7 joints and 11 members: m = 2j − 3 = 11, so it is perfect. By symmetry, with two 10 kN loads at the interior bottom joints, R_A = R_B = 10 kN. Joint A: the inclined member AC carries F sin60 = 10 kN, so F_AC = 11.55 kN (C) and the bottom chord AD = 11.55 cos60 = 5.77 kN (T). Joint C gives CD = 11.55 kN (T) and the top chord CE = 11.55 kN (C). At joint D, vertical equilibrium gives DE = 0 — the shear between the two loads is zero, so both middle diagonals are zero-force members — and the bottom chord DF = 11.55 kN (T). By symmetry the right half mirrors the left. Method of sections through CE, the diagonal and DF: taking moments about the top joint gives DF = (10 × 3 − 10 × 1) / (2 sin60) = 11.55 kN (T), which matches the joint method.',
        'Reactions are 10 kN each. Members are in tension and compression. Method of sections gives the same answer.',
      ],
    },
  },

  // ---------------------------------------------------------------- ME201
  {
    code: 'ME201',
    description:
      'Engineering thermodynamics: basic concepts, the first and second laws, entropy, properties of pure substances, availability, and gas power and vapour power cycles.',
    modules: [
      {
        number: 1,
        title: 'Basic Concepts and the Zeroth Law',
        hours: 7,
        description: 'The language of thermodynamics: systems, properties, processes, work and heat.',
        topics: ['System, boundary and surroundings', 'Closed, open and isolated systems', 'Intensive and extensive properties', 'State, process, path and cycle', 'Quasi-static process', 'Zeroth law and temperature scales', 'Work and heat transfer'],
        notes: `## Systems and properties
A **system** is the quantity of matter or region of space under study; everything else is the **surroundings**, separated by a **boundary**.
- **Closed system** (control mass): energy crosses the boundary but mass does not — a gas in a piston–cylinder.
- **Open system** (control volume): both mass and energy cross — turbines, compressors, nozzles.
- **Isolated system**: neither mass nor energy crosses.

**Properties** describe the state. **Intensive** properties do not depend on mass (pressure, temperature, specific volume); **extensive** properties do (volume, energy). A **state** is fixed by two independent properties for a simple compressible substance. A **process** is a change of state; a **cycle** returns to the initial state. A **quasi-static** process passes through a series of equilibrium states and can be drawn on a p-v diagram.

**Point vs path functions**: properties are point functions (exact differentials); work and heat are path functions (inexact differentials, written δW and δQ).

## Zeroth law
If two bodies are each in thermal equilibrium with a third body, they are in thermal equilibrium with each other. It is the basis of temperature measurement (thermometers). T(K) = t(°C) + 273.15.

## Work and heat
**Displacement work** for a quasi-static process: W = ∫p dV (the area under the curve on a p-V diagram).
- Constant pressure: W = p(V2 − V1). Constant volume: W = 0.
- Isothermal ideal gas: W = p1·V1·ln(V2/V1).
- Polytropic pV^n = C: W = (p1V1 − p2V2)/(n − 1).

Sign convention: heat added to the system is positive and work done by the system is positive. Heat is energy transferred because of a temperature difference.`,
      },
      {
        number: 2,
        title: 'First Law of Thermodynamics',
        hours: 9,
        description: 'Conservation of energy for closed systems and steady-flow devices.',
        topics: ['First law for a cycle and a process', 'Internal energy and enthalpy', 'Specific heats of ideal gases', 'Non-flow processes', 'Steady flow energy equation (SFEE)', 'Applications: nozzle, turbine, compressor, throttling, heat exchanger', 'PMM of the first kind'],
        notes: `## First law
For a cycle: ∮δQ = ∮δW. For a process in a closed system: **Q − W = ΔU** (internal energy is a property). For an ideal gas, internal energy and enthalpy depend only on temperature: ΔU = m·cv·ΔT and ΔH = m·cp·ΔT, with **h = u + pv**, cp − cv = R and γ = cp/cv (1.4 for air).

A perpetual motion machine of the first kind (producing work without any energy input) is impossible.

## Non-flow processes (ideal gas)
| Process | Law | Work W | Heat Q |
|---|---|---|---|
| Constant volume | p/T = C | 0 | m·cv·ΔT |
| Constant pressure | V/T = C | p(V2 − V1) | m·cp·ΔT |
| Isothermal | pV = C | p1V1·ln(V2/V1) | Q = W |
| Adiabatic (reversible) | pV^γ = C | (p1V1 − p2V2)/(γ − 1) | 0 |
| Polytropic | pV^n = C | (p1V1 − p2V2)/(n − 1) | W·(γ − n)/(γ − 1) |

## Steady flow energy equation
For a control volume with steady flow (per unit mass):
**q − w = (h2 − h1) + (V2² − V1²)/2 + g(z2 − z1)**
- **Nozzle**: q = w = 0, so V2 = √(2(h1 − h2) + V1²) — enthalpy is converted to kinetic energy.
- **Turbine**: adiabatic, w = h1 − h2 (work output).
- **Compressor/pump**: w = −(h2 − h1) (work input).
- **Throttling valve**: q = w = 0 and negligible velocity change, so **h1 = h2** (isenthalpic).
- **Heat exchanger**: no work; the heat lost by the hot fluid equals the heat gained by the cold fluid.`,
      },
      {
        number: 3,
        title: 'Second Law and Entropy',
        hours: 10,
        description: 'Direction of processes, heat engines, the Carnot cycle and entropy.',
        topics: ['Heat engines, refrigerators and heat pumps', 'Kelvin-Planck and Clausius statements', 'Reversible and irreversible processes', 'Carnot cycle and Carnot theorem', 'Clausius inequality', 'Entropy and the principle of increase of entropy', 'Entropy change of ideal gases'],
        notes: `## Heat engines and refrigerators
A **heat engine** takes heat Q_H from a hot reservoir, does work W and rejects Q_L to a cold reservoir: thermal efficiency η = W/Q_H = 1 − Q_L/Q_H.
A **refrigerator** removes Q_L from a cold space using work W: COP_R = Q_L/W. A **heat pump** delivers Q_H: COP_HP = Q_H/W = COP_R + 1.

## Statements of the second law
- **Kelvin-Planck**: no cyclic device can produce work while exchanging heat with only one reservoir (no 100% efficient engine; a PMM of the second kind is impossible).
- **Clausius**: heat cannot flow from a colder to a hotter body without external work.
The two statements are equivalent — violating one violates the other.

**Irreversibilities**: friction, unrestrained expansion, heat transfer across a finite temperature difference, mixing.

## Carnot cycle
Two reversible isothermal and two reversible adiabatic processes. **η_Carnot = 1 − T_L/T_H** (absolute temperatures); COP_R,Carnot = T_L/(T_H − T_L). **Carnot theorem**: no engine operating between two reservoirs is more efficient than a reversible engine, and all reversible engines between the same reservoirs have the same efficiency.

## Entropy
**Clausius inequality**: ∮δQ/T ≤ 0 (equality for reversible cycles). Entropy is a property defined by dS = (δQ/T)_rev. For any process, ΔS ≥ ∫δQ/T, and for an isolated system **ΔS_isolated ≥ 0** — the principle of increase of entropy; entropy generation measures irreversibility.

Ideal gas: Δs = cp·ln(T2/T1) − R·ln(p2/p1) = cv·ln(T2/T1) + R·ln(v2/v1). A reversible adiabatic process is **isentropic**: T2/T1 = (p2/p1)^((γ − 1)/γ).`,
      },
      {
        number: 4,
        title: 'Properties of Pure Substances and Availability',
        hours: 8,
        description: 'Phase change, steam tables and the useful work potential of energy.',
        topics: ['Phases and phase-change processes', 'p-v, T-s and h-s (Mollier) diagrams', 'Critical and triple points', 'Dryness fraction', 'Using steam tables', 'Availability (exergy) and irreversibility'],
        notes: `## Pure substances
A pure substance has a uniform, fixed chemical composition (water, refrigerants). Heating water at constant pressure: compressed liquid → saturated liquid → wet (liquid–vapour) mixture → saturated vapour → superheated vapour. On the T-v diagram, the saturated-liquid and saturated-vapour lines meet at the **critical point** (water: 22.06 MPa, 373.95 °C), above which there is no distinct phase change. At the **triple point** (0.01 °C, 0.6117 kPa) solid, liquid and vapour coexist.

## Wet steam
The **dryness fraction** x = mass of vapour / total mass. Properties of wet steam:
v = vf + x·vfg, h = hf + x·hfg, s = sf + x·sfg
(subscript f = saturated liquid, g = saturated vapour, fg = g − f, all read from **steam tables** at the given pressure or temperature). For superheated steam, read the superheated tables directly; the degree of superheat is T − T_sat.

The **Mollier (h-s) chart** is convenient for turbine and nozzle calculations because an isentropic expansion is a vertical line and the enthalpy drop is read directly. The dryness fraction is measured with throttling and separating calorimeters.

## Availability
**Availability (exergy)** is the maximum useful work obtainable as a system comes into equilibrium with the environment (the dead state at T₀, p₀). For a closed system: Φ = (U − U₀) + p₀(V − V₀) − T₀(S − S₀). **Irreversibility** I = W_rev − W_actual = T₀·S_gen (the Gouy-Stodola theorem). Second-law efficiency = actual useful work / maximum possible work — it shows how close a device comes to ideal performance.`,
      },
      {
        number: 5,
        title: 'Gas Power and Vapour Power Cycles',
        hours: 9,
        description: 'Ideal cycles for IC engines, gas turbines and steam power plants.',
        topics: ['Air-standard assumptions', 'Otto cycle', 'Diesel cycle', 'Dual cycle', 'Brayton cycle', 'Rankine cycle', 'Mean effective pressure and work ratio'],
        notes: `## Air-standard assumptions
Air is the working fluid (an ideal gas with constant specific heats), combustion is replaced by heat addition and exhaust by heat rejection, and all processes are internally reversible.

## Otto cycle (spark ignition)
Isentropic compression, constant-volume heat addition, isentropic expansion, constant-volume heat rejection. **η_Otto = 1 − 1/r^(γ − 1)**, where r is the compression ratio. Efficiency rises with r, but r is limited (about 8–12) by knock.

## Diesel cycle (compression ignition)
Heat is added at constant pressure. With cut-off ratio ρ = V3/V2:
**η_Diesel = 1 − (1/r^(γ − 1)) · (ρ^γ − 1)/(γ(ρ − 1))**.
For the same compression ratio, η_Otto > η_Diesel; but diesel engines run at much higher r (14–22), so they are more efficient in practice.

**Dual cycle**: heat is added partly at constant volume and partly at constant pressure — closer to real high-speed CI engines. For the same maximum pressure and temperature: η_Diesel > η_Dual > η_Otto.

**Mean effective pressure** MEP = net work / swept volume — used to compare engines of different sizes.

## Brayton cycle (gas turbine)
Isentropic compression, constant-pressure heat addition, isentropic expansion, constant-pressure heat rejection. **η_Brayton = 1 − 1/r_p^((γ − 1)/γ)**, where r_p is the pressure ratio. A large part of the turbine work drives the compressor (low work ratio). Regeneration, intercooling and reheating improve performance.

## Rankine cycle (steam power plant)
1–2 pump (isentropic), 2–3 boiler (constant pressure), 3–4 turbine (isentropic expansion), 4–1 condenser. **η = (W_turbine − W_pump)/Q_in = ((h3 − h4) − (h2 − h1))/(h3 − h2)**, with pump work ≈ v_f·(p2 − p1), which is small. Efficiency improves with higher boiler pressure, superheating, a lower condenser pressure, reheating and regenerative feed-water heating.`,
      },
    ],
    textbooks: [
      { title: 'Engineering Thermodynamics', authors: 'P. K. Nag', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: 'Thermodynamics: An Engineering Approach', authors: 'Yunus A. Çengel, Michael A. Boles', publisher: 'McGraw Hill', kind: 'TEXTBOOK' },
      { title: 'Engineering Thermodynamics', authors: 'R. K. Rajput', publisher: 'Laxmi Publications', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Engineering Thermodynamics (IIT Madras)',
        url: 'https://onlinecourses.nptel.ac.in/noc23_me141/preview',
        description: 'NPTEL 12-week core course by Prof. V. Raghavan covering the first and second laws, entropy and thermodynamic cycles.',
      },
    ],
    questionBank: `## ME201 Question bank

### Short answer (2 marks)
1. Differentiate between intensive and extensive properties.
2. Why is work a path function?
3. Write the SFEE for a nozzle and for a throttling valve.
4. State the Kelvin-Planck and Clausius statements.
5. Define dryness fraction.
6. Write the efficiency of the Otto cycle and state what limits the compression ratio.

### Long answer (10 marks)
1. 0.5 kg of air expands polytropically (n = 1.3) from 10 bar, 200 °C to 2 bar. Find the work, heat transfer and change in internal energy.
2. Steam enters a turbine at 30 bar, 400 °C at 1 kg/s and leaves at 0.1 bar with x = 0.9. Find the power output, neglecting changes in kinetic and potential energy.
3. Prove that the Kelvin-Planck and Clausius statements are equivalent.
4. Show that entropy is a property and derive the entropy change of an ideal gas.
5. Compare the Otto, Diesel and Dual cycles for (a) the same compression ratio and (b) the same maximum pressure.
6. Explain the effect of boiler pressure, superheat and condenser pressure on the Rankine cycle efficiency.`,
    assignment: {
      title: 'Assignment 1 — First-law analysis of steady-flow devices',
      moduleNumber: 2,
      maxMarks: 20,
      description:
        'Air enters a compressor at 1 bar, 27 °C and leaves at 6 bar, 250 °C, with a mass flow rate of 0.5 kg/s and a heat loss of 10 kJ/kg. Using the steady flow energy equation, find the power required (cp = 1.005 kJ/kg·K, neglect changes in kinetic and potential energy). Then explain how the SFEE simplifies for a nozzle, a turbine and a throttling valve, with one practical example of each.',
      instructions: 'State your assumptions and sign convention clearly. Show units at every step.',
      sampleAnswers: [
        'Assumptions: steady flow, ideal gas, ΔKE = ΔPE = 0; heat added and work done by the system are positive. SFEE per kg: q − w = h2 − h1 = cp(T2 − T1) = 1.005 × (523 − 300) = 224.1 kJ/kg. With q = −10 kJ/kg (heat loss), w = q − Δh = −10 − 224.1 = −234.1 kJ/kg, i.e. 234.1 kJ/kg of work input. Power = 0.5 × 234.1 = 117.1 kW. Nozzle: q = w = 0, so V2 = √(2(h1 − h2) + V1²) — e.g. a steam turbine nozzle. Turbine: adiabatic, w = h1 − h2 — e.g. a steam turbine in a thermal power plant. Throttling: q = w = 0 and ΔKE ≈ 0, so h1 = h2 — e.g. the expansion valve of a refrigerator.',
        'Work = cp × ΔT = 1.005 × 223 = 224 kW. A nozzle increases velocity and a turbine produces work.',
      ],
    },
  },

  // ---------------------------------------------------------------- ME301
  {
    code: 'ME301',
    description:
      'Design of machine elements: design philosophy and materials, theories of failure, design for fluctuating loads, joints, shafts, keys and couplings, springs, bearings and an introduction to gears.',
    modules: [
      {
        number: 1,
        title: 'Design Philosophy, Materials and Theories of Failure',
        hours: 8,
        description: 'The design process, material selection, factor of safety and failure criteria.',
        topics: ['Design process and considerations', 'Standards and preferred numbers', 'Engineering materials and their designation', 'Factor of safety', 'Static stresses and combined stresses', 'Theories of failure: Rankine, Tresca, von Mises'],
        notes: `## The design process
Recognise the need → define the problem → synthesis (concepts) → analysis of forces and stresses → material selection → detailed design and drawings → prototype and testing. Considerations include strength, rigidity, wear, manufacturing, cost, safety, ergonomics and standardisation. **Preferred numbers** (Renard series R5, R10, R20, R40 — geometric progressions) standardise sizes.

## Materials
Cast iron (good in compression, damping, poor in tension — e.g. FG 200), plain carbon steels (e.g. 40C8: 0.40% carbon, 0.8% manganese), alloy steels (e.g. 40Cr1) and non-ferrous metals. Ductile materials are designed on the **yield strength**; brittle materials on the **ultimate strength**.

**Factor of safety (FoS)** = failure stress / allowable (working) stress. Typical values: 1.5–2 for ductile materials under steady load; higher for brittle materials, shock loads, or uncertain loads and material properties.

## Theories of failure (combined stresses)
With principal stresses σ1 ≥ σ2 ≥ σ3:
- **Maximum principal stress (Rankine)**: σ1 ≤ S_yt/FoS — suits brittle materials.
- **Maximum shear stress (Tresca/Guest)**: (σ1 − σ3)/2 ≤ S_sy/FoS with S_sy = 0.5·S_yt — conservative for ductile materials.
- **Distortion energy (von Mises–Hencky)**: √(σ1² + σ2² − σ1·σ2) ≤ S_yt/FoS in 2-D, with S_sy = 0.577·S_yt — the most accurate for ductile materials.
- Maximum principal strain (St. Venant) and total strain energy (Haigh) theories are rarely used.

For a shaft under bending stress σ and torsional shear stress τ: Tresca gives σ_eq = √(σ² + 4τ²); von Mises gives σ_eq = √(σ² + 3τ²).`,
      },
      {
        number: 2,
        title: 'Design against Fluctuating Loads',
        hours: 9,
        description: 'Stress concentration, fatigue and design for finite and infinite life.',
        topics: ['Stress concentration and Kt', 'Notch sensitivity and Kf', 'Fluctuating, repeated and reversed stresses', 'Endurance limit and S-N curve', 'Endurance limit modifying factors', 'Soderberg, Goodman and Gerber criteria'],
        notes: `## Stress concentration
Discontinuities (holes, fillets, keyways, grooves) raise the local stress. The **theoretical stress concentration factor** Kt = maximum stress / nominal stress, read from charts. The **fatigue stress concentration factor** Kf = 1 + q(Kt − 1), where the **notch sensitivity** q is between 0 and 1. Mitigation: generous fillet radii, relief grooves, avoiding sharp corners.

## Fatigue
Parts under fluctuating stress fail at stresses well below the ultimate strength by crack initiation and growth. For a fluctuating stress: mean σm = (σmax + σmin)/2 and amplitude σa = (σmax − σmin)/2. For **completely reversed** stress σm = 0; for **repeated** stress σmin = 0.

The **S-N curve** plots the stress amplitude against the number of cycles (log scale). Steels have an **endurance limit** (about 10⁶ cycles) below which life is infinite; for a rotating-beam test specimen, S'e ≈ 0.5·S_ut. The component endurance limit is
**Se = Ka·Kb·Kc·Kd·S'e** — surface finish (Ka), size (Kb), reliability (Kc) and other factors (Kd, including 1/Kf).

## Combined mean and alternating stress
- **Soderberg line**: σa/Se + σm/S_yt = 1/FoS — conservative; guards against yielding.
- **Goodman line**: σa/Se + σm/S_ut = 1/FoS — widely used in design.
- **Gerber parabola**: (FoS·σa)/Se + (FoS·σm/S_ut)² = 1 — fits test data closely.

For finite life, interpolate on the S-N curve between 10³ cycles (≈ 0.9·S_ut) and 10⁶ cycles (Se). Under variable amplitude loading, use **Miner's rule**: Σ(n_i/N_i) = 1 at failure.`,
      },
      {
        number: 3,
        title: 'Design of Joints',
        hours: 9,
        description: 'Permanent and detachable joints: riveted, welded, bolted, cotter and knuckle joints.',
        topics: ['Riveted joints: types, failures, efficiency', 'Welded joints: butt and fillet welds', 'Strength of fillet welds', 'Eccentrically loaded welded and bolted joints', 'Threaded fasteners and bolt design', 'Cotter and knuckle joints'],
        notes: `## Riveted joints
Lap and butt joints (single/double riveted, chain or zig-zag). Failure modes of a riveted joint and their strengths per pitch length p:
- Tearing of the plate between rivets: Pt = (p − d)·t·σt
- Shearing of the rivet: Ps = n·(π/4)·d²·τ (×2 for double shear, about ×1.875 per IS for butt joints with double cover straps)
- Crushing of the rivet/plate: Pc = n·d·t·σc
**Efficiency** η = least of (Pt, Ps, Pc) / strength of the solid plate (p·t·σt). Unwin's formula for the rivet diameter: d = 6√t (mm).

## Welded joints
- **Butt weld**: P = σt·t·l.
- **Fillet weld**: failure is in shear across the **throat** t = 0.707·s (s = leg size). Parallel fillet weld: P = 0.707·s·l·τ (for a double weld, 1.414·s·l·τ). Transverse fillet weld: P = 0.707·s·l·σt.
- **Eccentric loading**: combine the direct (primary) shear P/A with the torsional (secondary) shear P·e·r/J, then add the two vectorially at the most stressed point.

## Bolted joints
The bolt is sized on its **core (minor) diameter** area for tension: P = (π/4)·dc²·σt. Bolts are pre-loaded (initial tension). For eccentric loads in the plane of the joint, the shear is shared with direct and torsional components as in welds; for loads perpendicular to the plane, the bolt farthest from the tilting edge carries the maximum tension.

## Cotter and knuckle joints
A **cotter joint** (socket and spigot) connects rods under axial tension or compression; the cotter is a tapered wedge (taper about 1 in 32 to 1 in 48) designed against shear, crushing and bending. A **knuckle joint** connects rods that need some angular movement (as in a tie bar); its pin is designed for double shear, bending and crushing.`,
      },
      {
        number: 4,
        title: 'Shafts, Keys and Couplings',
        hours: 9,
        description: 'Transmitting power through shafts, keys and couplings.',
        topics: ['Shaft design for strength', 'Combined bending and torsion', 'ASME code for shaft design', 'Design for torsional rigidity', 'Keys: sunk, saddle, feather, splines', 'Rigid and flexible couplings'],
        notes: `## Power and torque
P = 2π·N·T / 60 (P in W, N in rpm, T in N·m).

## Shaft design
- **Pure torsion**: τ = 16T/(π·d³).
- **Pure bending**: σ = 32M/(π·d³).
- **Combined bending and torsion**:
  - Maximum shear stress theory: **equivalent torque Te = √(M² + T²)** and τ_max = 16·Te/(π·d³).
  - Maximum normal stress theory: **equivalent bending moment Me = ½(M + √(M² + T²))** and σ = 32·Me/(π·d³).
- **ASME code** with shock and fatigue factors: τ = 16/(π·d³)·√((Kb·M)² + (Kt·T)²), where Kb and Kt range from 1.5 to 3 depending on the load type.
- **Torsional rigidity**: the angle of twist θ = T·L/(G·J), commonly limited to 0.25° per metre of length. Design for both strength and rigidity and choose the larger diameter.
- A hollow shaft is lighter and stiffer for the same strength: τ = 16T/(π·do³·(1 − k⁴)) with k = di/do.

## Keys
A key transmits torque between the shaft and the hub. Types: **sunk keys** (rectangular, square, parallel, gib-head), **saddle keys** (friction only), **feather keys** (allow axial sliding), **Woodruff keys** and **splines** (high torque, sliding gears). A rectangular sunk key of width w, height h and length l is checked for **shear** τ = 2T/(w·l·d) and **crushing** σc = 4T/(h·l·d). Typical proportions: w = d/4.

## Couplings
- **Rigid couplings** (muff/sleeve, clamp, flange) need accurate alignment. Flange coupling bolts are designed in shear: T = n·(π/4)·db²·τ·(D/2), where D is the bolt pitch circle diameter.
- **Flexible couplings** (bushed-pin type, Oldham's, universal joint) tolerate misalignment and absorb shocks.`,
      },
      {
        number: 5,
        title: 'Springs, Rolling Contact Bearings and Spur Gears',
        hours: 9,
        description: 'Energy-storing elements, bearing selection and gear tooth strength.',
        topics: ['Helical compression springs', 'Wahl factor and spring deflection', 'Leaf springs', 'Rolling contact bearings: types and nomenclature', 'Static and dynamic load capacity, bearing life', 'Spur gear terminology and the Lewis equation'],
        notes: `## Helical springs
For mean coil diameter D, wire diameter d and spring index C = D/d (typically 4–12):
- Shear stress **τ = K·8·P·D/(π·d³)**, where the **Wahl factor** K = (4C − 1)/(4C − 4) + 0.615/C corrects for direct shear and coil curvature.
- Deflection **δ = 8·P·D³·N/(G·d⁴)**, where N is the number of active coils; stiffness k = P/δ.
- Springs in series: 1/k = 1/k1 + 1/k2; springs in parallel: k = k1 + k2.
- Check the **solid length** and the **buckling** of long compression springs (free length / D > 4).

**Leaf (laminated) springs** — used in vehicle suspensions — are designed on bending stress, σ = 6·P·L/(n·b·t²), with graduated and full-length leaves (nipping equalises the stresses).

## Rolling contact bearings
Ball bearings (deep groove, angular contact, thrust) and roller bearings (cylindrical, taper, spherical, needle). The **basic dynamic load rating C** is the load that 90% of bearings survive for one million revolutions.
- **Rating life: L10 = (C/P)^p million revolutions**, with p = 3 for ball bearings and 10/3 for roller bearings. In hours: L10h = L10 × 10⁶ / (60·N).
- **Equivalent dynamic load** P = X·V·Fr + Y·Fa (radial and axial loads combined using factors from the catalogue).
- Bearings are selected from the manufacturer's catalogue so that the required C ≤ the catalogue C.

## Spur gears
Terminology: pitch circle, module m = d/z, circular pitch p = π·m, pressure angle (20°), addendum = m, dedendum = 1.25m. The velocity ratio = N1/N2 = z2/z1.

The **Lewis equation** for tooth bending strength: **Fb = σb·b·m·Y**, where b is the face width (about 10m) and Y the Lewis form factor (Y = 0.484 − 2.87/z for 20° full-depth teeth). The tangential load is Ft = 2T/d, increased by a velocity (Barth) factor; the dynamic load is checked with the Buckingham equation and surface durability with Hertzian (wear) strength.`,
      },
    ],
    textbooks: [
      { title: 'Design of Machine Elements', authors: 'V. B. Bhandari', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: "Shigley's Mechanical Engineering Design", authors: 'Richard G. Budynas, J. Keith Nisbett', publisher: 'McGraw Hill', kind: 'TEXTBOOK' },
      { title: 'Design Data: Data Book of Engineers', authors: 'PSG College of Technology', publisher: 'Kalaikathir Achchagam', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Design of Machine Elements I (IIT Kharagpur)',
        url: 'https://nptel.ac.in/courses/112105124',
        description: 'NPTEL course covering design philosophy, materials, stresses, fatigue, joints, springs, shafts and pressure vessels.',
      },
    ],
    questionBank: `## ME301 Question bank

### Short answer (2 marks)
1. Define factor of safety and give typical values for ductile materials.
2. Which theory of failure is best for ductile materials, and why?
3. Differentiate between Kt and Kf.
4. Why are fillet welds designed on the throat area?
5. What is the Wahl factor?
6. Define the L10 life of a bearing.

### Long answer (10 marks)
1. A shaft is subjected to M = 3000 N·m and T = 5000 N·m. Find the diameter using the maximum shear stress and the distortion energy theories (S_yt = 380 MPa, FoS = 2.5).
2. Design a shaft subjected to fully reversed bending using the Goodman criterion, including surface and size factors.
3. Design a double-riveted lap joint for 12 mm plates and find its efficiency.
4. Design a protected-type flange coupling to transmit 15 kW at 900 rpm.
5. Design a helical compression spring for a maximum load of 1000 N with a deflection of 25 mm and spring index 6.
6. Select a deep groove ball bearing for a radial load of 4 kN and an axial load of 1.5 kN at 1000 rpm for 20,000 hours.`,
    assignment: {
      title: 'Assignment 1 — Shaft design under combined loading',
      moduleNumber: 4,
      maxMarks: 25,
      description:
        'A line shaft transmits 20 kW at 300 rpm. It carries a pulley at mid-span of a 1 m simply supported length, and the pulley exerts a total vertical belt pull of 3 kN. Find the shaft diameter using the maximum shear stress theory (allowable shear stress 50 MPa) and check it for torsional rigidity (G = 80 GPa, twist ≤ 0.25° per metre). Then design a rectangular sunk key for the pulley.',
      instructions: 'Use the ASME shock factors Kb = 1.5 and Kt = 1.0 and state the standard shaft size you select.',
      sampleAnswers: [
        'Torque T = 60P/(2πN) = 60 × 20000/(2π × 300) = 636.6 N·m. Maximum bending moment at mid-span M = WL/4 = 3000 × 1/4 = 750 N·m. Equivalent torque with shock factors Te = √((1.5 × 750)² + (1.0 × 636.6)²) = √(1125² + 636.6²) = 1292.6 N·m. d³ = 16Te/(π × 50) = 16 × 1292.6 × 10³/(π × 50) → d = 50.9 mm. Rigidity: θ = TL/(GJ) ≤ 0.25° = 0.004363 rad per m → J ≥ 636.6 × 1/(80 × 10⁹ × 0.004363) = 1.824 × 10⁶ mm⁴ → d = (32J/π)^(1/4) = 65.7 mm. Rigidity governs, so a standard 70 mm shaft is selected. Key for a 70 mm shaft: w = 20 mm, h = 12 mm. Shear: l = 2T/(w·d·τ) = 2 × 636600/(20 × 70 × 50) = 18.2 mm; crushing (σc = 100 MPa): l = 4T/(h·d·σc) = 4 × 636600/(12 × 70 × 100) = 30.3 mm. Take a key 20 × 12 × 40 mm.',
        'Torque = 636 Nm, diameter from strength is about 50 mm. Key width is d/4.',
      ],
    },
  },
];
