// SpatialRT project site: every word, number and media path in one place.
// Numbers follow the paper. The ones marked "film capture" or "measured for this capture" were measured for the intro film:
// the wall's frame rates, its capsule and traffic counts, the pair's 9.7 ms and its 94 vehicles (film r4, 2026-12-08).

// Where the film comes from. The public site (spatialrt.com and its github.io address) streams it as HLS from its own repository,
// xkqin/SpatialRT-Media on GitHub Pages (Pages refuses files over 100 MB, so the film is cut into pieces of a few MB). The lab server
// plays the MP4s it holds under /films/; the local preview passes /film/ through to them. Add ?hls=1 to play the stream anywhere.
const PUB = /(^|\.)spatialrt\.com$|\.github\.io$/.test(location.hostname) || new URLSearchParams(location.search).get('hls') === '1';
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

export const LINKS = {
  paper: 'https://arxiv.org/abs/2612.14607',
  // the paper's page on Hugging Face Papers
  hf: 'https://huggingface.co/papers/2612.14607',
  code: 'https://github.com/xkqin/SpatialRT',
  issues: 'https://github.com/xkqin/SpatialRT/issues',
  contribute: 'https://github.com/xkqin/SpatialRT/blob/main/.github/CONTRIBUTING.md',
  discord: 'https://discord.gg/b6hfTtGtDU',
  wechatQr: 'media/img/wechat_qr.png?v=1',
};

export const FILM = {
  ...(PUB ? {
    base: 'https://xkqin.github.io/SpatialRT-Media/',
    dir: 'film/r5/',
    // master.m3u8 holds every quality (the player picks by the line); master_<q>.m3u8 one quality each
    hls: 'master',
    sources: [{label: 'Auto'}, {label: '2K', q: '2k', h: 1440}, {label: '1080p', q: '1080p', h: 1080}, {label: '720p', q: '720p', h: 720}],
    start: 1,
    poster: 'poster.jpg',
  } : {
    base: LOCAL ? '/film/' : '/films/',
    dir: 'spatialrt-intro-v1/r5/',
    sources: [
      {label: '2K', file: 'SpatialRT-Intro-2K.mp4'},
      {label: '1080p', file: 'SpatialRT-Intro-1080p.mp4'},
      {label: '720p', file: 'SpatialRT-Intro-720p.mp4'},
    ],
    start: 0,
    poster: 'poster.jpg?v=r5a',
  }),
  duration: 223.2,
  sound: 'narrated in English',
  chapters: [
    [0, 'Cold open'], [7.2, 'Title'], [14.4, 'The bottleneck'], [28.8, 'Scene Capsule'], [39.6, 'The CUDA operator'],
    [50.4, 'Engine on, engine off'], [75.6, 'SpatialWorld'], [122.4, '8,192 cameras at once'], [129.6, 'The camera wall'],
    [140.4, 'Inside the operator'], [169.2, 'Throughput'], [187.2, 'Reinforcement learning'], [198, 'Not only Unreal, two lines'], [212.4, 'Credits'],
  ],
  music: 'Music: "Signal to Noise" by Scott Buckley, CC BY 4.0 (www.scottbuckley.com.au). Narration: synthetic voice.',
};

export const M = {
  wall: {wall: 'media/wall/wall.mp4?v=r4', mid: 'media/wall/mid.mp4?v=r4', hero: 'media/wall/hero.mp4?v=r4', poster: 'media/wall/wall.jpg?v=r4',
    // r4 wall: median over the render calls (lowest 82,534, highest 120,486); fpsPosed counts posing the vehicles too
    cols: 128, rows: 64, fps: 119141, fpsMin: 82534, fpsMax: 120486, fpsPosed: 104296},
  pairs: {
    air: {src: 'media/pair/air.mp4?v=r4', poster: 'media/pair/air.jpg?v=r4', name: 'Aerial flight',
      note: 'A flight over the moving freeway: the same 300 camera poses and the same vehicle trajectories, rendered twice.'},
    cafe: {src: 'media/pair/cafe.mp4?v=r4', poster: 'media/pair/cafe.jpg?v=r4', name: 'Cafe interior',
      note: 'A camera move through the cafe: the same 240 camera poses, rendered twice.'},
  },
  // from / to (seconds): the part of a take the reel plays.
  world: [
    {id: 'street_a', t: 'Street level', n: 'Traffic and pedestrians are simulated by the world, live, while the camera moves.'},
    {id: 'street_c', t: 'Up over the avenue', n: 'One block of a metropolis with 17,288 enterable indoor venues behind its facades.', from: 0.8, to: 5.15},
    {id: 'orbit', t: 'The district', n: '6,991 two-story buildings, 15 kinds of venue: banks, cafes, offices, hotels, clinics, retail.'},
    {id: 'lobby', t: 'Street to lobby, one take', n: 'Streets and interiors are one connected world: 50,202 automatic doors open when an agent walks up to them.'},
    {id: 'mall_in', t: 'Atrium mall', n: 'The city holds 1,707,479 movable, graspable items of 446 mesh types.'},
    {id: 'mall_shelf', t: 'Every shelf is stocked', n: 'Each item is its own rigid body: pick it up, push it, knock it over.'},
    {id: 'cafe', t: 'Cafe', n: '362,265 tabletop items, snapped to the surfaces they stand on.'},
    {id: 'site_top', t: 'Construction site', n: 'Cranes, scaffolds and open floors for aerial and legged agents.'},
    {id: 'descend', t: 'Down into the grid', n: 'Storefront signs are aligned with the footprints of 6,991 buildings, so an instruction can name the shop.', from: 0.45},
    {id: 'rise', t: 'Skyline', n: 'Five skyscraper canyons and seven OpenFly districts ship in the Capsule Zoo.'},
  ].map((w) => ({...w, src: `media/world/${w.id}.mp4?v=r4`, poster: `media/world/${w.id}.jpg?v=r4`})),
  face: (kind, i) => `media/img/face_${kind}_${i}.jpg?v=r4`,
  held: {ue: 'media/img/held_ue.jpg?v=r4', cuda: 'media/img/held_cuda.jpg?v=r4', cols: 8, rows: 6, tile: 256, w: 2048, h: 1792},
  // light first passes (360 px panels, 512 px for the single camera): they play within seconds on a slow line, and the full file
  // takes over at the same moment of the loop once it is in
  light: {'media/pair/air.mp4?v=r4': 'media/lite/air.mp4?v=r4', 'media/pair/cafe.mp4?v=r4': 'media/lite/cafe.mp4?v=r4', 'media/wall/hero.mp4?v=r4': 'media/lite/hero.mp4?v=r4'},
  // the operator's layers for the flight of the aerial pair, frame for frame: static capsule | the vehicles alone | the tiles they touch
  layers: {src: 'media/op/layers.mp4?v=r4', poster: 'media/op/layers.jpg?v=r4'},
  // 64 cameras of the wall that are all inside the freeway capsule (8 x 8, 128 px each)
  one64: {src: 'media/wall/one64.mp4?v=r4', poster: 'media/wall/one64.jpg?v=r4'},
  // 528 interiors, one picture each, 24 x 22 (the City Atlas wall at half size); the city plan: building footprints and one dot per
  // indoor venue, grey levels to be tinted on the page
  rooms: {wall: 'media/img/int/wall.jpg?v=r4', small: 'media/img/int/wall_s.jpg?v=r4', cols: 24, rows: 22, n: 528,
    base: 'media/img/int/plan_b.png?v=r4', dots: 'media/img/int/plan_d.png?v=r4'},
};

export const T = {
  name: 'SpatialRT',
  paper: 'SpatialRT: Over 200x Acceleration for Photorealistic Embodied Simulation',
  orgs: ['Shanghai Artificial Intelligence Laboratory', 'Northwestern Polytechnical University'],
  h1a: 'The engine is off.',
  h1b: 'The world keeps rendering.',
  news: null,
  communityNews: {
    tag: 'COMMUNITY · 社区开放',
    text: 'Official Discord & 微信技术交流群 are now live — chat directly with the SpatialRT authors & contributors!',
    cta: 'Discord & 扫码进群 →',
    href: '#help',
  },
  lead: 'SplitSpace is a 405 KiB pure-CUDA (& native AMD ROCm/HIP + Huawei Ascend C) operator that decouples rendering from physics. One read-only copy of the static world serves every environment on the GPU or NPU: 65,535 photoreal worlds and up to 2.05M frames per second on one card, with no OpenGL, no Vulkan, no ray-tracing cores and no game engine in the loop.',
  updates: {
    eye: 'Latest News · 最新动态',
    h: 'Recent releases & guides.',
    lead: 'New chip backends, production Scene Capsule baking guides, and end-to-end qualification standards — available in both English and 中文.',
    items: [
      {
        tag: 'DEC 2026 · AMD ROCm/HIP',
        hi: 1,
        title: 'AMD ROCm/HIP Mode-B Backend Merged (PR #7) — 464.6K FPS on MI300X',
        titleZh: '正式适配 AMD ROCm/HIP Mode-B 后端（PR #7）—— MI300X 实测 46.46 万 FPS',
        body: 'Special thanks to @alexhegit for contributing the standalone explicit-import ROCm/HIP backend (rocm_hip/) with zero impact on default CUDA builds. Qualified on AMD Instinct MI300X (gfx942: 464,610 FPS pooled median at B=1,024 128×128 12-link FP16 RGB-D; 472,124 FPS at non-square 160×120; 100-iter flat memory) and MI210 (gfx90a: 101,006 FPS controlled baseline), with normalized shared-edge crack-free rasterization.',
        bodyZh: '感谢 @alexhegit 贡献独立显式导入的 ROCm/HIP 后端（rocm_hip/，对默认 CUDA 零侵入），已在 AMD Instinct MI300X（gfx942 实测 464,610 FPS、非方形 160×120 达 472,124 FPS、100 轮显存平坦）与 MI210（gfx90a 101,006 FPS）完成验收。',
        links: [
          {t: 'PR #7', href: 'https://github.com/xkqin/SpatialRT/pull/7'},
          {t: 'rocm_hip/ README', href: 'https://github.com/xkqin/SpatialRT/blob/main/rocm_hip/README.md'},
          {t: 'Qualification Guide (EN)', href: 'docs/?p=qualification'},
          {t: '适配验收标准 (中文)', href: 'docs/?p=qualification-zh'},
        ],
      },
      {
        tag: 'DEC 2026 · USAGE GUIDES · 使用指南',
        hi: 1,
        title: 'Official Bilingual Offline Probe Placement & Backend Qualification Guides',
        titleZh: '官方中英文离线采样烘焙与新硬件适配验收指南同步上线',
        body: 'Published two production engineering guides on GitHub and SpatialRT Docs: (1) Offline Probe Placement & High-Quality Baking Guide (7 artifact diagnostics, parallax & Nyquist formulas, 3 proven algorithms for tabletop, 72-building ESDF + 1.6× Z FPS, and 63-corridor Poisson-disk + 64×64 depth auto-push-out, automated Off-Probe Bake QA Gate, and AI Agent prompt template); (2) New-Hardware Backend Qualification Standard (L1–L4 tiers, public Hugging Face capsule & checkpoint manifests, rendering & closed-loop RL gates).',
        bodyZh: '同步在 GitHub 与官网文档上线两份中英文实产指南：①《离线探针采样点构造与高质量烘焙指南》（含 7 类画质排障、三套生产算法、Off-Probe 自动质检与 AI Agent 提示词模板）；②《新硬件后端适配与验收标准》（含 L1–L4 分级线、Hugging Face 公开场景权重清单、渲染与 RL 闭环达标线）。',
        links: [
          {t: 'Baking Guide (EN)', href: 'docs/?p=baking-guide'},
          {t: '烘焙指南 (中文)', href: 'docs/?p=baking-guide-zh'},
          {t: 'Qualification (EN)', href: 'docs/?p=qualification'},
          {t: '验收标准 (中文)', href: 'docs/?p=qualification-zh'},
        ],
      },
      {
        tag: 'DEC 2026 · BACKENDS & ENGINE',
        title: 'CUDA v4 Architecture (2.79M FPS, 131K Dynamic Worlds on 4090) & Huawei Ascend 910B/910C NPU',
        titleZh: 'CUDA v4 架构升级（单卡 4090 跑通 13.1 万动态世界）& 华为昇腾 910B/910C 原生后端',
        body: 'CUDA v4 delivers up to 2.6× faster 6-DoF Mode-B and 7× lower scratch VRAM on NVIDIA GPUs, while ascend_npu/ brings pure Ascend C rendering (2.05M FPS Mode-A static, 1080p Ultra-HD, 0 TMU/RT) to Huawei Ascend 910B2/910C.',
        bodyZh: 'CUDA v4 实现通用 6-DoF 最高 2.6× 提速与 7× 临时显存下降；华为昇腾 910B2/910C 纯 Ascend C 软纹理算子（ascend_npu/）支持 205 万 FPS Mode-A 静态与 1080p 超高清渲染。',
        links: [
          {t: 'CUDA v4 Architecture', href: 'https://github.com/xkqin/SpatialRT/blob/main/docs/architecture.md'},
          {t: 'Ascend NPU Blog (EN / 中文)', href: 'blog/ascend-npu/'},
          {t: 'Supported Hardware', href: 'docs/?p=hardware'},
        ],
      },
    ],
  },
  stats: [
    {n: 65535, u: 'worlds', l: 'photoreal, on one GPU: 64 x past workstation peaks'},
    {n: 1.01, d: 2, u: 'M FPS', l: 'on one RTX 4090 at 80 x 80, 0.08 MiB per world'},
    {n: 397.7, d: 1, u: 'x', l: 'faster simulation for a 1.1B VLA on eight A800s'},
    {n: 38.23, d: 2, u: 'dB', l: 'PSNR against the live engine, 80 unseen views'},
  ],

  bottleneck: {
    eye: 'The bottleneck',
    h: 'Embodied RL does not wait for the policy. It waits for the picture.',
    lead: 'Turn photoreal cameras on and a simulator stops at 16 to 1,024 worlds per GPU, then spends almost the whole step drawing: 96.8 % for Isaac Sim inside a Matterport3D house, more than 95 % for Unreal Engine. The learner waits.',
    cards: [
      {n: '405', u: 'FPS', l: 'Eight full-city UE 5.8.2 instances on eight A800s: 18.40 GiB per GPU, one environment per GPU.'},
      {n: '0', u: 'FPS', l: "RoboLab's own RTX cameras on an A800. The card's compute-only driver has no Vulkan, so they never start."},
      {n: '152,694', u: 'FPS', l: 'SpatialRT on the same eight GPUs, at 0.76 GiB each: 377.0 x.', win: 1},
    ],
  },

  capsule: {
    eye: 'Scene Capsule',
    h: 'Bake a world once. In seconds.',
    lead: 'A Scene Capsule stores a place as light: a grid of six-face probes in sRGB and radial depth, with its global illumination baked in, plus a signed distance field for collision. Any metric 3D source bakes in 2 to 6 seconds. Nothing is trained, so nothing floats.',
    facts: [
      {n: '2 to 6 s', l: 'to bake, from any metric 3D source'},
      {n: 'O(1)', l: 'one read-only copy per GPU, shared by every world'},
      {n: '2 cm', l: 'distance field indoors, 25 cm in the air'},
      {n: '0', l: 'training iterations, floaters'},
    ],
    hint: 'This is one real probe. Drag to look around.',
    // the wall's freeway capsule (film capture, cap/wall4/one64.json)
    one: {h: 'One capsule. Every camera.', lead: 'A capsule is read, never drawn again for each camera. On the camera wall, 1,722 of the 8,192 cameras are inside this freeway capsule at the same moment, and all of them read the same 45 probes. Here are 64 of them.',
      tag: ['64 cameras, one capsule', '128 x 128 each, all reading 45 probes']},
  },

  // What SpatialRT has been put under, in three lists. Every row says how far the paper goes for it:
  //   m  the paper prints a measurement taken on it          s  the paper names it as supported and prints no benchmark for it
  //   o  not there yet: an open slot. Nothing in an "o" row is a claim that it runs today.
  // Rows marked m are the ones the lists step through by themselves.
  compat: {
    eye: 'Compatibility',
    h: 'Bring your world. Bring your physics. Bring your GPU.',
    lead: 'SplitSpace never calls a renderer, a physics engine or a graphics driver. A capsule and a pose tensor go in, RGB-D tensors come out. That is why it already sits under the stacks below, and why the list is open. On GPUs: NVIDIA today, with or without ray-tracing cores, and extensible to every other card, China-made chips among them.',
    st: {m: 'measured', s: 'supported', o: 'wanted'},
    key: [['m', 'numbers the paper prints'], ['s', 'named in the paper, no benchmark printed'], ['o', 'not there yet: yours to add']],
    cols: [
      {id: 'env', t: 'Environments', sub: 'Any world that can give colour and metric depth', rows: [
        {n: 'Unreal Engine 5.8.2', d: 'full-city worlds', s: 'm', big: '377.0', u: 'x',
          e: 'Eight A800s on 3D urban flight: 152,694 FPS against 405 for eight full-city engine instances, at 0.76 GiB per GPU instead of 18.40. On 48 A800s: 378 x. Capsules keep its baked global illumination, and no engine code runs afterwards.'},
        {n: 'NVlabs/RoboLab', d: 'stock project, two lines', s: 'm', big: '154,613', u: 'FPS',
          e: "One A800, 2,048 physics-coupled environments at 128 x 128 in 13.93 GiB, inside a 20.2M-triangle mansion. Rendering is 0.86 % of the step. The project's own RTX cameras give 0 FPS on that card."},
        {n: 'Isaac Lab and Isaac Sim', d: 'Isaac Lab 2.2 and 3.0, Isaac Sim 6.2', s: 'm', big: '83.7', u: 'x',
          e: 'One RTX 4090 at 128 x 128: Isaac Sim 6.2 with Hydra RTX reaches 4,847 FPS inside a Matterport3D house and spends 96.8 % of the step rendering. SpatialRT: 405,913 FPS over 8,192 worlds with 11 moving robot links.'},
        {n: 'MuJoCo', d: 'attached in two lines', s: 's', big: '2', u: 'lines',
          e: "The paper attaches SplitSpace to unmodified MuJoCo in two lines and prints no frame rate for the pair. MuJoCo's own EGL renderer: 1,419 FPS on an A800 and 2,181 on an RTX 4090, more than 93 % of it in serial framebuffers."},
        {n: 'Matterport3D scans', d: 'all 72 R2R-CE buildings', s: 'm', big: '341.8', u: 'x',
          e: 'All 61 training houses stay resident in 14.55 GiB per GPU: 15,723 FPS on eight A800s, against 46 for Habitat-Sim. The 72 buildings bake at 2.18 s per house.'},
        {n: 'Meshes and terrain', d: '.obj, .urdf, procedural', s: 'm', big: '2 to 6', u: 's',
          e: 'A headless CUDA baker turns meshes into probes and a signed distance field on the compute GPU itself: for Isaac Lab, RoboLab and MuJoCo users who have no RTX card at all.'},
        {n: 'Also bakes from', t: 'Unity, CARLA, USD stages, CAD, LiDAR scans', tags: ['Unity', 'CARLA', 'Isaac USD', 'RoboLab USD', 'CAD assets', 'LiDAR-RGB scans'], s: 's', big: '2 to 6', u: 's',
          e: 'A game engine, a driving simulator, USD stages, CAD assets and 3D LiDAR-RGB scans. The paper names each as a capsule source with the same 2 to 6 s bake, and prints no benchmark for them.'},
        {n: 'Your environment', d: 'if it can give colour and metric depth', s: 'o', add: 1, big: 'RGB-D', u: 'once',
          e: 'Any simulator, renderer or scanner that can hand over colour and metric depth one time. After the bake none of it runs: the capsule is all SplitSpace reads.'},
      ]},
      {id: 'phys', t: 'Physics engines', sub: 'Any solver that can write poses into a tensor', rows: [
        {n: 'GPU-PhysX 5', d: 'the physics of Isaac Lab and RoboLab', s: 'm', big: '136,622', u: 'FPS',
          e: '8,192 Panda worlds on eight A800s learn a frictional mug grasp in 6.4 min, with no virtual grip welds. In the live engine the policy succeeds 75.0 % of the time.'},
        {n: 'MuJoCo', d: '500 Hz co-simulation', s: 'm', big: '2.90', u: 'mm',
          e: 'A 9-DoF Panda grasp run in MuJoCo 3.12 and in GPU-PhysX 5 ends within 2.90 mm. Agents that share a world share one collision group, and worlds never touch each other.'},
        {n: 'Unreal Chaos', d: "the live engine's own collision", s: 'm', big: '99.69', u: '%',
          e: '50,000 swept collision queries against UE 5.8.2 Chaos: 99.69 % agree with the 2 cm indoor distance field, 99.77 % with the 25 cm 3D one. Local 500 Hz co-simulation against Chaos stays within 0.13 to 0.65 mm.'},
        {n: 'AirSim flight model', d: '6-DoF UAVs, cascade control', s: 'm', big: 'under 0.05', u: 'ms',
          e: 'Collision and aerodynamic downwash between the drones of one world in under 0.05 ms. Four-drone worlds step 40K to 51K times a second on one A800, and hover tracking stays at the centimetre level in 5.5 m/s gusts.'},
        {n: 'Built-in distance field', d: 'collision queries on the capsule itself', s: 'm', big: '1.01M', u: 'FPS',
          e: "With the capsule's own signed distance field doing the collision checks, one RTX 4090 runs 65,535 static worlds at 80 x 80, 0.08 MiB each."},
        {n: 'Your engine', d: 'if it can write poses into a tensor', s: 'o', add: 1, big: 'N x L x 7', u: 'poses',
          e: 'Any solver that writes the pose of every link into one N x L x 7 tensor per step. SplitSpace reads nothing else from it.'},
      ]},
      {id: 'gpu', t: 'GPUs & NPUs', sub: 'NVIDIA, AMD ROCm/HIP & Huawei Ascend today, extensible to every chip', rows: [
        {n: 'NVIDIA A800 80 GB', d: 'data centre, sm_80, no ray-tracing cores', s: 'm', big: '543,764', u: 'FPS',
          e: 'One card, 65,535 worlds at 80 x 80 with a static scene, in 11.52 GiB. With 11 moving robot links: 220,075 FPS at 128 x 128, still 65,535 worlds, in 28.60 GiB. On 48 cards: 892.7K FPS at 97.4 % weak scaling.'},
        {n: 'NVIDIA RTX 4090 24 GB', d: 'consumer card, sm_89', s: 'm', big: '1,007,072', u: 'FPS',
          e: 'One card, 65,535 worlds at 80 x 80 in 5.02 GiB, static scene. With 11 moving robot links: 405,913 FPS at 128 x 128 over 8,192 worlds, 83.7 x Isaac Sim 6.2 on the same card.'},
        {n: 'AMD Instinct MI300X / MI210', d: 'ROCm, HIP (gfx942 / gfx90a), PR #7', s: 'm', big: '464,610', u: 'FPS',
          e: 'Standalone explicit-import ROCm/HIP Mode-B backend contributed by @alexhegit (rocm_hip/, PR #7): 464,610 FPS pooled median on MI300X (gfx942) and 101,006 FPS on MI210 (gfx90a) on the B=1,024 128 x 128 12-link FP16 RGB-D proxy (472,124 FPS at non-square 160 x 120, 100-iter flat memory), with shared-edge crack-free rasterization.'},
        {n: 'Huawei Ascend 910B2 64 GB', d: 'pure AI NPU, 48 AIV + 24 AIC, 0 TMU / 0 RT', s: 'm', big: '2,050,669', u: 'FPS',
          e: 'First non-NVIDIA port (`ascend_npu/`, CANN 8.5.2, hand-crafted 256-lane SIMD software TMU): 2.05M FPS Mode-A static (87.55 dB PSNR vs A800), 21,531 FPS Mode-B 360 LightField + 12-link robot + shadow across 65,535 worlds (62.96 dB), plus 1080p SSAA & 720p S=1024 rendering. 48 AIV vector cores render physically decoupled from 24 AIC Cube cores on 64 GB HBM2e.'},
        {n: 'NVIDIA A100, H100, H800', d: 'headless data-centre cards', s: 's', big: '6 to 10', u: 'GiB freed',
          e: 'The paper names these cluster cards where native RTX cameras fail with VK_ERROR_INCOMPATIBLE_DRIVER: the two-line adapter skips that stack and frees 6 to 10 GiB. Every number it prints was measured on A800s or on one RTX 4090.'},
        ...[['Intel', 'oneAPI, SYCL'], ['Apple silicon', 'Metal']].map(([n, d]) => ({n, d, s: 'o', big: '4', u: 'kernels to port',
          e: 'Open or in-progress community port. SplitSpace is four compute kernels, tensors in and tensors out: no graphics API, no ray-tracing hardware. See our Backend Qualification Standard in Docs.'})),
        {n: 'More China-made chips', t: 'Other China-made GPUs and AI chips', s: 'o', big: '4', u: 'kernels to port',
          tags: ['Hygon DCU', 'Cambricon MLU', 'Moore Threads', 'MetaX', 'Biren', 'Iluvatar CoreX', 'Enflame', 'Baidu Kunlun', 'Sophgo'],
          e: "Huawei Ascend 910B/910C is now live in `ascend_npu/`. The door is wide open for the rest: no graphics API, no ray-tracing hardware, four compute kernels to move to each chip's toolchain."},
        {n: 'Your GPU', d: 'any card with a compute backend', s: 'o', add: 1, big: 'every', u: 'GPU',
          e: 'NVIDIA today. The design does not stop there: four compute kernels, tensors in and tensors out, no graphics API and no ray-tracing hardware. Bring the backend of the card you own.'},
      ]},
    ],
  },

  join: {
    eye: 'Everyone welcome',
    h: 'Keep the list growing.',
    lead: 'Everyone is welcome to add to it: the environment you train in, the physics engine you trust, the GPU you own. Each one has a short contract.',
    rows: [
      ['env', 'Add an environment', 'Hand over colour and metric depth once. It bakes into a capsule in 2 to 6 s.'],
      ['phys', 'Add a physics engine', 'Write every link pose into one N x L x 7 tensor per step.'],
      ['gpu', 'Add a GPU', 'Port four compute kernels. They are built for NVIDIA today, sm_80 and sm_89, and can go to any other chip, China-made ones included.'],
    ],
    pipe: ['colour and metric depth', 'Scene Capsule', 'SplitSpace', 'RGB-D tensors, on the GPU'],
    foot: 'The code is open source, under Apache 2.0.',
    btn: 'Contribute',
  },

  // Where to ask & join the community (EN + 中文).
  help: {
    pill: 'Community · 加入官方技术社区',
    h: 'Join the community.', h2: 'Discord & 微信技术交流群.',
    lead: 'From your first Scene Capsule bake to Ascend NPU / GPU ports and 48-GPU Embodied VLA / RL runs: connect directly with the SpatialRT authors and contributors. 欢迎加入 Discord 或微信扫码进入技术交流群，与作者团队实时交流答疑。',
    feats: [['chat', 'Direct Q&A with the SpatialRT authors · 作者团队实时答疑'], ['people', 'Adapters, GPU/NPU ports & RL benchmarks · 算子移植与训练交流']],
    qr: {
      src: 'media/img/wechat_qr.png?v=1',
      t: 'WeChat Group · 微信技术交流群',
      d: 'Scan with WeChat to join · 打开微信扫码即刻进群',
      sub: 'If the group hits 200 members or the QR expires, ping us on Discord or GitHub Issues · 若满员或过期请通过 Discord / Issue 提醒更新',
    },
    links: [
      {ico: 'discord', t: 'Discord Community', d: 'Real-time global Q&A, simulator adapters & GPU/NPU ports · 国际技术交流社区', href: 'https://discord.gg/b6hfTtGtDU'},
      {ico: 'wechat', t: 'WeChat Group · 微信技术交流群', d: 'Scan the QR code on the left (or tap to open full-size QR) · 点击查看高清群二维码', href: 'media/img/wechat_qr.png?v=1'},
      {ico: 'docs', t: 'Documentation · 使用文档 (EN / 中文)', d: 'Install, offline baking guide, backend qualification standard & API', href: 'docs/'},
      {ico: 'issue', t: 'GitHub Issues', d: 'Bug reports, feature requests & verification PRs', href: LINKS.issues},
    ],
    note: 'Discord: discord.gg/b6hfTtGtDU · 微信群与 Discord 中英文讨论均欢迎！',
  },

  operator: {
    eye: 'The SplitSpace operator',
    h: 'Rendering becomes a tensor operation.',
    lead: 'Pose tensors go in, RGB-D tensors come out, and they never leave the GPU. Four kernels run in one PyTorch CUDA stream.',
    kernels: [
      ['k_build_cameras', 'Builds every camera basis on the GPU: mono, 12 cm stereo or a four-camera surround rig.'],
      ['k_project_and_shade_verts', 'Moves robot links and objects with their poses, shades them with PBR and ACES tonemapping.'],
      ['k_bin_triangles', 'Culls dynamic triangles and bins them into 16 x 16 pixel tiles.'],
      ['k_raster_lightfield_tiles', 'Each tile picks its 3 nearest unoccluded probes; each pixel solves 5 fixed-point steps to the surface behind an 85 cm depth gate, then fuses static and moving depth in registers.'],
    ],
    facts: [
      {n: '405 KiB', l: 'one shared library, built for sm_80 and sm_89'},
      {n: '16 x 16', l: 'pixel tiles, 3 nearest probes each'},
      {n: '0.08 MiB', l: 'per world, with 65,535 worlds on one GPU'},
      {n: '0', l: 'OpenGL, DirectX, Vulkan, Hydra, Xorg'},
    ],
    io: ['T in R^(N x L x 7)', 'pose tensor', 'RGB-D in R^(N x K x 4 x H x W)', 'one FP16 flush'],
    // one frame of the flight, taken apart (film capture): the fourth panel is the engine-off side of the aerial pair
    layersH: 'One frame, taken apart',
    layers: [
      ['Static world', 'a ray into the capsule: every 16 x 16 tile reads its 3 nearest probes'],
      ['What moves', 'the 94 vehicles, posed every frame from a pose tensor and shaded on the GPU'],
      ['Into tiles', 'their triangles go only to the tiles they touch'],
      ['One depth test', 'per pixel the nearer surface wins: Z = min(Z static, Z moving)'],
    ],
  },

  proof: {
    eye: 'Engine on, engine off',
    h: 'Switch the engine off. Keep the picture.',
    lead: 'Left: Unreal Engine 5.8.2 rendering live with Lumen. Right: the same camera poses and the same moving traffic with no engine process alive, drawn by SplitSpace from a capsule. Drag the line. Then pull the switch.',
    on: ['ENGINE ON', 'live UE 5.8.2, Lumen'], off: ['ENGINE OFF', 'SplitSpace, pure CUDA'], dep: ['METRIC DEPTH', 'same operator, same pass'],
    // the chip shown once the switch is off (the picture goes on moving, in colour, over the whole frame), and the switch's two states
    live: ['STILL RENDERING', 'engine processes alive: 0'], sw: ['RUNNING', 'STOPPED'],
    loading: 'loading the footage',
    facts: [
      {n: '38.23 dB', l: 'PSNR on 80 unseen doorway turns'},
      {n: '0.9682', l: 'SSIM against live UE 5.8.2'},
      {n: '0', l: 'engine processes alive'},
      {n: '9.7 ms', l: 'operator time per frame of the flight, six 2048 px views (film capture)'},
    ],
    foot: "PSNR and SSIM: 80 unseen doorway turns in five buildings, away from the probes, against live UE 5.8.2. Both sides on this page are recordings of one camera path. With the switch off, the whole frame is the side that was drawn with no engine process alive. The 94 vehicles of the flight are the film's own meshes, driven in both renderers on trajectories measured from the engine's traffic. Lens effects are off on both sides.",
  },

  blind: {
    h: 'Which one came out of the engine?',
    lead: 'Two renders of one held-out view. One is live Unreal Engine 5.8.2. One is SplitSpace with the engine off.',
    ask: 'Click the one you think is the engine.',
  },

  wall: {
    eye: '8,192 cameras',
    h: 'Every tile is a camera. All of them are rendering.',
    lead: 'One A800. 8,192 cameras flying 9 capsules at once, with moving traffic in view of 5,372 of them. Each delivers 128 x 128 RGB-D every step. Zoom until a single camera fills the screen.',
    steps: ['8,192 cameras on one GPU', '512 cameras', '64 cameras', 'camera 4,031'],
    hud: ['8,192 cameras', '128 x 128 RGB-D', '1 x A800', 'engine off'],
    fpsNote: 'render calls, measured for this capture',
    posedNote: 'FPS with vehicle posing counted',
  },

  speed: {
    eye: 'Throughput',
    h: 'From hundreds of frames to a million.',
    lead: 'The static world is paid for once, at bake time. After that a frame costs its pixels and the parts that move: inside a 20.2M-triangle mansion, rendering takes 0.86 % of the training step.',
    // s: the figure as the paper prints it, where it rounds (the bar length still uses v)
    bars: [
      {l: 'Habitat-Sim, R2R-CE, 4 GPUs', v: 46, k: 'base'},
      {l: 'Native UE 5.8.2, 8 x A800', v: 405, k: 'base'},
      {l: 'Isaac Sim 6.2 Hydra RTX, 1 x RTX 4090', v: 4847, k: 'base'},
      {l: 'SpatialRT, 61 houses resident, 8 x A800', v: 15723, k: 'us', tag: '341.8 x'},
      {l: 'SpatialRT, 3D urban flight, 8 x A800', v: 152694, k: 'us', tag: '377.0 x'},
      {l: 'SpatialRT, 1.1B VLA post-training, 8 x A800', v: 501579, k: 'us', tag: '397.7 x'},
      {l: 'SpatialRT, 48 x A800', v: 892700, s: '892.7K', k: 'us', tag: '97.4 % weak scaling'},
      {l: 'SpatialRT, 65,535 worlds on 1 x RTX 4090', v: 1007072, k: 'us', tag: '208 x Isaac Sim'},
      {l: 'SpatialRT, 61,440 camera streams', v: 1190000, s: '1.19M', k: 'us'},
    ],
    facts: [
      {n: '1,426.6 x', l: 'over Isaac Sim Hydra for X-NavDP diffusion RL: 136,950 FPS on eight A800s'},
      {n: '971.7K', l: 'FPS with 65,536 Go2 worlds on eight A800s, 8,192 per GPU'},
      {n: '24 x', l: 'less memory per GPU than 48 engine instances, at 378 x their frame rate'},
    ],
  },

  world: {
    eye: 'SpatialWorld',
    h: 'A metropolis you can train in.',
    lead: "SpatialRT ships with a living city, built to be walked, driven, flown and rearranged. Everything below was captured live in UE 5.8.2: the world the capsules are baked from. On the streets, the engine's own traffic and pedestrians are running.",
    facts: [
      {n: 17288, l: 'enterable two-story indoor venues'},
      {n: 6991, l: 'enterable buildings'},
      {n: 50202, l: 'automatic doors'},
      {n: '2.07M+', l: 'interactive rigid objects'},
      {n: 15408, l: 'layout variants of 661 designer templates'},
      {n: 3600, l: 'bilingual benchmark episodes'},
    ],
    robots: ['Wheeled: TurtleBot3', 'Quadruped: Unitree Go2', 'Humanoid: 29-DoF Unitree G1', 'Manipulators: Franka Panda, TidyBot + Panda', 'Aerial: 6-DoF UAVs'],
    tracks: [['Indoor R2R and two-story stairs', 900], ['Locomotion and grasp', 800], ['Street signage navigation', 600], ['3D aerial facade VLN', 500], ['Air-ground counterfactual search', 800]],
    zoo: 'Capsule Zoo: all 72 Matterport3D buildings of R2R-CE, InternScenes-Home, five skyscraper canyons, seven OpenFly districts.',
  },

  // Streets and interiors. The first number is the city's count of interiors, 17,288 (owner, 12-09: 「我们实际室内场景不止500个你再看看有
  // 1w7多个」); the wall only pictures interiors. The 528 pictures are their own set (the City Atlas wall): never write "528 of the
  // 17,288". The plan has one dot per indoor venue, not per door. All three numbers are the paper's.
  rooms: {
    eye: 'Streets and interiors',
    h: 'Walk off the street and through the door.',
    lead: 'SpatialWorld is a city-to-interior metropolis: streets, airspace and rooms are one connected world. Its 6,991 enterable buildings hold 17,288 two-story indoor venues behind 50,202 automatic doors, each door checked at 0.44 cm threshold clearance for humanoids, quadrupeds and wheeled bases.',
    modes: [
      {b: '17,288 interiors', n: 17288, l: 'enterable two-story interiors in one city. On the wall: interiors captured in Unreal Engine'},
      {b: '6,991 buildings', n: 6991, l: 'enterable two-story buildings. Every dot is one of their 17,288 indoor venues'},
      {b: 'Street to lobby', n: 50202, l: 'automatic doors. Street to lobby in one take, live UE 5.8.2'},
    ],
    note: 'Each picture is one interior. Point at a picture to bring it forward.',
  },

  rl: {
    eye: 'Reinforcement learning',
    h: 'Two days of training now fit in a lunch break.',
    lead: 'When frames are free, the learner never waits. Policies trained with the engine off are dropped into live UE 5.8.2 with no fine-tuning.',
    big: [
      {n: '69.7 min', l: 'R2R-CE on all 72 buildings. Habitat-Sim takes 48.0 hours.', tag: '41.3 x'},
      {n: '3.3 min', l: 'X-NavDP diffusion RL to its target success, against a 12.0-hour schedule.', tag: '140.9 x'},
      {n: '14.4 min', l: 'online post-training of the 1.1B AeroBrain-1B VLA, down from 46.4 min.', tag: '3.22 x'},
    ],
    zero: [
      ['Turbulent canyon flight, unseen', '93.8 %', 'arrival, 0.0 % collisions'],
      ['Frictional mug grasp, Panda', '75.0 %', 'learned in 6.4 min'],
      ['Street to lobby, Go2', '75.0 %', 'learned in 2.8 min'],
      ['R2R-CE, 11 of 11 unseen buildings', '28.4 %', 'success, 0.255 SPL'],
      ['AeroBrain-1B, unseen district', '80.0 %', 'up from 68.0 % after 10.8 min'],
      ['Seven districts, OpenVLN', '37.5 %', 'up from 4.2 %'],
    ],
    zeroH: 'Zero-shot into live Unreal Engine 5.8.2',
  },

  // The two calls are the paper's own, on an unmodified NVlabs/RoboLab project, on one A800. The two runs are the two RoboLab
  // rows of its single-GPU table: with the two lines, and the project's own cameras.
  code: {
    eye: 'Two lines',
    h: 'Keep your project. Add two lines.',
    lead: 'A stock NVlabs/RoboLab project keeps its task, its physics and its training code. One line takes the RTX cameras out, which frees 6 to 10 GiB of VRAM. One line attaches SpatialRT, and the pictures arrive where those cameras used to write them.',
    file: 'train.py',
    lines: [
      ['c', '# take the RTX cameras out of the config'],
      ['k', 'cams = strip_rtx_cameras_from_env_cfg(env_cfg)'],
      ['c', '# attach SpatialRT to the environment'],
      ['k', 'attach_spatialrt_to_robolab_env(env, extracted_cams=cams)'],
    ],
    pick: 'one A800, cameras by',
    runs: [
      {n: 'SpatialRT', c: '2,048 environments in a 20.2M-triangle mansion', v: '154,613 FPS',
        note: 'Cameras at 128 x 128, in 13.93 GiB. Rendering is 0.86 % of the step.'},
      {n: 'stock RTX', c: 'the same project, its own Hydra RTX cameras', v: '0 FPS',
        note: 'The compute-only driver of the card has no Vulkan, so the RTX cameras never start.'},
    ],
    note: 'RGB-D lands in env.scene.sensors[...].data.output. Nothing changes in rsl_rl or skrl.',
  },

  film: {
    eye: 'The film',
    h: 'Three minutes. The whole story.',
    lead: 'Narrated in English, with captions. Pictures marked CUDA were rendered by the SplitSpace operator with no engine process running. Pictures marked LIVE UE are Unreal Engine 5.8.2 in real time, with its own traffic and pedestrians. Numbers marked "measured" were measured for the film; every other number is from the paper.',
  },

  foot: {
    line: 'SpatialRT. Rendering as a tensor operation.',
  },
  // the bar at the top: pages of the site + community jump, then external icons
  nav: [['#updates', 'News · 动态'], ['docs/', 'Docs'], ['blog/', 'Blog'], ['#help', 'Community · 社区']],
};

export const CONCEPTS = [
  {id: 'keynote', n: 'A', zh: '发布会', en: 'Keynote', d: '黑场大字，滚动即变焦：从 8,192 路相机一路推到单路相机',
    ks: [['volt', '电光绿', '#c8ff3e'], ['ember', '余烬橙', '#ff6a2b'], ['abyss', '深海蓝', '#38d6ff'], ['titan', '钛金', '#e9dfc6']]},
  {id: 'operator', n: 'B', zh: '算子终端', en: 'Operator', d: '等宽字体的控制台：终端启动算子，画面按 16 x 16 的瓦片被光栅出来',
    ks: [['phosphor', '荧光绿', '#5dff8f'], ['amber', '琥珀', '#ffb347'], ['ice', '冰蓝', '#7fd4ff'], ['magenta', '品红', '#ff5fd2']]},
  {id: 'field', n: 'C', zh: '光场', en: 'Light Field', d: '探针星座和取样光线做主视觉，玻璃卡片浮在光场之上',
    ks: [['aurora', '极光', '#8f7bff'], ['solar', '日冕', '#ffc857'], ['emerald', '翡翠', '#3df5b0'], ['mono', '纯白', '#f2f4f8']]},
  {id: 'blueprint', n: 'D', zh: '蓝图', en: 'Blueprint', d: '工程制图：等轴测的胶囊立方体、尺寸标注、图号栏，浅色纸面',
    ks: [['cyan', '晒图蓝', '#1f4fd8'], ['navy', '蓝底白线', '#9fc2ff'], ['kraft', '牛皮纸', '#8f3512'], ['graphite', '石墨红', '#cf261c']]},
  {id: 'metro', n: 'E', zh: '城市电影', en: 'Metropolis', d: '满屏的城市运镜，宽银幕遮幅，章节像电影一样推进',
    ks: [['neon', '霓虹夜', '#35f0d0'], ['gold', '黄金时刻', '#ffb454'], ['noir', '黑白红', '#ff3b3b'], ['dawn', '破晓', '#ff8fb1']]},
  {id: 'bento', n: 'F', zh: '便当格', en: 'Bento', d: '一屏看全：每个格子都是活的，相机墙、开关对比、计数器同时在动',
    ks: [['lime', '石墨配绿', '#b9f53b'], ['porcelain', '瓷白配蓝', '#2450f0'], ['violet', '午夜紫', '#a88bff'], ['coral', '沙色珊瑚', '#bd311b']]},
];
