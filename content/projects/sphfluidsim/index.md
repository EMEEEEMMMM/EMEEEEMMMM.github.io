---
title: "SPHFluidSim"
subtitle: "From incompressibility constraints to 10\u2011million\u2011particle reconstructed water"
description: "A dual-solver C++17/CUDA fluid engine (IISPH & DFSPH) paired with a separate offline surface reconstruction and optical transport film pipeline."
date: 2026-12-19T12:00:00+08:00
image: "/img/projects/sph-poster.webp"
weight: 10
role: "Lead developer — solver architecture, benchmarking, CAD/STEP import, offline export"
stack: "C++17 · CUDA/NVRTC · OpenMP · Qt 6 · OpenGL 3.3 · CMake"
repo: "https://github.com/EMEEEEMMMM/SPHFluidSim"
version: "v1.11.0"
---

What happens when a block of water is suddenly released—and how do you turn 10,077,696 discrete particle coordinates into physically believable water?

**SPHFluidSim** explores that question across two deliberately separated systems: an interactive, deterministic physics engine supporting both **IISPH** (Ihmsen et al. 2013) and **DFSPH** (Bender & Koschier 2017), and a standalone **offline CPU film renderer** that reads only exported XYZ particle trajectories to reconstruct continuous thin sheets, refraction, caustics, and spray.

## Film I — Dam Break Teaser (23 s)

<figure class="film-figure">
  <video
    controls
    playsinline
    preload="none"
    width="1920"
    height="1080"
    poster="/img/projects/sph-hero.webp"
  >
    <source src="/videos/sph-teaser.mp4" type="video/mp4">
    Your browser does not support embedded video playback. <a href="/videos/sph-teaser.mp4">Download the 1080p MP4 (14 MB).</a>
  </video>
  <figcaption>
    <strong>SPHFluidSim · Dam Break (23 s, 1920×1080, 30 fps, synthesized stereo audio).</strong>
    216³ = 10,077,696 DFSPH particles exported from <code>demo_dam_3090</code>. Around 8.8–11.6 s, snapshot <code>0108</code> is held fixed in simulation time while the camera orbits and transitions from uniform ice-blue particles to the reconstructed surface.
  </figcaption>
</figure>

## Film II — Architecture & Pipeline Breakdown (64 s)

<figure class="film-figure">
  <video
    controls
    loading="lazy"
    playsinline
    preload="none"
    width="1920"
    height="1080"
    poster="/img/projects/sph-arch-poster.webp"
  >
    <source src="/videos/sph-architecture.mp4" type="video/mp4">
    Your browser does not support embedded video playback. <a href="/videos/sph-architecture.mp4">Download the architecture breakdown MP4 (22 MB).</a>
  </video>
    <figcaption>
    <strong>Inside the Pipeline (64 s, 1920×1080, 30 fps).</strong>
    Walks through tiled 9-bit coordinate packing (<code>pack.cpp</code>), the 5-stage DFSPH timestep and exact algebraic link between IISPH's diagonal <em>a<sub>ii</sub></em> and DFSPH's geometric factor <em>α<sub>i</sub></em>, the 4-phase atomic-free density scatter and Gaussian neighborhood moments (<code>volume.h</code>), registered Frame 108 and 215 visual iteration pairs, deterministic Whitted Fresnel/Beer–Lambert optics with a 12-layer caustic map (<code>optics.h</code>), and honest separation between interactive solver timings and offline cache exports. <em>Precision note: the 2.7× CUDA speedup card refers specifically to IISPH at 8k particles on a Quadro P600 (33.3 → 12.4 ms); DFSPH at 8k measured 9.6 → 9.6 ms (1.0×).</em>
  </figcaption>
</figure>

## Visual Iteration: Surface Reconstruction

<figure class="film-figure">
  <img
    src="/img/projects/sph-surface-comparison.webp"
    width="1800"
    height="1129"
    loading="lazy"
    alt="Side-by-side comparison of Frame 108 and Frame 215 showing first-cut surface reconstruction versus Gaussian neighborhood-moment reconstruction on identical particle data and camera angle"
  >
  <figcaption>
    <strong>Same particle cache, same camera, same lighting (Frames 108 and 215).</strong>
    Replacing the initial density threshold with Gaussian neighborhood moments (<code>σ = 2.76</code>) projected along <code>μ − x = σ²∇ log ρ</code> suppressed tangential granularity while preserving thin breaking sheets and isolated splash droplets.
  </figcaption>
</figure>

## Interactive Engine vs. Offline Showcase Cache

Slow-motion editing and export frame rates are presentation choices—not solver speed. This project keeps measured engine runtimes strictly separate from the offline film run:

| System | Configuration | Measured / Exported Figure | Notes |
| :--- | :--- | :--- | :--- |
| **Interactive CPU (DFSPH)** | i7-12700F, 20 threads | **27.6 ms / step** @ 32.8k particles | Deterministic on CPU |
| **Interactive CPU (DFSPH)** | i7-12700F, 20 threads | **92.5 ms / step** @ 125k particles | SoA spatial hashing + OpenMP |
| **CUDA / NVRTC JIT (IISPH)** | Quadro P600, 8k particles | **12.4 ms vs. 33.3 ms (2.7×)** | Pre-flight VRAM budgeting |
| **CUDA / NVRTC JIT (DFSPH)** | Quadro P600, 8k particles | **9.6 ms vs. 9.6 ms (1.0×)** | Small-scene parity on P600 |
| **Earlier Headless Clip** | DFSPH, 64,000 particles | 1920×1080, 120 fps target export | Embedded in [IISPH Notes](/posts/implicitincompressiblesph/) |
| **Offline Film Cache** | `demo_dam_3090`, DFSPH | **10,077,696** particles (216³), 600 frames | `dt=0.003 s`, `η=1e-4`, `ηᵥ=1e-3`, `useCFL=true` |

## Technical Highlights

- **Dual Implicit Solvers:** Implements both **IISPH** (relaxed Jacobi over pressure) and **DFSPH** (constant-density + divergence-free solves reusing one geometric stiffness factor <em>α<sub>i</sub></em>), with XSPH viscosity, surface tension, and wall adhesion.
- **Engine & Tooling:** Shared session/renderer across Qt 6 Widgets and QML frontends, custom **STEP (ISO 10303-21)** parser and B-rep tessellator for CAD geometry, Akinci color-field + Marching Cubes live preview, headless FFmpeg encoding, binary PLY export, and Windows/Linux CI releases (`v1.11.0`).
- **Offline Film Renderer (`SPHFluidSim-Film`):**
  - `pack.cpp`: Packs 12-byte XYZ float positions into 4-byte 27-bit tiled integers (`68×68×34` tiles, `B = 8h`, quantized to `h/64`).
  - `volume.h`: `560×288×560` dual-scale field with 4-phase checkerboard scatter (**zero atomics**), separable Gaussian filtering, and gap-safe sheet clamping.
  - `optics.h`: Deterministic Whitted trace (up to 3 internal reflections), Fresnel `n = 1.333`, Beer–Lambert RGB extinction `(0.0205, 0.0091, 0.00695)`, 12-layer forward-traced caustic floor map, plus raw-particle residual spray (`drops()`) and linear-light circle-of-confusion DoF.

## Film Contact Sheet

<figure class="film-figure">
  <img
    src="/img/projects/sph-frames.webp"
    width="1600"
    height="1356"
    loading="lazy"
    alt="Six frames from the SPHFluidSim dam-break film: title crest, 10,077,696-particle cube, particle-to-surface transition, reconstructed wave impact, macro splash, and end credit"
  >
  <figcaption>Selected frames from the 23-second teaser film. All droplets originate from exported DFSPH coordinates; no secondary splashes were simulated or added.</figcaption>
</figure>

## Scope, Limitations & Attribution

- Because this cache exports XYZ positions only (no velocity column), color and shading come from a single uniform ice-blue particle material or optical transport—not velocity colormaps.
- The interactive engine and offline film renderer use AI-assisted development tooling where noted in the repository README; core solver modeling, mathematical derivations, verification checks, and editorial decisions are documented openly alongside the code.

## Explore Further

- [Source Code & Releases — SPHFluidSim on GitHub](https://github.com/EMEEEEMMMM/SPHFluidSim)
- [Technical Notes — Implicit Incompressible SPH 1](/posts/implicitincompressiblesph/)
- [Primary Paper — Ihmsen et al., IISPH (TVCG 2013)](https://cg.informatik.uni-freiburg.de/publications/2013_TVCG_IISPH.pdf)
- [Primary Paper — Bender & Koschier, DFSPH (SCA 2015)](https://animation.rwth-aachen.de/media/papers/2015-SCA-DFSPH.pdf)
