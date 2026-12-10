// ============================================
// Civil Engineering — CE101, CE201, CE301
// ============================================

import type { CourseCurriculum } from './types.js';

export const CE: CourseCurriculum[] = [
  // ---------------------------------------------------------------- CE101
  {
    code: 'CE101',
    description:
      'Engineering graphics as the language of engineers: drawing standards and scales, engineering curves, orthographic projections of points, lines, planes and solids, sections and developments, isometric views and computer-aided drafting.',
    modules: [
      {
        number: 1,
        title: 'Drawing Standards, Lettering, Dimensioning and Scales',
        hours: 7,
        description: 'Conventions of engineering drawing and the construction of scales.',
        topics: ['Drawing instruments and sheet layout', 'BIS conventions (SP 46)', 'Types of lines', 'Lettering and dimensioning systems', 'Representative fraction', 'Plain, diagonal and vernier scales'],
        notes: `## Conventions
Engineering drawings in India follow **SP 46: 2003** (BIS code of practice for engineering drawing). Standard sheet sizes: A0 (841 × 1189 mm) down to A4 (210 × 297 mm), each half the area of the previous one. The title block sits at the bottom-right corner.

**Types of lines**: continuous thick (visible outlines), continuous thin (dimension, extension, leader and hatching lines), dashed (hidden edges), chain thin (centre lines and axes), chain thick (cutting-plane ends) and continuous thin freehand (break lines).

**Lettering**: single-stroke capital letters, vertical or inclined at 75°, with standard heights (e.g. 3.5, 5, 7 and 10 mm).

**Dimensioning**: aligned system (text parallel to the dimension line, readable from the bottom or right) or unidirectional system (all text horizontal). Dimensions are in mm, every feature is dimensioned once, and dimensions are placed outside the view where possible, avoiding hidden lines.

## Scales
**Representative fraction (RF)** = drawing length / actual length, in the same units. RF < 1 is a reducing scale (maps, buildings), RF > 1 enlarging (watch parts) and RF = 1 full size.
- **Plain scale** — shows two units (e.g. metres and decimetres).
- **Diagonal scale** — shows three units (e.g. m, dm, cm) using the principle of similar triangles on diagonals.
- **Vernier scale** — reads small divisions using a main scale and a vernier: least count = 1 main scale division − 1 vernier scale division.

Length of the scale = RF × maximum length to be measured.`,
      },
      {
        number: 2,
        title: 'Engineering Curves',
        hours: 7,
        description: 'Construction of conics, cycloidal curves and involutes.',
        topics: ['Conic sections', 'Eccentricity method for ellipse, parabola and hyperbola', 'Concentric circle and oblong methods for ellipses', 'Cycloid, epicycloid and hypocycloid', 'Involute of a circle and a polygon', 'Tangents and normals to curves'],
        notes: `## Conic sections
Cutting a right circular cone with a plane gives a circle (perpendicular to the axis), an **ellipse** (inclined to the axis, cutting all generators), a **parabola** (parallel to one generator) or a **hyperbola** (parallel to the axis).

**Eccentricity e** = distance of a point from the focus / its distance from the directrix: e < 1 ellipse, e = 1 parabola, e > 1 hyperbola. In the eccentricity method, the vertex divides the focus–directrix distance in the ratio e; draw a line through the vertex at the corresponding slope, take points on it, and swing arcs from the focus with the measured radii.

Other ellipse methods: the **concentric circles** method (major and minor axes as diameters), the oblong (rectangle) method and the arcs-of-circles method. For any ellipse, PF1 + PF2 = major axis length.

Parabolas are used in reflectors and arches; hyperbolas in cooling towers and gear profiles.

## Cycloidal curves
- **Cycloid** — the locus of a point on the circumference of a circle rolling along a straight line. One revolution covers a length πD; divide the circle and the base length into 12 equal parts and plot.
- **Epicycloid** — the circle rolls on the outside of another circle; **hypocycloid** — on the inside.

## Involutes
The **involute** of a circle is the path traced by the end of a taut string unwound from the circle (length of one turn = πD). Involute profiles are used for **gear teeth**.

Tangent and normal at a point: for a cycloid, the normal passes through the point of contact of the rolling circle; for an involute, the normal is tangent to the base circle.`,
      },
      {
        number: 3,
        title: 'Orthographic Projections of Points, Lines and Planes',
        hours: 10,
        description: 'Representing three-dimensional geometry in two-dimensional views.',
        topics: ['Principal planes and quadrants', 'First- and third-angle projection', 'Projections of points', 'Projections of straight lines: true length and inclinations', 'Traces of lines', 'Projections of planes inclined to one and both reference planes'],
        notes: `## Principles
**Orthographic projection** uses parallel projectors perpendicular to the plane of projection. The principal planes are the horizontal plane (HP) and the vertical plane (VP), meeting at the reference line **XY**; a profile plane (PP) gives the side view.
- **First-angle projection** (object in the first quadrant; the standard in India per BIS): the top view is drawn below XY and the left side view to the right of the front view.
- **Third-angle projection** (used in the USA): the top view is above and the right side view to the right.
Symbol: a truncated cone in front and side view.

## Points
A point A, a mm above HP and b mm in front of VP: the front view a' is a mm above XY; the top view a is b mm below XY (in the first quadrant).

## Straight lines
A line parallel to a plane shows its **true length (TL)** in that plane. A line inclined at θ to HP and φ to VP is solved in two stages: (1) draw it parallel to one plane to get its true length and one inclination; (2) rotate it to the required second inclination, keeping the first constant. The **locus lines** of the end points fix the final views.

Apparent lengths and angles: the front view length = TL·cosφ and the top view length = TL·cosθ, and the apparent angles α and β are always greater than the true angles θ and φ.

**Traces**: the horizontal trace (HT) is where the line, extended, meets HP; the vertical trace (VT) is where it meets VP.

## Planes
Lamina (triangle, square, pentagon, hexagon, circle) in simple and inclined positions. Change-of-position method: begin with the plane parallel to one reference plane (true shape), then tilt it to the required angle with HP, then rotate it to the required position with VP.`,
      },
      {
        number: 4,
        title: 'Projections of Solids, Sections and Development',
        hours: 10,
        description: 'Solids in various positions, sectional views and surface development.',
        topics: ['Prisms, pyramids, cylinders and cones', 'Solids with the axis inclined to HP and VP', 'Section planes and sectional views', 'True shape of a section', 'Development of lateral surfaces', 'Parallel-line and radial-line development'],
        notes: `## Projections of solids
**Polyhedra**: prisms and pyramids (triangular, square, pentagonal, hexagonal). **Solids of revolution**: cylinder and cone. Positions: axis perpendicular to HP or VP, parallel to both, or inclined to one or both planes. As with planes, the inclined positions are drawn in stages: (1) the simple position with the axis perpendicular to a plane (true shape of the base); (2) tilt the axis to the given angle; (3) rotate to the given angle with the other plane. Hidden edges are shown dashed.

## Sections
A **section plane** cuts a solid to show internal detail. A section plane perpendicular to VP and inclined to HP is shown as a line (its VT) in the front view; the sectional top view is drawn and the cut surface is **hatched** with thin lines at 45°. The **true shape of the section** is obtained by projecting onto an auxiliary plane parallel to the section plane. Sections of a cone give circles, ellipses, parabolas or hyperbolas, depending on the cutting angle.

## Development of surfaces
**Development** unfolds the lateral surface of a solid into a flat pattern — used for sheet-metal work (ducts, hoppers, funnels, chimneys).
- **Parallel-line development** — prisms and cylinders: a rectangle of length equal to the base perimeter (πD for a cylinder) and height equal to the height of the solid.
- **Radial-line development** — pyramids and cones: a sector of radius equal to the slant height L, with sector angle θ = 360° × r/L for a cone.
- For truncated or cut solids, transfer the points of the cut onto the generators of the development and join them with a smooth curve.`,
      },
      {
        number: 5,
        title: 'Isometric Projection and Computer-Aided Drafting',
        hours: 8,
        description: 'Pictorial views and producing drawings with CAD software.',
        topics: ['Isometric axes, lines and planes', 'Isometric scale', 'Isometric view vs isometric projection', 'Isometric views of planes and solids', 'Conversion of isometric to orthographic views', 'CAD basics: coordinates, drawing and editing commands, layers, dimensioning'],
        notes: `## Isometric projection
An **isometric** drawing is a pictorial view in which the three principal axes are equally foreshortened and appear 120° apart (two axes at 30° to the horizontal and one vertical). Lines parallel to these axes are **isometric lines**; only along them can measurements be made directly.

**Isometric scale**: true lengths are foreshortened by √(2/3) ≈ **0.816**. An **isometric projection** uses this reduced scale; an **isometric view (drawing)** uses true lengths and is therefore about 22.5% larger — both have the same shape. Circles appear as ellipses, constructed by the **four-centre method** inside an isometric rhombus.

Conversion exercises: given the front, top and side views, build the isometric view by enclosing the object in a box and removing material; given the isometric view, draw the orthographic views in first-angle projection with dimensions.

## Computer-aided drafting (CAD)
CAD software (e.g. AutoCAD) draws precise, editable and reusable drawings.
- **Coordinate entry**: absolute (x, y), relative (@dx, dy) and polar (@length<angle).
- **Drawing commands**: LINE, CIRCLE, ARC, RECTANGLE, POLYGON, ELLIPSE, POLYLINE.
- **Modify commands**: MOVE, COPY, ROTATE, SCALE, MIRROR, OFFSET, TRIM, EXTEND, FILLET, CHAMFER, ARRAY.
- **Drawing aids**: GRID, SNAP, ORTHO, OSNAP (endpoint, midpoint, centre, intersection), POLAR tracking.
- **Organisation**: layers (separate line types and colours), blocks, dimension styles, hatching (HATCH) and plotting to scale.
3-D modelling extends to solid primitives (BOX, CYLINDER), EXTRUDE, REVOLVE and Boolean operations (UNION, SUBTRACT).`,
      },
    ],
    textbooks: [
      { title: 'Engineering Drawing', authors: 'N. D. Bhatt, V. M. Panchal, P. R. Ingle', publisher: 'Charotar Publishing House', kind: 'TEXTBOOK' },
      { title: 'Engineering Drawing and Graphics + AutoCAD', authors: 'K. Venugopal', publisher: 'New Age International', kind: 'TEXTBOOK' },
      { title: 'Engineering Drawing', authors: 'Basant Agrawal, C. M. Agrawal', publisher: 'McGraw Hill Education', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Engineering Drawing and Computer Graphics (IIT Kharagpur)',
        url: 'https://nptel.ac.in/courses/112105294',
        description: 'NPTEL 12-week course by Prof. Rajaram Lakkaraju: drawing basics, conic sections, orthographic and sectional views, isometric projections and computer graphics. Refers to N. D. Bhatt.',
      },
    ],
    questionBank: `## CE101 Question bank

### Short answer (2 marks)
1. What is a representative fraction? Give an example of a reducing scale.
2. Differentiate between first-angle and third-angle projection.
3. Define eccentricity and name the conic for e = 1.
4. What is the difference between an isometric view and an isometric projection?
5. What is meant by the true shape of a section?
6. Name the development method used for a cone.

### Long answer (10 marks)
1. Construct a diagonal scale of RF 1:4000 to read up to 1 km and show 547 m on it.
2. Draw an ellipse by the eccentricity method (focus 50 mm from the directrix, e = 2/3) and draw a tangent and normal at any point.
3. A line AB, 80 mm long, is inclined at 30° to HP and 45° to VP; A is 15 mm above HP and 20 mm in front of VP. Draw its projections.
4. A hexagonal pyramid (base side 30 mm, axis 60 mm) rests on a base edge with the axis inclined at 30° to HP. Draw its projections.
5. A cone (base 50 mm, height 60 mm) is cut by a plane inclined at 45° to HP bisecting the axis. Draw the sectional top view and the true shape of the section.
6. Draw the isometric projection of a given machine block from its orthographic views.`,
    assignment: {
      title: 'Assignment 1 — Projections of straight lines',
      moduleNumber: 3,
      maxMarks: 20,
      description:
        'A line AB, 75 mm long, has end A 20 mm above HP and 25 mm in front of VP. The line is inclined at 30° to HP and 45° to VP. Draw its front and top views using first-angle projection, find the apparent angles α and β and the lengths of both views, and locate the horizontal and vertical traces. Explain each construction step.',
      instructions: 'Submit a scanned drawing or a CAD export (PDF) together with a written list of the construction steps.',
      sampleAnswers: [
        "Steps: (1) Draw XY, mark a' 20 mm above and a 25 mm below XY on the same projector. (2) Keep AB parallel to VP at θ = 30° to HP: draw a'b1' = 75 mm at 30°; its top view ab1 is parallel to XY with length 75 cos30 = 64.95 mm. (3) Keep AB parallel to HP at φ = 45° to VP: draw ab2 = 75 mm at 45°; its front view a'b2' is parallel to XY, length 75 cos45 = 53.03 mm. (4) Draw locus lines through b1' (horizontal) and through b2 (horizontal); swing the front view length 53.03 mm from a' to cut the b1' locus at b', and the top view length 64.95 mm from a to cut the b2 locus at b. (5) Apparent angles: sin α = 75 sin30 / 53.03 → α = 45° (front view) and sin β = 75 sin45 / 64.95 → β ≈ 54.7° (top view), both greater than the true angles. (6) Extending the front view to meet XY and projecting down gives HT; extending the top view to XY and projecting up gives VT.",
        'I drew the line at 30 degrees and 45 degrees and got the views. The traces are where the line meets the planes.',
      ],
    },
  },

  // ---------------------------------------------------------------- CE201
  {
    code: 'CE201',
    description:
      'Analysis of determinate and indeterminate structures: determinacy and stability, deflection of beams, energy methods, fixed and continuous beams, slope-deflection and moment distribution methods, influence lines, arches and cables.',
    modules: [
      {
        number: 1,
        title: 'Introduction, Determinacy and Stability',
        hours: 6,
        description: 'Classifying structures and checking whether they can be solved by statics.',
        topics: ['Types of structures and idealisation', 'Supports and connections', 'Static indeterminacy of beams, frames and trusses', 'Kinematic indeterminacy (degrees of freedom)', 'Stability', 'Principle of superposition'],
        notes: `## Structural idealisation
Structures are idealised as beams, trusses, frames, arches and cables, with supports idealised as roller (one reaction), hinge (two) or fixed (three, in 2-D). Loads may be dead, live, wind, seismic or moving.

## Static indeterminacy (Ds)
Ds = number of unknown reactions and internal forces − number of independent equilibrium equations.
- Beams: Ds = r − 3 (r = number of reaction components, 2-D).
- Plane trusses: Ds = m + r − 2j.
- Plane rigid frames: Ds = 3m + r − 3j (or 3 × the number of closed loops − releases, for frames).
Ds = 0 → determinate; Ds > 0 → indeterminate (needs compatibility conditions); Ds < 0 → a mechanism (unstable).

## Kinematic indeterminacy (Dk)
The number of unknown joint displacements (degrees of freedom): Dk = 3j − r for rigid frames (or 2j − r for trusses), reduced if axial deformation is neglected. Force (flexibility) methods solve for redundant forces (Ds unknowns); displacement (stiffness) methods solve for joint displacements (Dk unknowns).

## Stability
A structure is **externally unstable** if its reactions are all parallel or all concurrent, and **internally unstable** if it has too few members or they are arranged as a mechanism. Ds ≥ 0 is necessary but not sufficient for stability.

## Superposition
For linear elastic structures with small deformations, the effects of several loads can be found separately and added — the basis of the force method and of influence lines.`,
      },
      {
        number: 2,
        title: 'Deflection of Beams',
        hours: 9,
        description: 'Slopes and deflections of statically determinate beams.',
        topics: ['Differential equation of the elastic curve', 'Double integration method', "Macaulay's method", 'Moment-area theorems', 'Conjugate beam method', 'Standard deflection results'],
        notes: `## Elastic curve
For small deflections: **EI·d²y/dx² = M(x)**. Integrating once gives the slope (EI·dy/dx), twice the deflection (EI·y); the integration constants come from the boundary conditions (y = 0 at simple supports; y = 0 and dy/dx = 0 at a fixed end).

**Macaulay's method** writes a single moment expression for the whole beam using bracket terms ⟨x − a⟩ that are taken as zero when negative, so only two constants are needed for any number of point loads.

## Moment-area theorems
1. The change in slope between two points A and B equals the area of the M/EI diagram between them.
2. The tangential deviation of B from the tangent at A equals the moment of the M/EI area between A and B taken about B.
Very convenient for cantilevers and symmetric beams (where the tangent at mid-span is horizontal).

## Conjugate beam method
Load an imaginary (conjugate) beam with the M/EI diagram; then the **shear in the conjugate beam = slope** and the **bending moment in the conjugate beam = deflection** of the real beam. Support conversions: fixed end ↔ free end, simple support ↔ simple support, interior hinge ↔ interior support.

## Standard results
| Beam and load | Max slope | Max deflection |
|---|---|---|
| Cantilever, point load W at the free end | WL²/2EI | WL³/3EI |
| Cantilever, UDL w | wL³/6EI | wL⁴/8EI |
| Simply supported, central point load W | WL²/16EI | WL³/48EI |
| Simply supported, UDL w | wL³/24EI | 5wL⁴/384EI |`,
      },
      {
        number: 3,
        title: 'Energy Methods',
        hours: 9,
        description: 'Strain energy principles for deflections of beams, frames and trusses.',
        topics: ['Strain energy in axial, bending and torsion', "Castigliano's first and second theorems", 'Unit load (virtual work) method', 'Deflection of pin-jointed trusses', "Maxwell-Betti reciprocal theorem", 'Analysis of redundant trusses'],
        notes: `## Strain energy
Work done by gradually applied loads is stored as strain energy U:
- Axial: U = P²L/(2AE)
- Bending: U = ∫M² dx/(2EI)
- Torsion: U = ∫T² dx/(2GJ)

## Castigliano's theorems
- **First**: ∂U/∂Δ_i = P_i.
- **Second**: the partial derivative of the strain energy with respect to a load gives the displacement in its direction: **Δ_i = ∂U/∂P_i**. For a beam, Δ = ∫(M/EI)(∂M/∂P) dx. To find the deflection where no load acts, apply a fictitious load Q, differentiate, then set Q = 0.
- For redundant structures, the redundant R satisfies ∂U/∂R = 0 (theorem of least work).

## Unit load method (virtual work)
Apply a unit load at the point, in the direction of the required displacement:
- Beams and frames: **Δ = ∫(M·m/EI) dx**, where M is the moment due to the real loads and m the moment due to the unit load. Use a unit couple for rotations.
- Trusses: **Δ = Σ(P·k·L/(A·E))**, where P is the member force due to the real loads and k the member force due to the unit load. Tabulate P, k, L and A for each member.

## Maxwell-Betti reciprocal theorem
For a linear elastic structure, the deflection at A due to a unit load at B equals the deflection at B due to a unit load at A (δ_AB = δ_BA). Betti's general form: the work done by one load system through the displacements caused by a second system equals the work done by the second through the displacements of the first. It underpins influence lines and symmetric flexibility matrices.`,
      },
      {
        number: 4,
        title: 'Indeterminate Beams and Frames',
        hours: 11,
        description: 'Fixed and continuous beams by classical methods.',
        topics: ['Propped cantilevers', 'Fixed beams and fixed-end moments', "Clapeyron's theorem of three moments", 'Slope-deflection method', 'Moment distribution method (Hardy Cross)', 'Effect of sinking of supports'],
        notes: `## Fixed-end moments (FEM)
For a beam fixed at both ends (clockwise positive at the left end):
- Central point load W: M = ∓WL/8.
- UDL w over the whole span: M = ∓wL²/12.
- Point load W at distances a and b from the ends: M_A = −Wab²/L², M_B = +Wa²b/L².
- Sinking δ of one support: M = −6EIδ/L² at both ends.

## Three-moment theorem (Clapeyron)
For two consecutive spans of a continuous beam with constant EI:
**M_A·L1 + 2M_B(L1 + L2) + M_C·L2 = −6(A1·x̄1/L1 + A2·x̄2/L2)**,
where A·x̄ are the moments of the free bending moment diagrams about the outer supports. For UDLs this becomes −(w1·L1³ + w2·L2³)/4.

## Slope-deflection method
Member end moments are written in terms of the joint rotations θ and the chord rotation ψ = Δ/L:
**M_AB = FEM_AB + (2EI/L)(2θ_A + θ_B − 3ψ)**.
Joint equilibrium (ΣM = 0 at each joint) — plus shear equations for sway frames — gives the unknown rotations.

## Moment distribution (Hardy Cross)
1. Compute the **stiffness** of each member, k = 4EI/L (3EI/L if the far end is hinged).
2. **Distribution factors** at a joint: DF = k / Σk (their sum is 1).
3. Lock all joints and write the fixed-end moments.
4. Release each joint: distribute the unbalanced moment by the DFs; **carry over** half (carry-over factor 0.5) to the far fixed end.
5. Repeat until the balancing moments are negligible, then sum the columns.
Sway frames need an additional sway correction.`,
      },
      {
        number: 5,
        title: 'Influence Lines, Arches and Cables',
        hours: 9,
        description: 'Moving loads and the analysis of arches and cable structures.',
        topics: ['Influence lines for reactions, shear and bending moment', 'Müller-Breslau principle', 'Maximum effects of moving loads', 'Absolute maximum bending moment', 'Three-hinged arches', 'Cables and suspension bridges'],
        notes: `## Influence lines
An **influence line (ILD)** shows how a response (a reaction, shear or moment at a fixed section) varies as a **unit load moves** across the structure. For a simply supported beam of span L and a section C at distance a from A (b = L − a):
- ILD for R_A: a straight line from 1 at A to 0 at B.
- ILD for the shear at C: from 0 at A down to −a/L just left of C, jumping to +b/L just right of C, and back to 0 at B.
- ILD for the moment at C: a triangle with peak **ab/L** at C.

The **Müller-Breslau principle**: the influence line for a response has the shape of the deflected structure when that restraint is removed and a unit displacement is applied in its direction. It gives qualitative ILDs quickly, even for indeterminate structures.

## Moving loads
- A concentrated load → response = load × ordinate.
- A UDL → response = intensity × area of the ILD under it. Maximum moment at C from a UDL shorter than the span occurs when the section divides the load in the same ratio as it divides the span.
- A train of loads: the maximum moment at a section occurs when the average load on the left equals the average load on the right. The **absolute maximum bending moment** occurs under a load when that load and the resultant of all loads are equidistant from mid-span.

## Three-hinged arches
Statically determinate (the crown hinge gives M = 0 there). For a parabolic arch y = 4hx(L − x)/L² under a full UDL, the horizontal thrust H = wL²/(8h) and the bending moment is zero everywhere — pure compression, which is why masonry arches are efficient. The moment at any section = beam moment − H·y.

## Cables
A cable carries only tension. Under a UDL w (per horizontal length) it hangs in a **parabola**: horizontal tension H = wL²/(8d) (d = central dip), maximum tension at the supports T_max = √(H² + (wL/2)²). Used in suspension bridges with stiffening girders.`,
      },
    ],
    textbooks: [
      { title: 'Structural Analysis', authors: 'R. C. Hibbeler', publisher: 'Pearson', kind: 'TEXTBOOK' },
      { title: 'Structural Analysis', authors: 'Devdas Menon', publisher: 'Narosa Publishing House', kind: 'TEXTBOOK' },
      { title: 'Structural Analysis (Vol. I & II)', authors: 'S. S. Bhavikatti', publisher: 'Vikas Publishing House', kind: 'REFERENCE' },
      { title: 'Basic Structural Analysis', authors: 'C. S. Reddy', publisher: 'McGraw Hill Education', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Structural Analysis-I (IIT Kharagpur)',
        url: 'https://onlinecourses.nptel.ac.in/noc26_ce52/preview',
        description: 'NPTEL course by Prof. Amit Shaw: equilibrium and determinacy, determinate and indeterminate structures, deflection methods, influence lines and the direct stiffness method. References Devdas Menon and Hibbeler.',
      },
    ],
    questionBank: `## CE201 Question bank

### Short answer (2 marks)
1. Find the degree of static indeterminacy of a two-span continuous beam fixed at one end.
2. State the moment-area theorems.
3. State Castigliano's second theorem.
4. Write the fixed-end moments for a UDL on a fixed beam.
5. What is a distribution factor?
6. State the Müller-Breslau principle.

### Long answer (10 marks)
1. Find the maximum deflection of a simply supported beam with two point loads using Macaulay's method.
2. Find the vertical deflection of a loaded joint of a truss using the unit load method.
3. Analyse a two-span continuous beam using the three-moment theorem and draw the SFD and BMD.
4. Analyse a portal frame (no sway) by the slope-deflection method.
5. Analyse a three-span continuous beam by moment distribution, including a support settlement.
6. Draw the influence lines for the reactions, shear and moment at a section of a simply supported beam and find their maximum values for a moving UDL shorter than the span.`,
    assignment: {
      title: 'Assignment 1 — Continuous beam by moment distribution',
      moduleNumber: 4,
      maxMarks: 25,
      description:
        'A continuous beam ABC is fixed at A and simply supported at B and C. Span AB = 6 m carries a UDL of 20 kN/m; span BC = 4 m carries a central point load of 40 kN. EI is constant. Analyse the beam by the moment distribution method, then draw the shear force and bending moment diagrams.',
      instructions: 'Tabulate the stiffness, distribution factors, fixed-end moments and each balancing cycle. Check the support moments with the three-moment theorem.',
      sampleAnswers: [
        'Stiffness: k_BA = 4EI/6 = 0.667EI (far end fixed), k_BC = 3EI/4 = 0.75EI (far end C hinged, modified). DF at B: BA = 0.667/1.417 = 0.47, BC = 0.53; DF at A = 0 (fixed). FEMs: M_AB = −20 × 36/12 = −60, M_BA = +60; for BC with C hinged, the modified FEM M_BC = −3WL/16 = −3 × 40 × 4/16 = −30. Unbalanced moment at B = 60 − 30 = +30; distribute −14.1 to BA and −15.9 to BC; carry over −7.05 to A. Final moments: M_AB = −67.05 kN·m, M_BA = +45.9 kN·m, M_BC = −45.9 kN·m, M_C = 0. Reactions: span AB: R_A = 60 + (67.05 − 45.9)/6 = 63.5 kN, R_B,left = 56.5 kN; span BC: R_B,right = 20 + 45.9/4 = 31.5 kN, R_C = 8.5 kN. Maximum sagging moment in AB at x = 63.5/20 = 3.18 m: 63.5 × 3.18 − 10 × 3.18² − 67.05 = 33.8 kN·m. The BMD shows hogging at A and B and sagging in both spans.',
        'Distribution factors are 0.5 each. The moments are balanced and carried over. Final moment at B is about 45 kNm.',
      ],
    },
  },

  // ---------------------------------------------------------------- CE301
  {
    code: 'CE301',
    description:
      'Soil mechanics for civil engineers: soil formation and index properties, classification and compaction, permeability and effective stress, compressibility and consolidation, shear strength, earth pressure and slope stability.',
    modules: [
      {
        number: 1,
        title: 'Soil Formation and Index Properties',
        hours: 8,
        description: 'What soil is made of and the basic relationships between its phases.',
        topics: ['Formation of soils: residual and transported', 'Three-phase diagram', 'Void ratio, porosity, water content, degree of saturation', 'Unit weights and specific gravity', 'Grain size analysis: sieve and hydrometer', 'Consistency: Atterberg limits'],
        notes: `## Soil as a three-phase system
Soil consists of solids, water and air. With V = Vs + Vv (voids) and Vv = Vw + Va:
- **Void ratio** e = Vv/Vs; **porosity** n = Vv/V; n = e/(1 + e).
- **Water content** w = Ww/Ws (by weight of solids).
- **Degree of saturation** S = Vw/Vv (0 for dry soil, 1 for saturated soil).
- **Specific gravity of solids** G (about 2.65–2.70 for most soils).
- **Key relation: S·e = w·G.**
- Bulk unit weight γ = (G + S·e)·γw/(1 + e); dry γd = G·γw/(1 + e) = γ/(1 + w); saturated γsat = (G + e)·γw/(1 + e); submerged γ' = γsat − γw.
- **Density index (relative density)** of sands: I_D = (e_max − e)/(e_max − e_min).

## Grain size
**Sieve analysis** for coarse particles (> 75 µm); **hydrometer analysis** (Stokes' law) for fine particles. From the grading curve: the coefficient of uniformity **Cu = D60/D10** and the coefficient of curvature **Cc = D30²/(D10·D60)**. Well-graded gravel: Cu > 4 and 1 ≤ Cc ≤ 3; well-graded sand: Cu > 6 and 1 ≤ Cc ≤ 3.

## Consistency (fine-grained soils)
**Atterberg limits** mark changes of state with water content: the shrinkage limit (w_s), the **plastic limit** (w_P — the soil crumbles when rolled into 3 mm threads) and the **liquid limit** (w_L — Casagrande cup: the groove closes at 25 blows, or the cone penetrometer).
- **Plasticity index** I_P = w_L − w_P.
- **Liquidity index** I_L = (w − w_P)/I_P.
- **Consistency index** I_C = (w_L − w)/I_P.
- **Activity** A = I_P / (% clay fraction) — high for montmorillonite (expansive soils such as black cotton soil).`,
      },
      {
        number: 2,
        title: 'Soil Classification and Compaction',
        hours: 7,
        description: 'Grouping soils for engineering use and densifying them in the field.',
        topics: ['Indian Standard soil classification (IS 1498)', 'Plasticity chart and the A-line', 'Standard and modified Proctor tests', 'Optimum moisture content and maximum dry density', 'Factors affecting compaction', 'Field compaction and control'],
        notes: `## Soil classification (IS 1498)
- **Coarse-grained** soils (more than 50% retained on the 75 µm sieve): gravels (G) if more than half the coarse fraction is retained on the 4.75 mm sieve, otherwise sands (S). Second letter: W (well graded), P (poorly graded), M (silty fines) or C (clayey fines) — e.g. SW, GP, SM, SC.
- **Fine-grained** soils (more than 50% passing 75 µm): silts (M), clays (C) or organic soils (O), with compressibility L (w_L < 35), I (35–50) or H (w_L > 50) — e.g. CL, CI, CH, ML, MH.
- The **plasticity chart** plots I_P against w_L. Soils above the **A-line** (I_P = 0.73(w_L − 20)) are clays; soils below it are silts or organic soils.
- Highly organic soils (peat) are Pt.

## Compaction
**Compaction** densifies soil by expelling air with mechanical energy — increasing strength and reducing compressibility and permeability. (Consolidation, by contrast, expels water over time under sustained load.)

**Proctor test**: compact soil in a 1000 cm³ mould in layers at several water contents and plot dry density against water content. The peak gives the **maximum dry density (MDD)** and the **optimum moisture content (OMC)**.
- Standard Proctor: 2.6 kg rammer, 310 mm drop, 3 layers × 25 blows.
- Modified Proctor (heavier compactive effort): 4.9 kg rammer, 450 mm drop, 5 layers × 25 blows — a higher MDD at a lower OMC.
- The **zero-air-voids line** γd = G·γw/(1 + w·G) is the theoretical upper limit.

Factors: water content, compactive effort, soil type (well-graded coarse soils reach higher densities), and the method of compaction. Dry of optimum gives a flocculated structure; wet of optimum a dispersed structure.

**Field compaction**: smooth-wheeled, sheepsfoot (clays), pneumatic-tyred and vibratory (sands) rollers. Field density is checked by the **sand replacement** or **core cutter** method; relative compaction = field γd / laboratory MDD (typically ≥ 95%).`,
      },
      {
        number: 3,
        title: 'Permeability, Seepage and Effective Stress',
        hours: 9,
        description: 'Flow of water through soil and the stresses carried by the soil skeleton.',
        topics: ["Darcy's law", 'Constant-head and falling-head tests', 'Factors affecting permeability', 'Permeability of stratified soils', 'Effective stress principle', 'Seepage pressure and quick sand condition', 'Flow nets'],
        notes: `## Permeability
**Darcy's law**: q = k·i·A, where i = h/L is the hydraulic gradient and k the coefficient of permeability (m/s). Typical k: gravel > 10⁻² m/s, sand 10⁻³–10⁻⁵, silt 10⁻⁶–10⁻⁸, clay < 10⁻⁹ m/s.
- **Constant-head test** (coarse soils): k = Q·L/(A·h·t).
- **Falling-head test** (fine soils): k = 2.303·(a·L/(A·t))·log₁₀(h1/h2).
- Field: pumping-out tests.
Factors: grain size (Hazen: k = C·D10² cm/s, with D10 in cm), void ratio, soil structure, degree of saturation and fluid viscosity (temperature).

**Stratified soils**: flow parallel to the layers: k_h = Σ(k_i·H_i)/ΣH_i; flow perpendicular to the layers: k_v = ΣH_i / Σ(H_i/k_i). Always k_h > k_v.

## Effective stress (Terzaghi)
**σ' = σ − u** — the effective stress σ' (carried by the soil skeleton) controls strength and compressibility; the total stress σ is due to the weight of soil and water above; u is the pore water pressure (γw × depth below the water table, for hydrostatic conditions). Raising the water table reduces effective stress; lowering it (pumping) increases σ' and can cause settlement.

## Seepage
Upward seepage reduces effective stress: at depth z, σ' = γ'·z − i·γw·z. When σ' becomes zero the soil loses strength — the **quick sand (boiling) condition** — at the **critical hydraulic gradient i_c = γ'/γw = (G − 1)/(1 + e)** ≈ 1. The factor of safety against piping = i_c / exit gradient.

**Flow nets** (flow lines and equipotential lines intersecting at right angles to form curvilinear squares) solve 2-D seepage (Laplace's equation): **q = k·H·N_f/N_d**, where N_f is the number of flow channels and N_d the number of equipotential drops. They give seepage under dams and sheet piles, uplift pressures and exit gradients.`,
      },
      {
        number: 4,
        title: 'Compressibility and Consolidation',
        hours: 9,
        description: 'How much and how fast saturated clays settle under load.',
        topics: ['Compressibility parameters a_v, m_v, C_c', 'Oedometer test and e–log σ curve', 'Normally consolidated and over-consolidated clays', 'Preconsolidation pressure', "Terzaghi's one-dimensional consolidation theory", 'Coefficient of consolidation and time factor', 'Primary consolidation settlement'],
        notes: `## Compressibility
When a saturated clay is loaded, settlement occurs as water is slowly squeezed out — **consolidation**. Parameters from the **oedometer (consolidation) test**:
- Coefficient of compressibility a_v = −Δe/Δσ'.
- Coefficient of volume compressibility m_v = a_v/(1 + e₀).
- **Compression index C_c** = −Δe/Δlog σ' (the slope of the virgin compression line). Skempton's estimate for remoulded clays: C_c = 0.007(w_L − 10); for undisturbed clays, 0.009(w_L − 10).
- Recompression/swelling index C_r (or C_s) is much smaller (about C_c/5 to C_c/10).

**Normally consolidated (NC)** clay has never carried a greater effective stress than at present; **over-consolidated (OC)** clay has. The **preconsolidation pressure** σ'_c is found from the e–log σ' curve by Casagrande's construction. OCR = σ'_c/σ'₀.

## Settlement
Primary consolidation settlement of an NC clay layer of thickness H:
**S_c = (C_c·H/(1 + e₀))·log₁₀((σ'₀ + Δσ)/σ'₀)**, or S_c = m_v·Δσ·H. For OC clays use C_r up to σ'_c and C_c beyond it.

## Rate of consolidation (Terzaghi's 1-D theory)
Assumptions: a homogeneous, saturated layer; 1-D flow and compression; Darcy's law valid; k and m_v constant. Governing equation: ∂u/∂t = c_v·∂²u/∂z².
- Coefficient of consolidation c_v = k/(m_v·γw), found from test data by the square-root-of-time (Taylor) or log-time (Casagrande) method.
- **Time factor T_v = c_v·t/d²**, where d is the drainage path (H/2 for double drainage, H for single drainage).
- For average degree of consolidation U < 60%: T_v = (π/4)·U²; T_50 = 0.197 and T_90 = 0.848.
Double drainage makes consolidation four times faster than single drainage for the same layer. **Secondary compression** (creep) continues after the excess pore pressure has dissipated.`,
      },
      {
        number: 5,
        title: 'Shear Strength, Earth Pressure and Slope Stability',
        hours: 10,
        description: 'Strength of soils and its use in retaining structures and slopes.',
        topics: ['Mohr-Coulomb failure criterion', 'Direct shear test', 'Triaxial tests: UU, CU, CD', 'Unconfined compression and vane shear tests', 'Earth pressure at rest, active and passive (Rankine)', "Coulomb's wedge theory", 'Stability of infinite and finite slopes'],
        notes: `## Shear strength
**Mohr-Coulomb criterion**: τ_f = c' + σ'·tanφ', where c' is the cohesion and φ' the angle of shearing resistance (effective-stress parameters). The failure plane is inclined at 45° + φ/2 to the major principal plane, and at failure σ1 = σ3·tan²(45° + φ/2) + 2c·tan(45° + φ/2).

Tests:
- **Direct shear** — a predetermined horizontal failure plane; simple; drainage control is poor; mainly for sands.
- **Triaxial** — cylindrical specimens under cell pressure σ3 and deviator stress; pore pressure can be measured. **UU** (unconsolidated undrained — gives c_u, φ_u = 0 for saturated clays; short-term stability), **CU** (consolidated undrained — with pore pressure measurement gives c', φ'), **CD** (consolidated drained — slow; long-term stability).
- **Unconfined compression** (σ3 = 0): c_u = q_u/2 for saturated clays.
- **Vane shear** for soft clays in the field. Sensitivity = undisturbed strength / remoulded strength.

## Lateral earth pressure (Rankine — smooth vertical wall, horizontal backfill)
- At rest: K₀ ≈ 1 − sinφ' (Jaky).
- **Active**: K_a = (1 − sinφ)/(1 + sinφ) = tan²(45° − φ/2); p_a = K_a·γ·z − 2c·√K_a. For a cohesionless backfill, the resultant P_a = ½·K_a·γ·H², acting at H/3 above the base.
- **Passive**: K_p = tan²(45° + φ/2) = 1/K_a.
- Tension cracks in cohesive soils extend to z_c = 2c/(γ·√K_a). A water table adds hydrostatic pressure and uses γ' in the soil term.
**Coulomb's theory** accounts for wall friction and an inclined backfill using a trial failure wedge.

## Slope stability
- **Infinite slope** in a dry cohesionless soil: FoS = tanφ/tanβ; with steady seepage parallel to the slope: FoS = (γ'/γsat)·tanφ/tanβ — about half.
- **Finite slopes**: the Swedish circle (slip circle) method; φ = 0 analysis: FoS = c_u·L_arc·R/(W·x̄); the **method of slices** (Fellenius, Bishop) for c–φ soils; Taylor's stability number S_n = c/(F·γ·H).`,
      },
    ],
    textbooks: [
      { title: 'Soil Mechanics and Foundations', authors: 'B. C. Punmia, Ashok Kumar Jain, Arun Kumar Jain', publisher: 'Laxmi Publications', kind: 'TEXTBOOK' },
      { title: 'Soil Mechanics and Foundation Engineering', authors: 'K. R. Arora', publisher: 'Standard Publishers Distributors', kind: 'TEXTBOOK' },
      { title: 'Principles of Geotechnical Engineering', authors: 'Braja M. Das, Khaled Sobhan', publisher: 'Cengage Learning', kind: 'REFERENCE' },
      { title: 'Basic and Applied Soil Mechanics', authors: 'Gopal Ranjan, A. S. R. Rao', publisher: 'New Age International', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Soil Mechanics/Geotechnical Engineering I (IIT Kharagpur)',
        url: 'https://onlinecourses.nptel.ac.in/noc23_ce84/preview',
        description: 'NPTEL 12-week course by Prof. Dilip Kumar Baidya: origin and classification of soil, effective stress, shear strength, compressibility, consolidation, earth pressure and slope stability.',
      },
    ],
    questionBank: `## CE301 Question bank

### Short answer (2 marks)
1. Prove that S·e = w·G.
2. Define the coefficients of uniformity and curvature.
3. What is the difference between compaction and consolidation?
4. What is the quick sand condition? Write the critical hydraulic gradient.
5. Distinguish between NC and OC clays.
6. Write Rankine's active earth pressure coefficient.

### Long answer (10 marks)
1. A soil sample has γ = 19 kN/m³, w = 15% and G = 2.67. Find e, n, S and γd.
2. Classify a soil from its sieve analysis and Atterberg limits using IS 1498.
3. Draw the total stress, pore pressure and effective stress diagrams for a layered profile with the water table at 2 m depth, and explain the effect of lowering the water table.
4. Compute the consolidation settlement of a 4 m thick NC clay layer and the time for 90% consolidation with double drainage.
5. Explain UU, CU and CD triaxial tests and the field situations each represents.
6. Find the active thrust on a 6 m retaining wall with a cohesionless backfill (φ = 30°, γ = 18 kN/m³) and with the water table at 3 m depth.`,
    assignment: {
      title: 'Assignment 1 — Phase relations and effective stress',
      moduleNumber: 3,
      maxMarks: 20,
      description:
        'A 10 m deep soil deposit has a sand layer (0–4 m, e = 0.6, G = 2.65) above a clay layer (4–10 m, w = 30%, G = 2.70, saturated). The water table is at 2 m depth; the sand above it has S = 40%. Compute the unit weights of each layer and plot the total stress, pore water pressure and effective stress with depth. Then find the change in effective stress at 10 m if the water table drops to 4 m.',
      instructions: 'Take γw = 9.81 kN/m³. Show every phase relation used and tabulate the stresses at 0, 2, 4 and 10 m.',
      sampleAnswers: [
        'Sand above the water table: γ = (G + S·e)γw/(1 + e) = (2.65 + 0.4 × 0.6) × 9.81/1.6 = 17.72 kN/m³. Saturated sand: γsat = (2.65 + 0.6) × 9.81/1.6 = 19.93 kN/m³. Clay: e = wG = 0.3 × 2.70 = 0.81, γsat = (2.70 + 0.81) × 9.81/1.81 = 19.02 kN/m³. Stresses: at 2 m σ = 35.4, u = 0, σ′ = 35.4 kPa; at 4 m σ = 35.4 + 2 × 19.93 = 75.3, u = 19.6, σ′ = 55.7 kPa; at 10 m σ = 75.3 + 6 × 19.02 = 189.4, u = 78.5, σ′ = 110.9 kPa. If the water table drops to 4 m, the sand between 2 and 4 m becomes partially saturated (taking γ = 17.72): σ at 10 m = 4 × 17.72 + 6 × 19.02 = 185.0, u = 6 × 9.81 = 58.9, σ′ = 126.1 kPa — an increase of about 15.2 kPa, which would cause additional consolidation settlement of the clay.',
        'Total stress is γ × depth and effective stress is total minus pore pressure. When the water table drops, effective stress increases.',
      ],
    },
  },
];
