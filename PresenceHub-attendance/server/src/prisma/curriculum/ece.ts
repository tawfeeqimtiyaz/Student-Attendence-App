// ============================================
// Electronics & Communication — EC101, EC201, EC301
// ============================================

import type { CourseCurriculum } from './types.js';

export const ECE: CourseCurriculum[] = [
  // ---------------------------------------------------------------- EC101
  {
    code: 'EC101',
    description:
      'Semiconductor devices and basic circuits: PN junction and Zener diodes, rectifiers and regulators, BJTs and FETs, operational amplifiers, and an introduction to digital and communication electronics.',
    modules: [
      {
        number: 1,
        title: 'Semiconductor Diodes',
        hours: 8,
        description: 'Physics and characteristics of the PN junction and special-purpose diodes.',
        topics: ['Intrinsic and extrinsic semiconductors', 'PN junction formation and depletion region', 'Forward and reverse bias', 'Diode V-I characteristics and equation', 'Diode models', 'Zener diode, LED, photodiode'],
        notes: `## Semiconductors
Silicon and germanium have four valence electrons. An **intrinsic** semiconductor is pure; adding pentavalent impurities (P, As) gives **n-type** material (electrons are majority carriers), trivalent impurities (B, Ga) give **p-type** (holes are majority carriers).

## The PN junction
At the junction, electrons diffuse into the p side and holes into the n side, leaving fixed ions that form the **depletion region** and a **barrier potential** of about 0.7 V for Si and 0.3 V for Ge.
- **Forward bias** (p to +): the barrier reduces and current rises exponentially once the voltage passes the cut-in voltage.
- **Reverse bias**: the depletion region widens; only a tiny reverse saturation current Is flows until **breakdown**.

The **diode equation**: I = Is (e^(V / (η·V_T)) − 1), where V_T = kT/q ≈ 26 mV at room temperature and η is 1 (Ge) to 2 (Si).

Diode models: ideal (short when forward biased, open when reverse biased); constant-voltage drop (0.7 V); piecewise linear (0.7 V plus a series resistance r_f).

## Special diodes
- **Zener diode** — heavily doped; designed to operate in reverse breakdown with a nearly constant voltage V_Z; used as a voltage regulator. Zener breakdown dominates below about 5 V, avalanche breakdown above.
- **LED** — emits light when forward biased (recombination energy released as photons).
- **Photodiode** — operated in reverse bias; reverse current increases with light intensity.`,
      },
      {
        number: 2,
        title: 'Diode Circuits and Power Supplies',
        hours: 8,
        description: 'Rectification, filtering, regulation and wave-shaping with diodes.',
        topics: ['Half-wave rectifier', 'Centre-tapped and bridge full-wave rectifiers', 'Ripple factor, efficiency, PIV', 'Capacitor filter', 'Zener voltage regulator', 'Clippers and clampers'],
        notes: `## Rectifiers
A rectifier converts AC to pulsating DC.

| Parameter | Half-wave | Full-wave (centre tap) | Bridge |
|---|---|---|---|
| V_dc | Vm/π | 2Vm/π | 2Vm/π |
| V_rms | Vm/2 | Vm/√2 | Vm/√2 |
| Ripple factor | 1.21 | 0.482 | 0.482 |
| Max efficiency | 40.6% | 81.2% | 81.2% |
| PIV per diode | Vm | 2Vm | Vm |
| Ripple frequency | f | 2f | 2f |

**Ripple factor** γ = V_ac(rms) / V_dc. The bridge rectifier needs four diodes but no centre-tapped transformer and has a lower PIV, so it is the most common.

## Filters
A **capacitor filter** across the load charges to the peak and discharges slowly through the load between peaks. For a full-wave rectifier, ripple ≈ 1 / (4√3 · f · C · R_L); a larger C or R_L means less ripple.

## Zener regulator
A series resistor R_s feeds a Zener diode in parallel with the load. The Zener keeps V_out ≈ V_Z while the input or load varies, as long as the Zener current stays between I_Z(min) and I_Z(max). R_s = (V_in − V_Z) / (I_Z + I_L).

## Wave shaping
- **Clippers** remove part of a waveform above or below a reference level (series or shunt diodes, with bias batteries).
- **Clampers** (a capacitor plus a diode) shift the whole waveform up or down without changing its shape — used to restore a DC level.`,
      },
      {
        number: 3,
        title: 'Bipolar Junction Transistors',
        hours: 10,
        description: 'BJT operation, configurations, biasing and use as an amplifier and switch.',
        topics: ['NPN and PNP construction', 'Current relations: α and β', 'CB, CE and CC configurations', 'Input and output characteristics', 'Operating regions', 'DC load line and Q-point', 'Fixed bias and voltage-divider bias'],
        notes: `## BJT basics
A BJT has an emitter (heavily doped), a base (thin, lightly doped) and a collector (large). In an NPN transistor, with the base-emitter junction forward biased and the collector-base junction reverse biased (the **active region**), electrons injected by the emitter cross the thin base into the collector.

Current relations: I_E = I_B + I_C; α = I_C / I_E (≈ 0.95–0.99); β = I_C / I_B (typically 50–300); β = α / (1 − α).

## Configurations
- **Common base** — low input impedance, high output impedance, current gain α < 1; used at high frequencies.
- **Common emitter** — medium impedances, high voltage and current gain, 180° phase shift; the most widely used amplifier.
- **Common collector (emitter follower)** — high input, low output impedance, voltage gain ≈ 1; used as a buffer.

Regions: **cut-off** (both junctions reverse biased — switch OFF), **active** (amplifier), **saturation** (both forward biased — switch ON, V_CE(sat) ≈ 0.2 V).

## Biasing
Biasing sets a stable **Q-point** (I_CQ, V_CEQ) on the **DC load line** V_CE = V_CC − I_C·R_C, ideally near the middle for maximum undistorted swing.
- **Fixed bias**: I_B = (V_CC − V_BE) / R_B — simple, but the Q-point shifts with β and temperature.
- **Voltage-divider bias**: R1 and R2 fix the base voltage V_B = V_CC·R2 / (R1 + R2) and an emitter resistor R_E provides negative feedback, so I_C ≈ (V_B − V_BE) / R_E is almost independent of β. This is the most stable and most common bias circuit.`,
      },
      {
        number: 4,
        title: 'Field-Effect Transistors and Operational Amplifiers',
        hours: 9,
        description: 'Voltage-controlled devices and the op-amp as a building block.',
        topics: ['JFET construction and characteristics', 'MOSFET: enhancement and depletion types', 'Ideal op-amp characteristics', 'Inverting and non-inverting amplifiers', 'Voltage follower and summing amplifier', 'Integrator, differentiator and comparator'],
        notes: `## Field-effect transistors
FETs are **voltage-controlled** and unipolar (one carrier type), with very high input impedance.
- **JFET**: the gate-source reverse bias controls the channel width. Shockley's equation: I_D = I_DSS (1 − V_GS / V_P)², where V_P is the pinch-off voltage.
- **MOSFET**: an insulated (oxide) gate. A **depletion** MOSFET conducts at V_GS = 0; an **enhancement** MOSFET needs V_GS > V_T to form a channel: I_D = k (V_GS − V_T)². MOSFETs are the building blocks of CMOS digital ICs.

## The ideal op-amp
Infinite open-loop gain, infinite input impedance, zero output impedance, infinite bandwidth and zero offset. With negative feedback this gives two rules: (1) no current flows into the inputs; (2) the **virtual short** — V+ = V−.

## Standard circuits
- **Inverting amplifier**: gain = −R_f / R_in.
- **Non-inverting amplifier**: gain = 1 + R_f / R_1.
- **Voltage follower**: gain = 1; used as a buffer.
- **Summing amplifier**: V_out = −R_f (V1/R1 + V2/R2 + …).
- **Integrator** (capacitor in feedback): V_out = −(1/RC) ∫ V_in dt — a square wave input gives a triangular output.
- **Differentiator** (capacitor at the input): V_out = −RC · dV_in/dt.
- **Comparator** (open loop): the output saturates high or low depending on which input is larger — used in ADCs and zero-crossing detectors.

Real op-amp parameters: CMRR, slew rate (e.g. 0.5 V/µs for the 741), input offset voltage and gain-bandwidth product.`,
      },
      {
        number: 5,
        title: 'Digital Electronics and Communication Fundamentals',
        hours: 7,
        description: 'Number systems, logic gates and the basic communication system.',
        topics: ['Binary, octal and hexadecimal', 'Logic gates and truth tables', 'Universal gates', 'Boolean algebra basics', 'Elements of a communication system', 'Need for modulation: AM and FM'],
        notes: `## Digital basics
Digital circuits use two levels: 0 and 1. Conversions: binary 1011 = 8 + 2 + 1 = 11 decimal; group binary digits in 3s for octal and 4s for hexadecimal (1011 0110 = B6 in hex).

**Logic gates**: AND (output 1 only if all inputs are 1), OR (1 if any input is 1), NOT (inverts), NAND, NOR, XOR (1 if the inputs differ) and XNOR. **NAND and NOR are universal gates** — any Boolean function can be built from either one alone.

Boolean laws: A + 0 = A, A·1 = A, A + A' = 1, A·A' = 0, A + AB = A (absorption). **De Morgan's theorems**: (A + B)' = A'·B' and (A·B)' = A' + B'.

## Communication systems
A communication system has a **transmitter** (source, encoder, modulator), a **channel** (wire, optical fibre or free space, which adds noise and attenuation) and a **receiver** (demodulator, decoder, destination).

**Why modulate?** To allow practical antenna sizes (an antenna is about λ/4, which is enormous at audio frequencies), to multiplex many signals with different carriers, and to reduce noise and interference.
- **Amplitude modulation (AM)**: the carrier amplitude varies with the message. Modulation index m = Am / Ac; total power P_t = P_c (1 + m²/2); bandwidth = 2·f_m.
- **Frequency modulation (FM)**: the carrier frequency varies with the message. Better noise immunity, needs more bandwidth — Carson's rule: B ≈ 2(Δf + f_m).`,
      },
    ],
    textbooks: [
      { title: 'Electronic Devices and Circuit Theory', authors: 'Robert L. Boylestad, Louis Nashelsky', publisher: 'Pearson', edition: '11th', year: 2013, kind: 'TEXTBOOK' },
      { title: 'Electronic Devices and Circuits', authors: 'Jacob Millman, Christos C. Halkias, Satyabrata Jit', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: 'Electronic Devices', authors: 'Thomas L. Floyd', publisher: 'Pearson', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Basic Electronics (IIT Bombay)',
        url: 'https://onlinecourses.nptel.ac.in/noc21_ee55/preview',
        description: 'NPTEL course by Prof. M. B. Patil on analog (diode circuits, BJT amplifiers, op-amp circuits) and digital (combinational and sequential) electronics.',
      },
    ],
    questionBank: `## EC101 Question bank

### Short answer (2 marks)
1. Why is the base of a BJT made thin and lightly doped?
2. Define ripple factor and give its value for a half-wave rectifier.
3. What is the PIV of a diode in a bridge rectifier?
4. State the two golden rules of an ideal op-amp with negative feedback.
5. Why are NAND and NOR called universal gates?
6. Why is modulation necessary?

### Long answer (10 marks)
1. Explain the V-I characteristics of a PN junction diode and the diode equation.
2. Derive the DC output voltage, ripple factor and efficiency of a full-wave bridge rectifier.
3. Design a Zener regulator for V_in = 12 V, V_Z = 5.1 V, I_L = 20 mA, I_Z(min) = 5 mA.
4. Explain voltage-divider bias and why it gives a stable Q-point.
5. Derive the output of inverting, non-inverting and summing amplifiers.
6. Compare AM and FM.`,
    assignment: {
      title: 'Assignment 1 — Rectifier and filter design',
      moduleNumber: 2,
      maxMarks: 20,
      description:
        'A 230 V / 50 Hz supply feeds a step-down transformer with a 12 V (rms) secondary and a bridge rectifier driving a 1 kΩ load. Calculate the peak load voltage, V_dc, I_dc, the PIV rating of each diode and the ripple frequency. Then choose a filter capacitor that keeps the ripple factor below 5% and explain your choice.',
      instructions: 'Ignore transformer losses; take a 0.7 V drop per conducting diode and show every formula used.',
      sampleAnswers: [
        'Secondary peak Vm = 12 × √2 = 16.97 V. In a bridge two diodes conduct, so the load peak is 16.97 − 1.4 = 15.57 V. V_dc = 2Vm/π = 2 × 15.57 / π = 9.91 V; I_dc = 9.91 / 1000 = 9.91 mA. PIV per diode ≈ Vm = 16.97 V (minus one diode drop, about 16.3 V), so choose 1N4007-class diodes with a 50 V rating for margin. Ripple frequency = 2 × 50 = 100 Hz. With a capacitor filter, ripple factor ≈ 1 / (4√3 f C R) = 0.05 gives C = 1 / (4√3 × 50 × 1000 × 0.05) ≈ 57.7 µF, so a standard 100 µF / 25 V electrolytic capacitor keeps ripple well below 5%.',
        'Vm is 12 V. Vdc = 0.636 × 12 = 7.6 V. Use a big capacitor like 1000 uF.',
      ],
    },
  },

  // ---------------------------------------------------------------- EC201
  {
    code: 'EC201',
    description:
      'Design of combinational and sequential digital circuits: number systems and codes, Boolean minimization, adders, multiplexers and decoders, flip-flops, counters, finite state machines and programmable logic.',
    modules: [
      {
        number: 1,
        title: 'Number Systems, Codes and Boolean Algebra',
        hours: 7,
        description: 'Representing numbers in digital systems and the algebra of logic.',
        topics: ['Positional number systems and conversions', "1's and 2's complement arithmetic", 'BCD, Gray, Excess-3 and ASCII codes', 'Error-detecting codes: parity', 'Boolean postulates and theorems', 'De Morgan and duality'],
        notes: `## Number systems
Binary (base 2), octal (8), decimal (10) and hexadecimal (16) are positional systems. Decimal → binary: repeatedly divide by 2 and read the remainders bottom-up; for fractions, repeatedly multiply by 2.

**Signed numbers**: sign-magnitude, 1's complement (invert all bits) and **2's complement** (invert and add 1). In n-bit 2's complement the range is −2^(n−1) to 2^(n−1) − 1, there is a single zero, and subtraction becomes addition: A − B = A + (2's complement of B), discarding the end carry. **Overflow** happens when two numbers of the same sign give a result of the opposite sign.

## Codes
- **BCD (8421)** encodes each decimal digit in 4 bits; 0110 is added when a BCD sum exceeds 9.
- **Excess-3** = BCD + 3; it is self-complementing.
- **Gray code** — successive values differ in one bit (used in shaft encoders and K-maps). Binary → Gray: g_i = b_(i+1) XOR b_i.
- **Parity** bits detect single-bit errors; the Hamming code corrects them.

## Boolean algebra
Postulates: identity (A + 0 = A, A·1 = A), complement (A + A' = 1, A·A' = 0), commutative, associative and distributive laws. Theorems: idempotence (A + A = A), absorption (A + AB = A), consensus (AB + A'C + BC = AB + A'C) and **De Morgan**: (A + B)' = A'B', (AB)' = A' + B'. The **duality principle** swaps + with · and 0 with 1.`,
      },
      {
        number: 2,
        title: 'Gate-Level Minimization',
        hours: 8,
        description: 'Simplifying Boolean functions into minimal gate implementations.',
        topics: ['Minterms, maxterms, SOP and POS', 'Karnaugh maps (2 to 5 variables)', "Don't-care conditions", 'Prime and essential prime implicants', 'Quine-McCluskey tabular method', 'NAND-only and NOR-only implementation'],
        notes: `## Canonical forms
A **minterm** is an AND term containing every variable (true or complemented) — it is 1 for exactly one input combination. A function in **sum of products** form is F = Σm(…). A **maxterm** is an OR term that is 0 for exactly one combination; **product of sums** form F = ΠM(…) lists the zeros.

## Karnaugh maps
A K-map arranges minterms in Gray-code order so that adjacent cells differ in one variable. Group adjacent 1s in rectangles of 1, 2, 4, 8 … cells (groups may wrap around the edges). Each larger group eliminates one more variable. Rules: make groups as large as possible, use as few groups as possible, and cover every 1. Grouping 0s gives the POS form.

**Don't-care conditions (X)** — input combinations that never occur (e.g. BCD 1010–1111) — may be treated as 1 or 0, whichever gives bigger groups.

A **prime implicant** is a group that cannot be enlarged; an **essential prime implicant** covers a 1 that no other prime implicant covers and must appear in the minimal expression.

Example: F(A, B, C, D) = Σm(0, 2, 5, 7, 8, 10, 13, 15) = B'D' + BD.

## Quine-McCluskey
A tabular method for many variables: group minterms by the number of 1s, combine terms that differ in one bit, repeat to find all prime implicants, then select a minimal cover with a prime implicant chart. It is systematic and easy to program.

## Two-level implementation
SOP maps naturally to **NAND-NAND** logic and POS to **NOR-NOR** logic.`,
      },
      {
        number: 3,
        title: 'Combinational Logic Design',
        hours: 9,
        description: 'Standard combinational building blocks and their design.',
        topics: ['Half and full adders and subtractors', 'Ripple-carry and carry look-ahead adders', 'Magnitude comparator', 'Multiplexers and demultiplexers', 'Decoders and encoders, priority encoder', 'Code converters and BCD adder'],
        notes: `## Adders
- **Half adder**: S = A ⊕ B, C = AB.
- **Full adder**: S = A ⊕ B ⊕ Cin, Cout = AB + Cin(A ⊕ B). Two half adders plus an OR gate make a full adder.
- A **ripple-carry adder** chains n full adders; the carry must ripple through every stage, so the delay grows linearly with n.
- A **carry look-ahead adder** computes the generate (G_i = A_i·B_i) and propagate (P_i = A_i ⊕ B_i) signals; C_(i+1) = G_i + P_i·C_i is expanded so that all carries are produced in parallel — faster, at the cost of more gates.
- A subtractor is an adder fed with the 2's complement of B (XOR gates on B with Cin = 1).

## Data routing
- A **multiplexer (MUX)** selects one of 2ⁿ inputs using n select lines. A 4:1 MUX: Y = S1'S0'I0 + S1'S0 I1 + S1 S0' I2 + S1 S0 I3. Any n-variable function can be built from a 2ⁿ:1 MUX (or a 2^(n−1):1 MUX with one variable on the data inputs).
- A **demultiplexer** routes one input to one of 2ⁿ outputs.
- An **n-to-2ⁿ decoder** activates exactly one output per input code — each output is a minterm, so a decoder plus OR gates implements any function.
- An **encoder** does the reverse; a **priority encoder** outputs the code of the highest-priority active input and flags when no input is active.

## Others
A **magnitude comparator** outputs A > B, A = B and A < B. **Code converters** (BCD to Excess-3, binary to Gray, BCD to 7-segment) are designed with truth tables and K-maps.`,
      },
      {
        number: 4,
        title: 'Sequential Logic: Flip-Flops, Registers and Counters',
        hours: 10,
        description: 'Circuits with memory and their timing.',
        topics: ['SR latch and gated latches', 'SR, JK, D and T flip-flops', 'Characteristic and excitation tables', 'Race-around condition and master-slave JK', 'Shift registers (SISO, SIPO, PISO, PIPO)', 'Asynchronous and synchronous counters', 'Ring and Johnson counters'],
        notes: `## Latches and flip-flops
Sequential circuits have outputs that depend on present inputs **and** the stored state. A **latch** is level-sensitive; a **flip-flop** is edge-triggered (changes only on a clock edge).

| Flip-flop | Characteristic equation | Behaviour |
|---|---|---|
| SR | Q+ = S + R'Q (SR = 0) | S = R = 1 is invalid |
| JK | Q+ = JQ' + K'Q | J = K = 1 toggles |
| D | Q+ = D | Stores D; used in registers |
| T | Q+ = T ⊕ Q | T = 1 toggles; used in counters |

**Excitation tables** give the inputs needed for each transition (Q → Q+); they are used when designing counters. In a level-triggered JK latch with J = K = 1, the output toggles repeatedly while the clock is high — the **race-around condition** — which is avoided by master-slave or edge-triggered designs.

Timing parameters: setup time, hold time and propagation delay.

## Registers
A **shift register** moves data one bit per clock: SISO, SIPO (serial to parallel conversion), PISO and PIPO. A universal shift register can shift left or right and load in parallel.

## Counters
- **Asynchronous (ripple) counter**: each flip-flop is clocked by the previous flip-flop's output. Simple, but delays accumulate and decoding glitches occur. A mod-N counter resets when the count reaches N.
- **Synchronous counter**: all flip-flops share the clock; the inputs are derived from excitation tables and K-maps. Faster and glitch-free.
- A **ring counter** (n flip-flops) has n states; a **Johnson (twisted ring) counter** has 2n states.`,
      },
      {
        number: 5,
        title: 'Finite State Machines, Memories and Programmable Logic',
        hours: 8,
        description: 'Designing synchronous state machines and implementing logic in programmable devices.',
        topics: ['Moore and Mealy machines', 'State diagrams and state tables', 'State reduction and assignment', 'Sequence detector design', 'ROM, PROM, PLA and PAL', 'Introduction to Verilog HDL'],
        notes: `## Finite state machines
- In a **Moore machine** the outputs depend only on the present state (outputs are written inside the state circles).
- In a **Mealy machine** the outputs depend on the present state and the inputs (outputs are written on the transitions). Mealy machines usually need fewer states and respond one clock earlier.

Design steps: (1) draw the state diagram from the specification; (2) build the state table; (3) **reduce states** — merge equivalent states that produce the same outputs and go to equivalent next states; (4) **assign binary codes** to the states; (5) use flip-flop excitation tables to derive the next-state input equations; (6) minimise with K-maps and draw the circuit.

Example — a sequence detector for 101 (overlapping, Mealy): states S0 (nothing seen), S1 (seen 1), S2 (seen 10). From S2 with input 1, output 1 and go to S1 (because the last 1 can start a new sequence).

## Memories and programmable logic
- **ROM** — a decoder plus a programmable OR array; a 2ⁿ × m ROM implements any m functions of n variables. Variants: PROM (one-time programmable), EPROM (UV erasable), EEPROM/Flash (electrically erasable). RAM is read/write: SRAM (flip-flop cells, fast) and DRAM (capacitor cells, needs refresh, dense).
- **PLA** — programmable AND and OR arrays; shares product terms between outputs.
- **PAL** — programmable AND array, fixed OR array; cheaper and faster.
- **CPLDs and FPGAs** implement large designs; FPGAs use look-up tables and configurable interconnect.

## HDL
Verilog describes hardware: \`module and_gate(input a, b, output y); assign y = a & b; endmodule\`. Sequential logic uses \`always @(posedge clk)\` blocks with non-blocking assignments (<=).`,
      },
    ],
    textbooks: [
      { title: 'Digital Design', authors: 'M. Morris Mano, Michael D. Ciletti', publisher: 'Pearson', edition: '6th', year: 2018, kind: 'TEXTBOOK' },
      { title: 'Modern Digital Electronics', authors: 'R. P. Jain', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: 'Fundamentals of Logic Design', authors: 'Charles H. Roth Jr., Larry L. Kinney', publisher: 'Cengage Learning', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Digital Electronic Circuits (IIT Kharagpur)',
        url: 'https://nptel.ac.in/courses/108105132',
        description: 'NPTEL course by Prof. Goutam Saha: logic families, Boolean algebra, combinational design, flip-flops, counters, state machines, ADC/DAC and memory.',
      },
    ],
    questionBank: `## EC201 Question bank

### Short answer (2 marks)
1. Find the 2's complement of 0101 1000.
2. Convert binary 1011 to Gray code.
3. What is an essential prime implicant?
4. Write the characteristic equation of a JK flip-flop.
5. How many states does a 4-bit Johnson counter have?
6. Differentiate between Moore and Mealy machines.

### Long answer (10 marks)
1. Minimise F(A, B, C, D) = Σm(1, 3, 7, 11, 15) + d(0, 2, 5) using a K-map and implement it with NAND gates only.
2. Design a 4-bit carry look-ahead adder and compare its delay with a ripple-carry adder.
3. Implement F(A, B, C) = Σm(1, 2, 6, 7) using an 8:1 MUX and using a 4:1 MUX.
4. Design a synchronous mod-6 counter using JK flip-flops.
5. Design a Mealy sequence detector for 1011 (overlapping).
6. Compare PROM, PLA and PAL with block diagrams.`,
    assignment: {
      title: 'Assignment 1 — K-map minimization and MUX implementation',
      moduleNumber: 2,
      maxMarks: 20,
      description:
        "Minimise F(A, B, C, D) = Σm(0, 2, 5, 7, 8, 10, 13, 15) using a Karnaugh map, list all prime implicants and essential prime implicants, and implement the minimal function (a) with NAND gates only and (b) with a single 8:1 multiplexer.",
      instructions: 'Draw the K-map with your groupings clearly marked. For the MUX, state which variables go to the select lines.',
      sampleAnswers: [
        "K-map: the four corners (0, 2, 8, 10) form one group of 4 giving B'D', and cells 5, 7, 13, 15 form a group of 4 in the middle giving BD. Both are prime implicants and both are essential (minterm 0 is only covered by B'D', minterm 5 only by BD). Minimal F = B'D' + BD, which is B XNOR D. NAND-only: F = ((B'D')' · (BD)')' — two NAND gates for the products (with B' and D' made from NAND inverters) and one output NAND. 8:1 MUX: use A, B, C on the select lines and D on the data inputs: for B = 0 the output is D', for B = 1 it is D, so I0 = I1 = I4 = I5 = D' and I2 = I3 = I6 = I7 = D.",
        "F = B'D' + BD. Use NAND gates.",
      ],
    },
  },

  // ---------------------------------------------------------------- EC301
  {
    code: 'EC301',
    description:
      'Discrete-time signal processing: signals and LTI systems, the Z-transform, DTFT and DFT, fast Fourier transform algorithms, and FIR/IIR digital filter design.',
    modules: [
      {
        number: 1,
        title: 'Discrete-Time Signals and Systems',
        hours: 8,
        description: 'Describing sequences and linear time-invariant systems.',
        topics: ['Elementary sequences', 'Classification of signals: energy, power, periodic', 'System properties: linearity, time invariance, causality, stability', 'Impulse response and convolution sum', 'Linear constant-coefficient difference equations'],
        notes: `## Signals
A discrete-time signal x[n] is defined for integer n. Elementary sequences: the unit impulse δ[n] (1 at n = 0), the unit step u[n], the ramp, the exponential aⁿu[n] and the sinusoid cos(ω₀n). A sequence is periodic with period N if x[n + N] = x[n]; cos(ω₀n) is periodic only when ω₀/2π is rational.

Energy E = Σ|x[n]|²; power P = lim (1/(2N+1)) Σ|x[n]|². **Energy signals** have finite E (and zero power); **power signals** have finite non-zero P.

## System properties
- **Linear** — superposition holds: T{a·x1 + b·x2} = a·T{x1} + b·T{x2}.
- **Time-invariant** — a delayed input gives an equally delayed output.
- **Causal** — the output depends only on present and past inputs; for LTI systems, h[n] = 0 for n < 0.
- **BIBO stable** — every bounded input gives a bounded output; for LTI systems, Σ|h[n]| < ∞.

## LTI systems and convolution
An LTI system is fully described by its **impulse response** h[n]. The output is the **convolution sum** y[n] = Σ x[k]·h[n − k] — flip h, shift it by n, multiply and add. If x has length L and h has length M, y has length L + M − 1. Convolution is commutative, associative and distributive.

## Difference equations
y[n] = −Σ a_k·y[n − k] + Σ b_k·x[n − k]. If only x terms appear, the system is FIR (finite impulse response, non-recursive); if past outputs feed back, it is IIR (recursive).`,
      },
      {
        number: 2,
        title: 'The Z-Transform',
        hours: 8,
        description: 'Analysing discrete-time systems in the z-domain.',
        topics: ['Definition and region of convergence', 'Z-transform pairs and properties', 'Inverse Z-transform: partial fractions, power series', 'System function H(z), poles and zeros', 'Causality and stability from the ROC'],
        notes: `## Definition
X(z) = Σ x[n]·z^(−n). The **region of convergence (ROC)** is the set of z for which the sum converges; it is a ring in the z-plane and never contains poles.
- Right-sided sequences → ROC outside the outermost pole (|z| > r).
- Left-sided sequences → ROC inside the innermost pole.
- Finite-length sequences → the entire z-plane, except possibly 0 or ∞.

Key pairs: δ[n] ↔ 1; u[n] ↔ 1/(1 − z⁻¹), |z| > 1; aⁿu[n] ↔ 1/(1 − a·z⁻¹), |z| > |a|; −aⁿu[−n − 1] ↔ 1/(1 − a·z⁻¹), |z| < |a|. The same X(z) with different ROCs gives different sequences.

## Properties
Linearity; time shift x[n − k] ↔ z^(−k)·X(z); scaling aⁿx[n] ↔ X(z/a); **convolution** x*h ↔ X(z)·H(z); differentiation n·x[n] ↔ −z·dX/dz; initial value theorem x[0] = lim (z→∞) X(z).

## Inverse Z-transform
Use **partial fractions** in z⁻¹ together with known pairs and the ROC, power-series (long) division, or the residue method.

## System function
H(z) = Y(z)/X(z) = (Σ b_k z^(−k)) / (1 + Σ a_k z^(−k)). The roots of the numerator are **zeros** and the roots of the denominator are **poles**. A causal LTI system is **stable if and only if all poles lie inside the unit circle** (the ROC |z| > r includes |z| = 1). The frequency response is H(z) evaluated on the unit circle, z = e^(jω).`,
      },
      {
        number: 3,
        title: 'Frequency Analysis: DTFT, Sampling and DFT',
        hours: 9,
        description: 'Representing sequences in frequency and computing spectra.',
        topics: ['Discrete-time Fourier transform (DTFT)', 'Frequency response of LTI systems', 'Sampling theorem and aliasing', 'Discrete Fourier transform (DFT)', 'DFT properties and circular convolution', 'Linear convolution using the DFT'],
        notes: `## DTFT
X(e^(jω)) = Σ x[n]·e^(−jωn) is continuous in ω and periodic with period 2π. It exists for absolutely summable sequences. For an LTI system, Y(e^(jω)) = H(e^(jω))·X(e^(jω)); |H| is the magnitude response and ∠H the phase response. A linear-phase filter delays all frequencies equally.

## Sampling
Sampling x(t) at rate Fs = 1/T gives x[n] = x(nT); the spectrum repeats every Fs. **Nyquist–Shannon theorem**: a signal band-limited to Fmax can be recovered exactly if **Fs ≥ 2·Fmax** (the Nyquist rate). Sampling slower causes **aliasing** — high frequencies fold onto lower ones. An anti-aliasing low-pass filter is placed before the ADC. Digital frequency ω = 2π·F/Fs.

## DFT
The N-point DFT samples the DTFT at N equally spaced frequencies:
X[k] = Σ (n = 0 to N−1) x[n]·W_N^(kn), with W_N = e^(−j2π/N), for k = 0 … N − 1.
Inverse: x[n] = (1/N)·Σ X[k]·W_N^(−kn). Frequency resolution = Fs/N.

Properties: periodicity, linearity, circular time shift, symmetry for real signals (X[N − k] = X*[k]) and Parseval's theorem. Multiplying DFTs corresponds to **circular convolution**, not linear convolution.

To compute a linear convolution with the DFT, zero-pad both sequences to N ≥ L + M − 1 so the circular wrap-around does not overlap. For long signals, the **overlap-add** and **overlap-save** methods filter block by block.`,
      },
      {
        number: 4,
        title: 'Fast Fourier Transform',
        hours: 7,
        description: 'Efficient algorithms for computing the DFT.',
        topics: ['Computational cost of the direct DFT', 'Radix-2 decimation-in-time FFT', 'Radix-2 decimation-in-frequency FFT', 'Butterfly diagram and twiddle factors', 'Bit-reversed ordering', 'In-place computation'],
        notes: `## Why the FFT?
A direct N-point DFT needs N² complex multiplications and N(N − 1) complex additions. The **FFT** exploits the symmetry (W_N^(k + N/2) = −W_N^k) and periodicity of the twiddle factors to reduce this to (N/2)·log₂N multiplications and N·log₂N additions. For N = 1024: about 1,048,576 versus 5,120 multiplications — roughly 200 times faster.

## Radix-2 decimation in time (DIT)
Split x[n] into even- and odd-indexed samples:
X[k] = G[k] + W_N^k·H[k] and X[k + N/2] = G[k] − W_N^k·H[k],
where G and H are N/2-point DFTs of the even and odd samples. Repeat until 2-point DFTs remain, giving log₂N stages of N/2 **butterflies**. Each butterfly takes inputs (a, b) and outputs a + W·b and a − W·b — one complex multiplication. In DIT the **input is in bit-reversed order** (for N = 8: 0, 4, 2, 6, 1, 5, 3, 7) and the output is in natural order.

## Radix-2 decimation in frequency (DIF)
Split the output into even and odd frequency indices instead; the butterfly multiplies after the subtraction: outputs (a + b) and (a − b)·W. In DIF the input is in natural order and the output is bit-reversed.

Both algorithms compute **in place** — butterfly outputs overwrite their inputs — so only N memory locations are needed. The same algorithm computes the inverse DFT by using conjugate twiddle factors and dividing by N.`,
      },
      {
        number: 5,
        title: 'Digital Filter Design',
        hours: 10,
        description: 'Designing and realising FIR and IIR filters.',
        topics: ['FIR vs IIR filters', 'Linear phase FIR filters', 'FIR design by windowing', 'IIR design from analog prototypes (Butterworth, Chebyshev)', 'Impulse invariance and bilinear transformation', 'Filter structures: direct form, cascade, parallel'],
        notes: `## FIR vs IIR
| | FIR | IIR |
|---|---|---|
| Impulse response | Finite | Infinite |
| Stability | Always stable | Poles must lie inside the unit circle |
| Phase | Exactly linear (symmetric h[n]) | Generally non-linear |
| Order for a given spec | Higher | Lower (cheaper) |
| Design | Window, frequency sampling | From analog prototypes |

An FIR filter has **linear phase** when h[n] = ±h[N − 1 − n] (symmetric or antisymmetric), so all frequencies are delayed by (N − 1)/2 samples — important for audio and data signals.

## FIR design by windowing
Take the ideal impulse response (for a low-pass filter, h_d[n] = sin(ω_c(n − α)) / (π(n − α))), which is infinite, and multiply it by a window w[n] of length N. Abrupt truncation (the **rectangular window**) causes the **Gibbs phenomenon** — ripples near the band edge with a ~21 dB stop-band attenuation. Tapered windows trade a wider transition band for better attenuation: **Hanning** (~44 dB), **Hamming** (~53 dB), **Blackman** (~74 dB). The **Kaiser** window has an adjustable β.

## IIR design
Design an analog prototype — **Butterworth** (maximally flat pass-band; |H|² = 1/(1 + (Ω/Ω_c)^(2N))) or **Chebyshev** (equiripple pass-band, sharper roll-off) — then map it to the z-domain:
- **Impulse invariance**: h[n] = T·h_a(nT); maps s-plane poles p to z = e^(pT). Aliasing occurs, so it is suitable only for low-pass and band-pass filters.
- **Bilinear transformation**: s = (2/T)·(1 − z⁻¹)/(1 + z⁻¹). No aliasing; the whole jΩ axis maps onto the unit circle, but frequencies are warped, so specifications are **pre-warped** with Ω = (2/T)·tan(ω/2).

## Realisation structures
Direct form I and II (direct form II uses the minimum number of delays), cascade (second-order sections — less sensitive to coefficient quantisation), parallel, and lattice structures.`,
      },
    ],
    textbooks: [
      { title: 'Digital Signal Processing: Principles, Algorithms and Applications', authors: 'John G. Proakis, Dimitris G. Manolakis', publisher: 'Pearson', edition: '4th', year: 2007, kind: 'TEXTBOOK' },
      { title: 'Discrete-Time Signal Processing', authors: 'Alan V. Oppenheim, Ronald W. Schafer', publisher: 'Pearson', edition: '3rd', year: 2010, kind: 'TEXTBOOK' },
      { title: 'Digital Signal Processing: A Computer-Based Approach', authors: 'Sanjit K. Mitra', publisher: 'McGraw Hill Education', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Digital Signal Processing (IIT Madras)',
        url: 'https://onlinecourses.nptel.ac.in/noc23_ee33/preview',
        description: 'NPTEL core course by Prof. C. S. Ramalingam: discrete-time sequences, Z-transform, frequency response, sampling and the DFT.',
      },
      {
        title: 'NPTEL — Digital Signal Processing and its Applications (IIT Bombay)',
        url: 'https://onlinecourses.nptel.ac.in/noc24_ee16/preview',
        description: 'NPTEL course by Prof. V. M. Gadre: discrete-time signals and systems, Z-transform, and digital filter design and realisation.',
      },
    ],
    questionBank: `## EC301 Question bank

### Short answer (2 marks)
1. State the conditions for causality and BIBO stability of an LTI system in terms of h[n].
2. What is aliasing and how is it prevented?
3. How many complex multiplications does a 64-point radix-2 FFT need?
4. Why does the rectangular window cause the Gibbs phenomenon?
5. What is frequency warping in the bilinear transformation?
6. When does an FIR filter have linear phase?

### Long answer (10 marks)
1. Compute the linear convolution of x[n] = {1, 2, 3} and h[n] = {1, 1, 1, 1}.
2. Find the inverse Z-transform of X(z) = 1 / ((1 − 0.5z⁻¹)(1 − 2z⁻¹)) for all possible ROCs, and say which is stable.
3. Compute the 4-point DFT of x[n] = {1, 2, 0, 1} and verify it with the radix-2 DIT FFT butterfly.
4. Derive the radix-2 DIF FFT and draw the 8-point flow graph.
5. Design a low-pass FIR filter of length 7 with ω_c = π/2 using a Hamming window.
6. Design a Butterworth IIR low-pass filter using the bilinear transformation for given specifications.`,
    assignment: {
      title: 'Assignment 1 — DFT and FFT computation',
      moduleNumber: 4,
      maxMarks: 20,
      description:
        'Compute the 8-point DFT of x[n] = {1, 1, 1, 1, 0, 0, 0, 0} using the radix-2 decimation-in-time FFT. Draw the butterfly flow graph with bit-reversed input order and twiddle factors, and compare the number of complex multiplications with the direct DFT.',
      instructions: 'Show the intermediate values after each of the three stages. Give X[k] in rectangular form.',
      sampleAnswers: [
        'Bit-reversed input order: x0, x4, x2, x6, x1, x5, x3, x7 = 1, 0, 1, 0, 1, 0, 1, 0. Stage 1 (2-point butterflies, W = 1): (1, 1), (1, 1), (1, 1), (1, 1). Stage 2 (W8^0, W8^2 = −j): G = {2, 1 − j, 0, 1 + j} for the even half and the same for the odd half. Stage 3 multiplies the odd half by W8^k = 1, 0.707 − 0.707j, −j, −0.707 − 0.707j. Result: X[0] = 4, X[1] = 1 − 2.414j, X[2] = 0, X[3] = 1 − 0.414j, X[4] = 0, X[5] = 1 + 0.414j, X[6] = 0, X[7] = 1 + 2.414j. The direct DFT needs N² = 64 complex multiplications; the FFT needs (N/2)·log2 N = 12, so it is more than 5 times cheaper.',
        'X[0] = 4 and the rest are calculated with the FFT. FFT is faster than DFT.',
      ],
    },
  },
];
