<!-- SpatialRT docs. Each page starts with a marker line: page id | title | name in the page list (optional).
     Measurements come only from the SpatialRT paper. After an edit, raise V in docs.js. -->

<!-- page: index | SpatialRT documentation | Home -->

<div class="hero"><span class="mark-slot"></span><h1 class="hero-t">Spatial<b>RT</b></h1><p class="hero-s">Photorealistic RGB-D for embodied AI, with physics and rendering decoupled. 65,535 worlds and a million frames per second on one GPU, and no graphics pipeline.</p><p class="hero-b"><a class="b pri" href="?p=quickstart">Quickstart</a><a class="b" href="?p=installation">Installation</a><a class="b" href="https://discord.gg/b6hfTtGtDU" target="_blank" rel="noopener">Discord</a><a class="b" href="?p=help">WeChat · 微信群</a><a class="b" href="../">Project site</a></p></div>

SpatialRT renders the cameras of robot and drone learning without a renderer. The part of a world that never moves is baked once into a **Scene Capsule**: 360-degree colour and metric depth at a set of probe points, plus an exact distance field. The part that moves (arms, objects, other agents) stays live geometry. Every step, one CUDA operator, **SplitSpace**, reads the capsule and the pose tensor your physics engine already holds, and writes RGB-D for every camera of every world straight into a PyTorch tensor.

There is no scene graph, no draw call and no graphics context. That is why it runs on data-centre GPUs without ray-tracing cores, beside any physics engine that can write poses into a tensor.

## Where to start

<div class="cards"><a class="card" href="?p=quickstart"><small>Start</small><b>Quickstart</b><span>Check your GPU, run the smoke test, render 4,096 worlds from Python.</span></a><a class="card" href="?p=adapters"><small>Simulators</small><b>Simulator adapters</b><span>Isaac Lab, RoboLab, MuJoCo, AirSim, OpenFlyV2 and Unreal Engine 5.8.2.</span></a><a class="card" href="?p=capsules"><small>Scenes</small><b>Scene Capsules</b><span>Bake a world once, from a mesh or a game engine, in seconds.</span></a><a class="card" href="?p=architecture"><small>Design</small><b>How SplitSpace works</b><span>Four CUDA kernels, a static world and a moving one, one depth test.</span></a></div>

## What you get

<div class="cols"><div><h4>Throughput</h4><ul><li>65,535 worlds on one GPU, 0.08 MiB each</li><li>1,007,072 FPS on one RTX 4090 at 80 x 80</li><li>208 x to 2,466 x the native engines on that card</li><li>892.7K FPS on 48 A800s at 97.4 % weak scaling</li><li>One copy of the static world, shared by every world on the GPU</li><li>2 to 6 s to bake a capsule</li></ul></div><div><h4>Reach</h4><ul><li>Two lines replace the RTX cameras of an Isaac Lab or RoboLab task</li><li>Adapters for MuJoCo, AirSim, OpenFlyV2 and Unreal Engine 5.8.2</li><li>N worlds with K cameras each in one launch, and agents see each other</li><li>Exact distance fields for collision, WorldMutator for changed worlds</li><li>Policies move zero-shot into the live UE 5.8.2 engine</li></ul></div></div>

## Learn more

- [The paper](https://arxiv.org/abs/2612.14607) on arXiv: *SpatialRT: Over 200x Acceleration for Photorealistic Embodied Simulation*.
- [The paper page](https://huggingface.co/papers/2612.14607) on Hugging Face.
- [The code](https://github.com/xkqin/SpatialRT) on GitHub, under Apache 2.0.
- [The project site](../): results, the city, the compatibility lists.
- [The blog](../blog/): how SplitSpace works, and what it does to training.

!!! note "Where the numbers come from"
    Every measurement on these pages is taken from the SpatialRT paper. Where the paper prints no number, the page says so.

## Citation {#citation}

If SpatialRT helps your research, please cite the paper:

```bibtex
@article{qin2026spatialrt,
  title   = {SpatialRT: Over 200x Acceleration for Photorealistic Embodied Simulation},
  author  = {Qin, Xukun and Zhang, Pingrui and Wang, Haotian and Gao, Xianqiang and You, Zhongrui and Liu, Junli and Qu, Delin and Bao, Jiacheng and Yang, Haoran and Li, Zhen and Wang, Dong and Wang, Zhigang and Zhao, Bin},
  journal = {arXiv preprint arXiv:2612.14607},
  year    = {2026}
}
```

<!-- page: installation | Installation -->

SpatialRT is a Python package with one CUDA library inside. It needs no graphics driver, no display server and no ray-tracing cores: CUDA and PyTorch are enough.

!!! info "Source code"
    The code is on GitHub at [xkqin/SpatialRT](https://github.com/xkqin/SpatialRT), under Apache 2.0. These pages describe release 0.1.0.

## Requirements

| Component | Requirement | Notes |
| :--- | :--- | :--- |
| GPU | NVIDIA, compute capability 8.0 or newer | Measured on A800 (`sm_80`) and RTX 4090 (`sm_89`). See [Supported hardware](?p=hardware). |
| Operating system | Linux | Every published number was measured on Linux. The Unreal Engine bridge needs `/dev/shm`. |
| Python | 3.10 or newer | The package lists 3.10, 3.11 and 3.12. |
| PyTorch | 2.1 or newer, a CUDA build | Frames are written straight into PyTorch tensors. |
| NumPy | 1.24 or newer | |
| CUDA toolkit | `nvcc` | Only to build the kernels, once per GPU type, or ahead of time. |

## Install from source

Clone the repository and install it from its root:

```bash
git clone https://github.com/xkqin/SpatialRT.git
cd SpatialRT
pip install -e .
```

Extras, one at a time or together:

```bash
pip install -e ".[mujoco]"               # MuJoCo adapter (mujoco>=3.1)
pip install -e ".[media]"                # Pillow, OpenCV (headless) and SciPy, for image and video tools
pip install -e ".[dev]"                  # pytest and ruff
pip install -e ".[mujoco,media,dev]"
```

## Check the install

```bash
spatialrt info                           # version, CUDA compiler, GPUs
spatialrt compile                        # build and cache the CUDA library for cuda:0
spatialrt smoke-test --num-envs 1024     # bake a demo capsule, render 1,024 worlds, print FPS
```

The [Quickstart](?p=quickstart) explains what the smoke test prints.

## How the kernels are built {#build}

The first time a GPU is used, SpatialRT compiles its CUDA source for that GPU with `nvcc -O3 -arch=sm_XX --use_fast_math` and keeps the library in `SPATIALRT_CACHE_DIR`. The file name carries the architecture and a hash of the source, so a new GPU type or a new source builds a new library and the old ones stay valid. Each process loads a copy staged in node-local temporary storage, so many jobs on a shared file system never wait on one file.

The loader looks in this order:

1. a prebuilt library in `spatialrt/_bin/`
2. a cached build in `SPATIALRT_CACHE_DIR`
3. `nvcc`, which builds one and fills the cache

## Build ahead of time

For compute nodes without `nvcc`, build once where it exists, for every GPU type you run on.

With CMake, which places the library in `spatialrt/_bin/`:

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release -DCMAKE_CUDA_ARCHITECTURES="80;86;89;90"
cmake --build build -j
cmake --install build --prefix .
pip install --no-build-isolation -e .
```

Or as a PyTorch extension:

```bash
export TORCH_CUDA_ARCH_LIST="8.0;8.6;8.9;9.0"
export SPATIALRT_BUILD_CUDA_EXT=1
pip install --no-build-isolation -e .
```

With a prebuilt library present, `nvcc` is never called at run time.

## Inside an Isaac Lab or RoboLab environment {#isaac-lab}

Isaac Sim pins its own PyTorch. Install SpatialRT into the same environment without replacing it:

```bash
conda activate isaaclab                  # or your RoboLab / Isaac Sim environment
pip install --no-deps -e /path/to/spatialrt
```

!!! warning "Launch with --headless only"
    Start the task with `--headless` and leave out `--enable_cameras`. SpatialRT renders the cameras, so the RTX renderer never has to start, and on GPUs without ray-tracing cores starting it is what fails.

## Docker

```bash
docker build -t spatialrt:latest -f docker/Dockerfile .
docker run --gpus all --ipc=host -it spatialrt:latest spatialrt smoke-test --num-envs 2048
```

The image starts from CUDA 12.4.1 on Ubuntu 22.04 and carries the library built for `sm_80`, `sm_86`, `sm_89` and `sm_90`.

## Troubleshooting

**`nvcc` is not found.** Set `CUDA_HOME` (for example `/usr/local/cuda`) or load your cluster's CUDA module, then run `spatialrt compile`. Or build ahead of time as above.

**PyTorch sees no GPU.** The installed PyTorch is a CPU build or does not match the driver. `import spatialrt` works on CPU-only machines, but rendering needs a CUDA build of PyTorch.

**`VK_ERROR_INCOMPATIBLE_DRIVER` or an RTX context error on A100, A800, H100 or H800.** Something asked the RTX renderer to start: `--enable_cameras` was passed, or a camera config is still in `env_cfg`. Call `strip_rtx_cameras_from_env_cfg(env_cfg)` before `gym.make(...)` and launch with `--headless` only. See [Two lines for Isaac Lab](?p=two-lines).

**"This scene capsule does not include a precomputed 3D-ESDF grid."** The capsule was baked without a distance field. Rendering works; clearance and collision queries need one. Mesh bakes include it by default; for Unreal Engine bakes pass `esdf_m` and `esdf_bounds_m`.

<!-- page: quickstart | Quickstart -->

Render your first batch of RGB-D frames. You need one NVIDIA GPU with compute capability 8.0 or newer, PyTorch with CUDA, and `nvcc` (see [Installation](?p=installation)). No scene files and no display: the demo bakes its own world.

## Check your setup

```bash
spatialrt info
spatialrt smoke-test --num-envs 1024
```

The smoke test bakes a demo arena capsule (16 probes and a distance field), adds two moving bodies, renders 1,024 worlds at 128 x 128 for 100 timed iterations after a warm-up, and prints the output shape, the frame rate, peak GPU memory and the clearance read from the distance field. The first run also builds the kernels for your GPU.

## Render from Python

```python title="first_frames.py"
import torch
from spatialrt import DynamicMeshRegistry, SplitSpaceCameraCfg, SplitSpaceSensor, build_demo_arena_capsule

N, dev = 4096, "cuda:0"                  # 4,096 worlds, one camera each

# 1. Bake the static world once: a 12 m x 12 m arena, 16 probes, colour, depth and a distance field
capsule = build_demo_arena_capsule("/tmp/demo_arena.npz", device=dev)

# 2. Register what moves (right-handed, meters)
meshes = DynamicMeshRegistry()
meshes.add_box_link((0.36, 0.36, 0.36), color_rgb=(0.95, 0.48, 0.12), name="target_cube")
meshes.add_cylinder_link(0.18, 0.45, color_rgb=(0.15, 0.75, 0.85), name="peer_robot")

# 3. One sensor for every world
cfg = SplitSpaceCameraCfg(capsule_path=capsule, width=128, height=128, fov_deg=78.0)
sensor = SplitSpaceSensor(cfg=cfg, num_envs=N, device=dev, dynamic_meshes=meshes)

# 4. Poses in (what your physics engine already holds), RGB-D out
cam_pos = torch.tensor([-1.2, 0.0, 0.42], device=dev).repeat(N, 1)       # [N, 3]
cam_quat = torch.tensor([1.0, 0.0, 0.0, 0.0], device=dev).repeat(N, 1)   # [N, 4], w first
links = torch.zeros((N, 2, 7), device=dev)                                # [N, L, 7]: x, y, z, qw, qx, qy, qz
links[:, 0, :3] = torch.tensor([1.0, 0.2, 0.18], device=dev)
links[:, 1, :3] = torch.tensor([1.5, -0.4, 0.25], device=dev)
links[:, :, 3] = 1.0

rgbd = sensor.render_from_isaac_states(cam_pos, cam_quat, dynamic_link_states_w=links)
print(rgbd.shape, rgbd.dtype)            # torch.Size([4096, 128, 128, 4]) torch.float16
clearance = sensor.query_esdf_clearance_m(cam_pos)   # meters to the nearest obstacle
```

The same steps, followed by a frame-rate sweep from 64 to 4,096 worlds:

```bash
python examples/quickstart.py
```

## What comes back

One FP16 tensor of shape `[N_cams, H, W, 4]` on the same GPU. Nothing is copied to the CPU.

| Channels | Content |
| :--- | :--- |
| 0 to 2 | colour (RGB) |
| 3 | depth in meters, clipped at `max_depth_m` |

The sensor also keeps the last frame in `sensor.data.output`, under `"rgb"`, `"distance_to_image_plane"` and `"rgbd"`, the names an Isaac Lab camera uses.

## Conventions

| Item | Convention |
| :--- | :--- |
| World | right-handed, meters, +Z up |
| Camera, `convention="ros"` (default) | +X forward, +Y left, +Z up |
| Camera, `convention="opengl"` | -Z forward, +X right, +Y up |
| Quaternions | `(w, x, y, z)` |
| Link poses | `[N_worlds, L, 7]`: position, then quaternion |
| Camera mounts | `[N_cams, 3]` and `[N_cams, 4]`, then `offset_pos` and `offset_quat_wxyz` from the config |
| Cameras | `N_cams = N_worlds x K`, with `K = cams_per_world` |

## Next

- Put it under your simulator: [Simulator adapters](?p=adapters)
- Bake your own world: [Scene Capsules](?p=capsules)
- Several agents per world: [Many agents, many cameras](?p=multi-agent)
- How the frame is made: [Architecture](?p=architecture)

<!-- page: two-lines | Two lines for Isaac Lab and RoboLab | Two lines for Isaac Lab -->

An Isaac Lab or RoboLab task keeps its physics, its rewards and its trainer. Two calls replace its RTX cameras with SplitSpace.

```python
import gymnasium as gym
from spatialrt import strip_rtx_cameras_from_env_cfg, attach_spatialrt_to_robolab_env

cams = strip_rtx_cameras_from_env_cfg(env_cfg)          # 1. before gym.make
env = gym.make(task_name, cfg=env_cfg)
rig = attach_spatialrt_to_robolab_env(env.unwrapped, cams, width=128, height=128)   # 2. after it

obs, info = env.reset()                                 # every env.step() now renders all cameras
```

Launch the task with `--headless` and without `--enable_cameras`.

## What the two calls do

**`strip_rtx_cameras_from_env_cfg(env_cfg)`** takes every RTX camera config (`CameraCfg`, `TiledCameraCfg`) out of the scene before it is built, sets the observation groups that read them (`image_obs`, `viewport_cam`) to `None`, clears their names from the recorder, and returns the removed camera settings by name.

The RTX renderer then never starts. In the paper this saves 6 to 10 GiB of GPU memory, skips the Vulkan display stack that fails with `VK_ERROR_INCOMPATIBLE_DRIVER` on headless A100, A800, H100 and H800 nodes, and avoids the crash of the Hydra scene-database plugin seen with Isaac Sim 4.5 and 5.1 on Linux driver R595 (595.99.02, CUDA 13.2) on an RTX 4090.

The same function is also importable as `strip_hydra_cameras_from_env_cfg`.

**`attach_spatialrt_to_robolab_env(env, cams, ...)`** reads the USD stage once, then:

1. extracts the robot links and rigid objects as meshes, with their materials
2. bakes a capsule of the static scene on the GPU (`bake_capsule_from_mesh_gpu`) and caches it, unless you pass `capsule_path`
3. creates one SplitSpace camera for each removed camera, with its mount and its intrinsics
4. hooks `env.step()`, so every step renders every camera

The frames land where the task expects them: `env.unwrapped.scene.sensors[name].data.output["rgb"]` and `["distance_to_image_plane"]`, and the colour images in `obs["image_obs"]`. Trainers such as rsl_rl and skrl need no change.

## Arguments

| Argument | Default | Meaning |
| :--- | :--- | :--- |
| `env` | | the unwrapped Isaac Lab environment |
| `extracted_cams` | `None` | what `strip_rtx_cameras_from_env_cfg` returned |
| `width`, `height` | `128` | image size of every camera |
| `capsule_path` | `None` | use this capsule instead of baking one |
| `cache_dir` | `None` | where baked capsules are kept; by default `spatialrt_robolab_capsules` in the system temp folder |
| `robot_name` | `"robot"` | the articulation that carries the cameras |
| `max_dynamic_tris` | `None` | triangle budget for moving meshes: 48,000 when width or height is 320 or more, or with 32 environments or fewer, else 5,600 |
| `hook_env_step` | `True` | render inside `env.step()`; with `False`, call `rig.render_all()` yourself |

## Isaac Lab versions

| Isaac Lab | Isaac Sim | Physics | Quaternion order |
| :--- | :--- | :--- | :--- |
| 2.2, 2.3 | 4.5 to 5.1 | PhysX | wxyz |
| 3.0 | 6.2 | Newton / Warp | xyzw |

The adapter detects which one it is attached to and converts.

## Measured on RoboLab

The paper attaches these two lines to an unmodified NVlabs/RoboLab project inside a 20.2M-triangle Unreal Engine 5.8.2 mansion, on one A800.

| Cameras by | Environments | Resolution | FPS | GPU memory | Rendering, share of the step |
| :--- | ---: | :--- | ---: | ---: | ---: |
| native RTX (Hydra) | 0 | 128 x 128 | 0 | | no Vulkan driver on the compute-only card |
| SpatialRT, two lines | 2,048 | 128 x 128 | 154,613 | 13.93 GiB | 0.86 % |

On an RTX 4090, where the RTX cameras do run, Isaac Sim 6.2 with Hydra RTX reaches 4,847 FPS inside a Matterport3D house and spends 96.8 % of the step rendering.

Policies trained on these cameras go to the live engine unchanged: in the paper, a frictional mug grasp learned across 8,192 GPU-PhysX 5 worlds in 6.4 min succeeds 75.0 % of the time in live UE 5.8.2, with no virtual grip welds.

## Your own observation term

To keep full control, put a sensor in a manager-based observation term:

```python
from spatialrt import SplitSpaceCameraCfg, SplitSpaceSensor

def spatialrt_rgbd(env, capsule_path: str, width: int = 64, height: int = 64):
    if not hasattr(env, "_srt_cam"):
        cfg = SplitSpaceCameraCfg(capsule_path=capsule_path, width=width, height=height, offset_pos=(0.28, 0.0, 0.12))
        env._srt_cam = SplitSpaceSensor(cfg=cfg, num_envs=env.num_envs, device=env.device)
    root = env.scene["robot"].data.root_state_w
    rgbd = env._srt_cam.render_from_isaac_states(
        base_pos_w=root[:, 0:3],
        base_quat_wxyz=root[:, 3:7],
        env_origins=env.scene.env_origins,
    )
    return rgbd.float().permute(0, 3, 1, 2).contiguous()   # [N, 4, H, W]
```

and register it with `ObservationTermCfg(func=spatialrt_rgbd, params={"capsule_path": "scene.npz"})`.

<!-- page: adapters | Simulator adapters -->

Each step SplitSpace needs two things from a simulator: where the cameras are, and where every moving link is. Physics stays in the simulator you already use.

| Simulator | Entry point |
| :--- | :--- |
| Isaac Lab 2.2, 2.3 and 3.0, RoboLab | `attach_spatialrt_to_robolab_env`, see [Two lines for Isaac Lab](?p=two-lines) |
| MuJoCo and MJX | `attach_spatialrt_to_mujoco` |
| AirSim quadrotors | `AirSimBatchedQuadrotorEnv` |
| OpenFlyV2 | `OpenFlyV2SplitSpaceAdapter` |
| Unreal Engine 5.8.2 | `bake_capsule_from_ue5`, `SpatialRTUEDaemon` |
| Any engine with link poses in a tensor | `SplitSpaceSensor` |

## MuJoCo

```python
import mujoco
from spatialrt import attach_spatialrt_to_mujoco, build_demo_arena_capsule

model = mujoco.MjModel.from_xml_path("franka_tabletop.xml")
datas = [mujoco.MjData(model) for _ in range(256)]
for d in datas:
    mujoco.mj_forward(model, d)

bridge = attach_spatialrt_to_mujoco(
    model,
    capsule_path=build_demo_arena_capsule("/tmp/mujoco_arena.npz"),
    num_envs=256, width=128, height=128,
    mount_body_name="hand", offset_pos=(0.04, 0.0, 0.06),
)
rgbd = bridge.render_mjdata_batch(datas)  # [256, 128, 128, 4] FP16
```

The adapter turns the mesh, box, cylinder, capsule and sphere geoms of the model into moving meshes (`extract_mujoco_dynamic_meshes`). `render_mjdata_batch` takes one `MjData`, a list of them, or `(xpos, xquat)` arrays, so MJX state fits as well. No EGL or OpenGL context is created.

For comparison, MuJoCo's own EGL renderer gives 1,419 FPS on an A800 (64 worlds, 1.42 GiB) and 2,181 FPS on an RTX 4090 (32 worlds, 1.16 GiB), both at 128 x 128, with more than 93 % of the time spent in serial EGL framebuffers. The paper attaches SplitSpace to MuJoCo in two lines and prints no frame rate for the pair.

## AirSim quadrotors

```python
import torch
from spatialrt import AirSimBatchedQuadrotorEnv

env = AirSimBatchedQuadrotorEnv(capsule_path="canyon.npz", num_envs=512, num_agents_per_world=4, width=128, height=128)
rgbd = env.reset()                        # [2048, 128, 128, 4]: 512 worlds x 4 drones
cmd = torch.zeros((512, 4, 4), device="cuda:0")
cmd[..., 0] = 2.0                         # channels: vx, vy, vz, yaw rate; here 2 m/s forward
rgbd, collided, info = env.step(cmd)
```

The flight model runs in PyTorch on the GPU: cascade attitude and rate control, quadratic drag, gusts, rotor downwash between the drones of one world, and a swept collision check against the capsule's distance field. All drones of a world are rendered in one launch and see each other.

| `AirSimQuadrotorCfg` field | Default |
| :--- | :--- |
| `mass_kg` | 1.45 |
| `max_thrust_n` | 34.0 |
| `drag_coeff_xy`, `drag_coeff_z` | 0.18, 0.28 |
| `agent_radius_m` | 0.30 |
| `control_dt_s`, `physics_substeps` | 0.05, 4 |
| `gust_std_mps2` | 0.35 |

In the paper, collision and downwash between drones take under 0.05 ms, four-drone worlds advance at 40K to 51K world steps per second on one A800, and hover tracking stays at the centimetre level in 5.5 m/s gusts.

## OpenFlyV2

```python
import torch
from spatialrt import OpenFlyV2SplitSpaceAdapter

dev, n = "cuda:0", 256
adapter = OpenFlyV2SplitSpaceAdapter(capsule_path="district.npz", num_envs=n)
obs = adapter.reset(
    start_pos_m=torch.tensor([0.0, 0.0, 1.5], device=dev).repeat(n, 1),
    start_yaw_rad=torch.zeros(n, device=dev),
    goal_pos_m=torch.tensor([4.0, 1.0, 1.5], device=dev).repeat(n, 1),
)
step = torch.tensor([0.5, 0.0, 0.0, 0.0], device=dev).repeat(n, 1)   # dx forward, dy left, dz up, dyaw
obs, reward, done, metrics = adapter.step(step)
```

Actions are steps in the body frame. Collision is a swept check against the distance field, and the reward is shaped by it.

| `OpenFlyV2ProtocolCfg` field | Default |
| :--- | :--- |
| `success_radius_m` | 25.0 |
| `collision_radius_m` | 0.65 |
| `max_episode_steps` | 120 |
| `width`, `height` | 224, 224 |
| `fov_deg` | 90.0 |

In the paper, online post-training of the 1.10B AeroBrain-1B model on eight A800s runs at 501,579 FPS in 3.48 GiB per GPU: environment time falls from 1,709.9 s to 4.3 s (397.7 x), and the whole run from 46.4 min to 14.4 min (3.22 x).

## Unreal Engine 5.8.2

Unreal Engine is used twice: to bake capsules, and to test trained policies in the live engine.

```python
import numpy as np
from spatialrt import SpatialRTUEDaemon, bake_capsule_from_ue5

daemon = SpatialRTUEDaemon(worker_id=0, gpu_slot=0, ue_binary="/path/to/PackagedGame")
daemon.launch_process()
daemon.wait_ready()

probes_m = np.array([[0.0, 0.0, 1.5], [2.5, 0.0, 1.5], [0.0, 2.5, 1.5]], dtype=np.float32)
bake_capsule_from_ue5(daemon, probes_m, out_capsule_path="room.npz", face_res=256)
daemon.close()
```

For live tests, `RLBatchShmClient` trades frames and actions with the running engine through `/dev/shm`; the engine side is the plugin in `csrc/ue5_plugin/`. A full loop is in `examples/simulators/ue5_zero_shot_eval.py`, and the settings are in [Environment variables](?p=env).

In the paper a persistent engine process resets in 0.12 s. Navigation runs against the engine's own Chaos collision on its full meshes; manipulation runs a local 500 Hz GPU-PhysX 5 or MuJoCo co-simulation around the robot. SpatialRT is switched off for these tests: every picture comes from the engine.

## Any other engine

Register the moving links once, then hand over poses every step:

```python
from spatialrt import SplitSpaceCameraCfg, SplitSpaceSensor, load_urdf_dynamic_links

meshes = load_urdf_dynamic_links("my_robot.urdf", body_names_order=link_names)   # the order of your pose tensor
cfg = SplitSpaceCameraCfg(capsule_path="scene.npz", width=128, height=128)
sensor = SplitSpaceSensor(cfg=cfg, num_envs=4096, device="cuda:0", dynamic_meshes=meshes)

rgbd = sensor.render_from_isaac_states(  # every step; float32 tensors on the GPU
    base_pos_w=mount_pos,                # [4096, 3]
    base_quat_wxyz=mount_quat,           # [4096, 4]
    dynamic_link_states_w=link_poses,    # [4096, L, 7]
)
```

Nothing else is read from the engine. A solver that writes the pose of every link into one `[N, L, 7]` tensor per step is enough.

<!-- page: multi-agent | Many agents, many cameras | Many agents and cameras -->

One sensor renders N worlds with K cameras each, in one launch. Camera `b` belongs to world `b // K`. Camera poses are given per camera, link poses per world, and every camera sees every moving body of its world, the other agents included.

```python
cfg = SplitSpaceCameraCfg(capsule_path="street.npz", width=128, height=128, cams_per_world=4)
sensor = SplitSpaceSensor(cfg=cfg, num_envs=1024 * 4, device="cuda:0", dynamic_meshes=meshes)

rgbd = sensor.render_from_isaac_states(
    base_pos_w=cam_pos,                  # [4096, 3]: camera b is in world b // 4
    base_quat_wxyz=cam_quat,             # [4096, 4]
    dynamic_link_states_w=links,         # [1024, L, 7]: one set of poses per world
)                                        # [4096, 128, 128, 4]
```

`num_envs` counts cameras: `N_worlds x K`.

## How agents see each other

The agents of a world are moving meshes like any other link. Static depth from the capsule and moving depth from the meshes meet in one test per pixel, `Z = min(Z_static, Z_moving)`, so a drone in front of a wall hides the wall and a drone behind a pillar is hidden by it.

On the physics side, the agents of one world share a collision group and worlds never touch each other.

## Camera rigs

Monocular, stereo with a 12 cm baseline, and four cameras for a 360-degree view are all the same call with a different `cams_per_world` and different mount offsets.

## Measured

| Setup | GPUs | FPS | GPU memory |
| :--- | :--- | ---: | ---: |
| AirSim, 4 drones per world | 1 A800 | 204,544 | 1.41 GiB |

The AirSim worlds advance at 40K to 51K world steps per second. In the paper's cluster runs, 61,440 multi-camera views stream at 1.19M FPS.

## Sharing one capsule

Several sensors on one GPU can read one copy of the static world:

```python
shared = sensor_a.export_shared_tensors()
sensor_b = SplitSpaceSensor(cfg=cfg_b, num_envs=2048, device="cuda:0", shared_scene_tensors=shared)
```

<!-- page: capsules | Scene Capsules -->

A Scene Capsule is the static part of a world, baked once: 360-degree colour and metric depth at a set of probe points, and an optional distance field. One read-only copy sits in GPU memory and every world on that GPU reads it, so static memory does not grow with the number of worlds.

## Format

A capsule is one `.npz` file.

| Key | Shape and type | Content |
| :--- | :--- | :--- |
| `probes_pos_m` | `[P, 3]` float32 | probe positions, right-handed, meters |
| `probes_rgb_u8` | `[P, 6, S, S, 3]` uint8 | six 90-degree cube faces per probe, sRGB, in the order +X, -X, +Y, -Y, +Z, -Z |
| `probes_rad_cm` | `[P, 6, S, S]` float32 | radial (Euclidean) depth of every texel, centimeters |
| `esdf_m` | `[Nx, Ny, Nz]` float32, optional | exact distance to the nearest obstacle, meters |
| `esdf_bounds_m` | `[6]` float32, optional | `xmin, xmax, ymin, ymax, zmin, zmax` of that grid |

The loader also accepts `probes_pos_cm` (left-handed centimeters) and `probes_rad_m`.

## Bake from a mesh

On any NVIDIA GPU, with no ray-tracing cores needed:

```python
import numpy as np
from spatialrt import bake_capsule_from_mesh_gpu, load_obj_or_stl_mesh

verts_m, tris = load_obj_or_stl_mesh("warehouse.obj")
probes_m = np.array([[x, y, 1.4] for x in range(0, 12, 3) for y in range(0, 12, 3)], dtype=np.float32)

bake_capsule_from_mesh_gpu(verts_m, tris, probes_m, "warehouse.npz")
```

| Argument | Default | Meaning |
| :--- | :--- | :--- |
| `tri_colors_rgb` | `None` | one colour per triangle |
| `face_res` | `160` | cube-face size `S` in pixels |
| `esdf_res_m` | `0.10` | voxel size of the distance field |
| `cast_sun_shadows` | `True` | ray-traced sun shadows in the bake |
| `device` | `"cuda:0"` | the GPU that bakes |

In the paper this headless baker turns URDF, OBJ or procedural meshes into six-face sRGB-D probes and a signed distance field in 2 to 6 s on an A800.

`build_demo_arena_capsule(path)` bakes a ready-made test world: a 12 m x 12 m arena with pillars, stairs and walls, 16 probes, `face_res=256` and a 0.12 m distance-field grid.

## Bake from Unreal Engine

`bake_capsule_from_ue5(daemon, probes_m, out_capsule_path, face_res=256, exposure_bias=-2.25)` captures the six faces of every probe from a running engine, with the engine's own geometry and lighting, and can store a distance field passed in as `esdf_m` and `esdf_bounds_m`. See [Unreal Engine 5.8.2](?p=adapters#unreal-engine-582).

## Other sources

Anything that can give colour and metric depth at a point can become a capsule. The paper names Isaac and RoboLab USD stages, Unity and CARLA maps, CAD assets and 3D LiDAR-RGB scans as sources, with the same 2 to 6 s bake, and prints no benchmark for them.

## Inspect a capsule

```bash
spatialrt inspect /tmp/demo_arena.npz
```

For the demo arena of the [Quickstart](?p=quickstart) this prints:

```json title="Output"
{
  "path": "/tmp/demo_arena.npz",
  "num_probes": 16,
  "face_res": 256,
  "has_esdf": true,
  "esdf_shape": [
    113,
    113,
    30
  ],
  "esdf_bounds_m": [
    -6.7,
    6.7,
    -6.7,
    6.7,
    -0.6,
    2.9
  ],
  "vram_footprint_mib": 43.46
}
```

In Python, `SceneCapsule.load(path).summary()` returns the same fields.

## How good is the picture

| Test in the paper | Result |
| :--- | :--- |
| 80 doorway turns in 5 houses, away from the probes | 38.23 dB PSNR, 0.9682 SSIM |
| Per house | 28.82 to 48.11 dB, no floaters |
| Kilometre-scale banked flight corridors | metric depth error 0.357 m |
| 63 baked OpenFlyV2 city corridors | 25.55 dB, 0.854 SSIM |
| Distance field against the engine's collision, 50,000 swept queries | 99.69 % (2 cm grid), 99.77 % (25 cm grid) |

<!-- page: spatial | Distance fields and collision -->

A capsule with a distance field answers geometric questions on the GPU, for thousands of worlds at once: how far is the nearest obstacle, which way is out, and did this step pass through a wall.

## ESDFCollider

```python
import torch
from spatialrt import ESDFCollider, SceneCapsule

cap = SceneCapsule.load("warehouse.npz")
col = ESDFCollider(cap.esdf_m, cap.esdf_bounds_m, device="cuda:0")

pts = torch.rand((4096, 3), device="cuda:0") * 10.0
clearance = col.query_clearance_m(pts)                   # [4096] meters
dist, normal = col.query_gradient(pts, eps_m=0.05)       # clearance and the unit direction away from the obstacle

p0, p1 = pts, pts + torch.tensor([0.5, 0.0, 0.0], device="cuda:0")
hit, min_clear = col.check_swept_segment_collision(p0, p1, agent_radius_m=0.25, num_substeps=8)
```

| Method | Returns |
| :--- | :--- |
| `query_clearance_m(points_w, env_origins=None)` | trilinear distance to the nearest obstacle, `[N]` |
| `query_gradient(points_w, env_origins=None, eps_m=0.05)` | `(clearance, unit normal)` |
| `check_swept_segment_collision(p_start_w, p_end_w, agent_radius_m=0.25, num_substeps=8, env_origins=None)` | `(collided [N], min_clearance [N])` |

`env_origins` shifts each world into the capsule's frame when worlds are laid out side by side. A sensor built on a capsule with a distance field offers the same query as `sensor.query_esdf_clearance_m(points_w)`.

## Resolution

The paper uses a 2 cm grid indoors and a 25 cm 3D grid for flight. Against Unreal Engine 5.8.2 Chaos, 50,000 swept collision queries agree 99.69 % with the 2 cm field and 99.77 % with the 25 cm one.

## Benchmark

```bash
python benchmarks/benchmark_esdf_ray.py
```

times a swept collision check of 50,000 rays.

<!-- page: spatialworld | SpatialWorld -->

SpatialWorld is the city the paper builds and trains in: an Unreal Engine 5.8.2 metropolis where streets, airspace and the rooms behind the doors are one connected world, in one coordinate frame. Agents pick things up indoors, walk through doors and up stairs, drive the streets and fly between the towers without a scene switch.

!!! info "What ships with 0.1.0"
    The first code release carries the tools that build and use worlds: bakers, adapters, WorldMutator. The city, its baked capsules and the benchmark episodes are not in this package.

## How it is built

1. **Templates.** 3D artists author 661 modular two-story interior templates across 15 commercial programmes (banks, retail boutiques, hotels, offices, cafes, clinics), with traversable stairs and six kinds of automatic door, checked at 0.44 cm threshold clearance for humanoids, quadrupeds and wheeled bases.
2. **Variants.** The approved templates expand into 15,408 floorplan, material and lighting variants, filled from 446 convex-hull object types in 28 categories. People check that sightlines are clear and that every object rests on its surface.
3. **Placement.** An agent aligns storefront signage with the footprints of 6,991 buildings and cuts 50,202 enterable portals into 17,288 two-story venues, which hold 2,069,744 interactive rigid objects checked under 500 Hz contact simulation.
4. **Editing.** WorldMutator adds roadblocks, locks doors and swaps fixtures at run time in 57 to 84.5 ms, and rolls every change back.

## Census

| Item | Count |
| :--- | ---: |
| Designer templates | 661 |
| Layout variants | 15,408 |
| Enterable two-story buildings | 6,991 |
| Indoor venues | 17,288 |
| Automatic doors | 50,202 |
| Tabletop items, settled by physics | 362,265 |
| Shelf products, 446 mesh types in 28 categories | 1,707,479 |
| Interactive rigid objects in total | 2,069,744 |

## Robots

TurtleBot3, Unitree Go2, Unitree G1 with 29 degrees of freedom, a 9-DoF Panda, a 12-DoF TidyBot with a Panda arm and wrist RGB-D cameras, and 6-DoF AirSim quadrotors. URDF and MJCF import takes 0.14 to 0.39 s, the G1 walks at 500 Hz, and a persistent live engine resets in 0.12 s.

## Capsule Zoo

Capsules from other sources, used in the paper:

| Set | Contents |
| :--- | :--- |
| Matterport3D | all 72 R2R-CE buildings (61 for training, 11 unseen), 20.24M triangles, 46 of them with 2 to 4 floors; 10,287 probes baked at 2.18 s per house into 2.06 GiB on disk; the 61 training houses fit together in 14.55 GiB per GPU |
| InternScenes-Home | homes |
| Canyons | 5 canyons, over 4.0 km unseen |
| OpenFly and OpenFlyV2 | 7 districts, 282 trajectories, an east-west split of at least 2.19 km |

<!-- page: mutator | WorldMutator -->

WorldMutator changes a world between episodes (an obstacle on the path, a locked door, a moved table) and puts it back exactly. With no backend it records the changes and turns spawned obstacles into moving meshes for SplitSpace; with a running Unreal Engine daemon as backend, the same calls edit the live engine.

```python
from spatialrt import DynamicMeshRegistry, WorldMutator

mut = WorldMutator()                     # or WorldMutator(backend=daemon) for the live engine
mut.spawn_obstacle("crate", pos_m=(2.0, 0.5, 0.0))
mut.spawn_obstacle("traffic_cone", pos_m=(3.1, -0.4, 0.0), scale=(1.2, 1.2, 1.2))
mut.set_door_state("lobby_door_03", mode="locked")

meshes = DynamicMeshRegistry()
poses = mut.register_into_dynamic_meshes(meshes)   # one [7] pose per obstacle, for the pose tensor

mut.rollback()                           # back to the canonical world
```

## Calls

| Call | What it changes |
| :--- | :--- |
| `spawn_obstacle(kind, pos_m, quat_wxyz=(1, 0, 0, 0), scale=(1, 1, 1), physics_mode="static", mass_kg=10.0, color_rgb=None)` | adds a `crate`, `road_barrier`, `fence` or `traffic_cone`; `physics_mode` is `"static"` or `"dynamic"` |
| `set_door_state(door_id, mode="closed")` | `mode` is one of `open`, `closed`, `locked`, `auto` |
| `mutate_furniture(site_id, target_id, pose=None, color_rgb=None, scale=None, hidden=None)` | moves, recolours, rescales or hides an object; `target_id` reads `<site_id>/<group>/<index>`, `pose` is `{"p": ..., "q": ...}` |
| `register_into_dynamic_meshes(registry)` | puts the spawned obstacles into a `DynamicMeshRegistry` and returns their poses |
| `rollback()` | removes every change |

## Measured

In the paper an obstacle edit with reset takes 57 to 84.5 ms, and the rollback is 99.9982 % exact.

<!-- page: bench | SpatialWorld-Bench -->

SpatialWorld-Bench is the task suite of SpatialWorld: 3,600 bilingual episodes in five tracks, from indoor navigation and grasping to air-ground search.

!!! info "Not in 0.1.0"
    The episode files are not part of the first code release.

## Tracks

| Track | Episodes | Train | Val-Seen | Val-Unseen | Test-District |
| :--- | ---: | ---: | ---: | ---: | ---: |
| T1: Indoor R2R and two-story stairs | 900 | 540 | 110 | 120 | 130 |
| T2: Continuous locomotion and grasp | 800 | 480 | 100 | 105 | 115 |
| T3: Street signage navigation and detour | 600 | 360 | 75 | 80 | 85 |
| T4: 3D aerial facade VLN and gust hover | 500 | 300 | 65 | 65 | 70 |
| T5: Air-ground counterfactual search | 800 | 480 | 90 | 110 | 120 |
| Total | 3,600 | 2,160 | 440 | 480 | 520 |

## Splits

The city is cut four ways: `Train`, `Val-Seen`, `Val-Unseen-Layout`, and `Test-Unseen-District`, a district kept apart from the training area by a spatial buffer. No building, room template or instruction prompt appears both in training and in evaluation.

## Metrics

Success rate (SR), success weighted by path length (SPL), oracle success rate (OSR), navigation error (NE) and collisions.

<!-- page: hardware | Supported hardware -->

<span class="st m">measured</span> numbers the paper prints. <span class="st s">supported</span> named in the paper, no benchmark printed. <span class="st o">wanted</span> not there yet, yours to add.

## GPUs

SpatialRT runs on NVIDIA GPUs today, with or without ray-tracing cores. The kernels are plain compute code, so the design reaches further: any GPU with a compute backend can run them once they are ported. See [Porting to another GPU](?p=porting).

| GPU | Status | Notes |
| :--- | :--- | :--- |
| NVIDIA A800 80 GB (`sm_80`) | <span class="st m">measured</span> | 65,535 worlds on one card: 543,764 FPS at 80 x 80 with a static scene and distance field (11.52 GiB), 220,075 FPS at 128 x 128 with 11 moving robot links (28.60 GiB); 892.7K FPS on 48 cards at 97.4 % weak scaling |
| NVIDIA RTX 4090 24 GB (`sm_89`) | <span class="st m">measured</span> | 1,007,072 FPS at 80 x 80 with 65,535 worlds, static scene, in 5.02 GiB; 405,913 FPS at 128 x 128 with 8,192 worlds and 11 moving links, in 3.84 GiB |
| Huawei Ascend 910B2 64 GB (`dav-c220-vec`) | <span class="st m">measured</span> | standalone pure-AscendC backend ([`ascend_npu/`](https://github.com/xkqin/SpatialRT/tree/main/ascend_npu), CANN 8.5.2, 48 AIV vector cores, 0 TMU / 0 RT): 2,050,669 FPS Mode-A static (87.55 dB PSNR vs A800), 21,531 FPS Mode-B 360 LightField + 12-link robot + shadow across 65,535 worlds (62.96 dB), plus 1080p SSAA & 720p S=1024 Ultra-HD rendering. See the [Ascend NPU blog](../blog/ascend-npu/) |
| NVIDIA A100, H100, H800 | <span class="st s">supported</span> | headless data-centre cards, named in the paper where the two-line adapter skips the Vulkan display stack that fails on them; no numbers printed |
| AMD (ROCm, HIP) | <span class="st o">wanted</span> | no port yet |
| Intel (oneAPI, SYCL) | <span class="st o">wanted</span> | no port yet |
| Apple silicon (Metal) | <span class="st o">wanted</span> | no port yet |
| More China-made GPUs and AI chips | <span class="st o">wanted</span> | Huawei Ascend 910B/910C is now live in `ascend_npu/`; Hygon DCU, Cambricon MLU, Moore Threads, MetaX, Biren, Iluvatar CoreX, Enflame, Baidu Kunlun, Sophgo remain open slots |

Release builds target `sm_80`, `sm_86`, `sm_89` and `sm_90`, and the JIT path builds for whatever NVIDIA GPU it finds. Only the A800 and the RTX 4090 have published numbers.

## Environments

| Environment | Status | Notes |
| :--- | :--- | :--- |
| Unreal Engine 5.8.2 | <span class="st m">measured</span> | 152,694 FPS against 405 for eight full-city engine instances on eight A800s, 377.0 x; 378 x on 48 A800s |
| OpenFlyV2 | <span class="st m">measured</span> | 501,579 FPS on eight A800s during AeroBrain-1B post-training, 3.48 GiB per GPU, 397.7 x |
| RoboLab (stock project, two lines) | <span class="st m">measured</span> | 154,613 FPS on one A800 with 2,048 environments; rendering is 0.86 % of the step |
| Isaac Lab 2.2 and 3.0 | <span class="st m">measured</span> | RoboLab tasks run on Isaac Lab 2.2 and 3.0: the RoboLab row above is this pairing |
| Matterport3D scans | <span class="st m">measured</span> | 15,723 FPS on eight A800s with all 61 training houses resident, 341.8 x over Habitat-Sim |
| Meshes and terrain (`.obj`, `.urdf`, procedural) | <span class="st m">measured</span> | 2 to 6 s to bake on an A800 with the headless CUDA baker |
| MuJoCo | <span class="st s">supported</span> | attached in two lines, no frame rate printed for the pair |
| Unity, CARLA, USD stages, CAD assets, LiDAR-RGB scans | <span class="st s">supported</span> | named as capsule sources, no benchmark printed |
| Your environment | <span class="st o">wanted</span> | anything that can give colour and metric depth once |

## Physics engines

| Physics | Status | Notes |
| :--- | :--- | :--- |
| GPU-PhysX 5 | <span class="st m">measured</span> | 136,622 FPS with 8,192 Panda worlds learning a frictional grasp in 6.4 min |
| MuJoCo 3.12 | <span class="st m">measured</span> | a 9-DoF Panda grasp ends within 2.90 mm of GPU-PhysX 5 |
| Unreal Chaos | <span class="st m">measured</span> | 99.69 % and 99.77 % agreement with the distance fields over 50,000 swept queries |
| AirSim flight model | <span class="st m">measured</span> | 40K to 51K four-drone world steps per second on one A800; centimetre-level hover tracking in 5.5 m/s gusts |
| Your engine | <span class="st o">wanted</span> | anything that writes link poses into an `[N, L, 7]` tensor |

## Software

Linux; Python 3.10 or newer; PyTorch 2.1 or newer with CUDA; NumPy 1.24 or newer; the CUDA toolkit to build the kernels.

<!-- page: performance | Performance -->

All numbers on this page are from the SpatialRT paper. To measure your own machine, see the end of the page.

## One GPU

| GPU | Scene | Resolution | Worlds | FPS | GPU memory | Per world |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| RTX 4090 | static, with distance field | 80 x 80 | 65,535 | 1,007,072 | 5.02 GiB | 0.08 MiB |
| RTX 4090 | + 11 moving robot links | 128 x 128 | 8,192 | 405,913 | 3.84 GiB | 0.48 MiB |
| A800 | static, with distance field | 80 x 80 | 65,535 | 543,764 | 11.52 GiB | 0.18 MiB |
| A800 | + 11 moving robot links | 128 x 128 | 65,535 | 220,075 | 28.60 GiB | 0.45 MiB |
| A800 | + 11 moving robot links | 256 x 256 | 40,960 | 56,716 | 70.53 GiB | |
| A800 | RoboLab, two lines, live physics | 128 x 128 | 2,048 | 154,613 | 13.93 GiB | |

With a static scene, rendering costs 0.99 ms per 1,000 views on the RTX 4090 and 1.84 ms on the A800.

## Against the native engines

The same RTX 4090, at 128 x 128 unless noted. Rows marked with a star are published records.

| Simulator | Worlds | Per world | FPS |
| :--- | ---: | ---: | ---: |
| Unreal Engine 5.8.2, Matterport3D house | 16 | 42.1 MiB | 408 |
| MuJoCo with EGL | 32 | 37.1 MiB | 2,181 |
| Isaac Sim 6.2, Hydra RTX, Matterport3D house | 1,024 | 10.5 MiB | 4,847 |
| Habitat-Sim | 4 | 161.3 MiB | 7,552 |
| ManiSkill3 (star) | 1,024 | 5.80 MiB | 30,000 |
| Isaac Lab, Cartpole, 80 x 80 (star) | 1,024 | 16.7 MiB | 50,000 |
| SplatSim | 1,024 | 24.0 MiB | 100,000 |
| **SpatialRT, 11 moving robot links** | **8,192** | **0.48 MiB** | **405,913** |
| **SpatialRT, static, 80 x 80** | **65,535** | **0.08 MiB** | **1,007,072** |

With robot links, SpatialRT is 83.7 x Isaac Sim, 186 x MuJoCo and 995 x Unreal Engine on this card. With a static scene it is 208 x, 462 x and 2,466 x. Isaac Sim spends 96.8 % of its step rendering here.

## Many GPUs

Eight A800s in one node, against each workload's own upstream simulator.

| Workload | Simulator | Memory per GPU | Node FPS | Simulation speed-up | Training speed-up |
| :--- | :--- | ---: | ---: | ---: | ---: |
| OpenFlyV2, AeroBrain-1B (1.10B) | native UE 5.8.2 | 18.40 GiB | 1,261 | 1.0 x | 1.0 x (46.4 min) |
| | SpatialRT | 3.48 GiB | 501,579 | 397.7 x | 3.22 x (14.4 min) |
| 3D urban flight, Flow-GRPO | native UE 5.8.2 | 18.40 GiB | 405 | 1.0 x | 1.0 x (340 SPS) |
| | SpatialRT | 0.76 GiB | 152,694 | 377.0 x | 70.9 x (24,107 SPS) |
| Diffusion navigation RL, X-NavDP | Isaac Sim Hydra, 8 RTX GPUs | 16.80 GiB | 96 | 1.0 x | 1.0 x (35.5 SPS, 12.0 h) |
| | SpatialRT | 1.15 GiB | 136,950 | 1,426.6 x | 140.9 x (5,002 SPS, 3.3 min) |
| R2R-CE, all 72 buildings | Habitat-Sim, 4 GPUs | scene switching | 46 | 1.0 x | 1.0 x (48.0 h) |
| | SpatialRT | 14.55 GiB | 15,723 | 341.8 x | 41.3 x (69.7 min) |

Across six nodes, 48 A800s reach 892.7K FPS at 97.4 % weak scaling, 378 x over 48 full-city engine instances at 24 x less memory per GPU: the read-only capsules need no synchronisation between GPUs. 61,440 multi-camera views stream at 1.19M FPS, and 65,536 Go2 worlds (8,192 per GPU) run at 971.7K FPS. Each 8-GPU node had 40 CPU cores and 640 GiB of memory, and runs synchronised through `/dev/shm` barriers.

## End-to-end training

| Task | Before | With SpatialRT | Speed-up |
| :--- | :--- | :--- | ---: |
| R2R-CE, online DAgger, 72 buildings | 48.0 h | 69.7 min | 41.3 x |
| 3D urban flight, Flow-GRPO | 340 SPS | 24,107 SPS | 70.9 x |
| X-NavDP diffusion RL | 35.5 SPS, 12.0 h to target | 5,002 SPS, 3.3 min | 140.9 x |
| AeroBrain-1B, environment time | 1,709.9 s | 4.3 s | 397.7 x |
| AeroBrain-1B, whole post-training run | 46.4 min | 14.4 min | 3.22 x |
| Indoor navigation, time to the same success | 453.9 s | 51.9 s | 8.75 x |

## World-action models

Two 6B-class world-action models, LingBot-VA (5.8B) and Fast-WAM (6.02B), run closed-loop with 500 Hz frictional manipulation on headless 80 GiB A800s. Without a 6 to 10 GiB graphics context, the model, its optimizer and 256 photorealistic environments share one process. Multi-frame rendering gets 4.3 x to 5.6 x faster, batched rollouts 2.44 x (7,319 steps per second), and coupled training 3.29 x (418.1 SPS).

## Measure on your machine

```bash
spatialrt smoke-test --num-envs 4096

python benchmarks/benchmark_throughput.py \
    --resolutions 80 128 256 \
    --batch-sizes 64 256 1024 4096 16384 \
    --iters 100 --out-json results.json

python benchmarks/benchmark_esdf_ray.py
```

`benchmark_throughput.py` also takes `--cams-per-world` and `--device`.

<!-- page: porting | Porting to another GPU -->

!!! tip "First non-NVIDIA port live: Huawei Ascend 910B / 910C (`ascend_npu/`)"
    SpatialRT now runs natively on **Huawei Ascend 910B2 / 910C** NPUs via pure **Ascend C** (`CANN 8.x`, 48 DaVinci AIV vector cores, hand-crafted 256-lane SIMD software TMU) in [`ascend_npu/`](https://github.com/xkqin/SpatialRT/tree/main/ascend_npu), reaching **2,050,669 FPS** Mode-A static (`87.55 dB` PSNR vs A800), **21,531 FPS** Mode-B 360° LightField + 12-link robot + shadow (`62.96 dB`), and **1080p Ultra-HD** across 65,535 worlds. Read the [engineering deep dive & open AIV ∥ AIC RL claim](../blog/ascend-npu/) and follow the same C contract below to port additional chips!

SplitSpace is four compute kernels behind a small C interface: tensors in, tensors out. It calls no graphics API and needs no ray-tracing hardware, so a port moves compute code to another toolchain and changes nothing above it.

## The C interface

The Python package talks to the kernels through these entry points (`csrc/splitspace_kernels.h`):

```c title="csrc/splitspace_kernels.h"
int spatialrt_cuda_render_lightfield_batch(
    const void* v_pos, const void* v_nrm, const void* v_col, const void* v_link, const void* tris,
    const void* probes_pos_cm, const void* probes_rgb, const void* probes_rad_cm,
    const void* poses, const void* cam_deg,
    void* cam_scratch, void* pv_scratch, void* tile_counts_scratch, void* tile_lists_scratch,
    void* out_frames,
    int P, int S, int N_cams, int V, int T, int L, int W, int H,
    float fov_deg, float exp_scale, int shadow_mode, int mode, int cams_per_world,
    void* stream_ptr);

int spatialrt_cuda_render_gbuffer_batch(/* the G-buffer variant */);
int spatialrt_cuda_kernel_version(void);   /* 0x000100 */
```

Inside the kernels, units are centimeters in a left-handed frame. Cameras arrive as `[N_cams, 6]`: x, y, z in centimeters, then pitch, yaw, roll in degrees. Link poses arrive as `[N, L, 7]`, converted on the GPU from the right-handed meters of the Python side as `x*100, -y*100, z*100, -qx, qy, -qz, qw`.

## What each kernel needs

| Kernel | Needs |
| :--- | :--- |
| `k_build_cameras` | plain compute |
| `k_project_and_shade_verts` | plain compute |
| `k_bin_triangles` | atomics |
| `k_raster_lightfield_tiles` | shared memory, barriers, FP16 stores, a `SharedTri[32]` tile cache |

These are standard compute features. Mapping them onto each chip's toolchain is the work of the port.

## Steps

1. Keep the C contract above: same arguments, same units, same output layout.
2. Add a loader for the new library next to the NVIDIA one in `spatialrt/ops/compiler.py`.
3. Test with `pytest`, with `spatialrt smoke-test`, and by comparing frames against an NVIDIA GPU.
4. Open a pull request that names the GPUs you used and shows the smoke-test output before and after.

Ports are welcome, China-made chips included. See [Contributing](?p=contributing).

<!-- page: architecture | Architecture -->

SpatialRT splits every frame into the part of the world that never moves and the part that does.

<div class="flow"><span>poses from your physics</span><i></i><b>SplitSpace</b><i></i><span>RGB-D tensors on the GPU</span></div>

1. **The static world** (buildings, rooms, terrain, light) is baked once into a [Scene Capsule](?p=capsules). One read-only copy sits in GPU memory and every world on the GPU reads it.
2. **What moves** (robot links, held objects, other agents) is posed every step from the simulator's link states, shaded, and depth-tested against the capsule inside the same kernels.

There is no scene graph, no draw call and no graphics context. The whole frame comes from one CUDA operator, SplitSpace, on one PyTorch CUDA stream.

## Why it scales

The cost of the static world is paid once, at bake time. At run time its memory does not grow with the number of worlds, and the work per pixel does not grow with the number of static triangles. What grows is the moving geometry and the number of pixels, and both are handled per tile.

## The four kernels

| Kernel | Grid x block | What it does |
| :--- | :--- | :--- |
| `k_build_cameras` | `ceil(N_cams / 128) x 128` | builds every pinhole camera and maps camera `b` to world `b / K` |
| `k_project_and_shade_verts` | `(ceil(V / 128), N_cams) x 128` | moves link vertices by their poses `[N_worlds, L, 7]` and shades them: hemisphere, key and fill light, ACES tone mapping |
| `k_bin_triangles` | `(ceil(T / 128), N_cams) x 128` | culls triangles outside the view or facing away, and bins the rest into 16 x 16 screen tiles with `atomicAdd` |
| `k_raster_lightfield_tiles` | `(num_tiles, N_cams) x (16, 16)` | picks three probes per tile, intersects each view ray with their depth in five fixed-point steps, and depth-tests the tile's moving triangles, cached in `SharedTri[32]` |

`k_raster_tiles` is the G-buffer variant of the last kernel, used by `GBufferSplitSpaceSensor`. The details of the last kernel are on [The SplitSpace operator](?p=operator).

## The library

The compiled library is 405 KiB for `sm_80` and `sm_89`. It links no OpenGL, Vulkan, DirectX, Hydra or X server. The loader takes a prebuilt copy from `spatialrt/_bin/` first, then a cached build, and otherwise compiles the source with `nvcc` (see [Installation](?p=installation#build)).

## Code layout

```text
csrc/                    the CUDA operator, the only copy of the kernel source
  splitspace_kernels.cu
  splitspace_kernels.h
  torch_bindings.cpp     optional PyTorch extension (spatialrt._C)
  ue5_plugin/            Unreal Engine 5.8.2 batch sensor and /dev/shm bridge
spatialrt/               the Python package
  ops/                   kernel loader and compiler, SplitSpaceSensor, ESDFCollider
  baker/                 capsule bakers: meshes on any CUDA GPU, or live UE 5.8.2
  adapters/              Isaac Lab and RoboLab, MuJoCo, UE5, AirSim, OpenFlyV2
  world/                 SceneCapsule, WorldMutator
  cli.py                 spatialrt info, compile, inspect, smoke-test
examples/                runnable scripts
benchmarks/              throughput and distance-field benchmarks
tests/
docker/
```

## Ways to run it

| Mode | What runs |
| :--- | :--- |
| Inside a simulator | the adapter hooks the step; frames land in the simulator's own observation slots |
| Next to any engine | your loop calls `SplitSpaceSensor.render_from_isaac_states` with pose tensors |
| Against the live engine | policies trained on capsules are tested in UE 5.8.2 through `/dev/shm` |

<!-- page: operator | The SplitSpace operator -->

This page follows one pixel through the last kernel, `k_raster_lightfield_tiles`.

## Choosing probes

For each 16 x 16 tile, thread 0 checks which probes can see the camera. A probe whose stored depth toward the camera falls short of the camera's distance by more than 12 cm has a wall in between, and is passed over. The three nearest unoccluded probes go into shared memory, so the tile looks them up once instead of 256 times.

## Finding the surface

Each probe `k` at position `p_k` stores a radial depth `D_k(omega)` for every direction `omega`. For a view ray `r(s)`, each thread looks for the point where the ray meets that stored surface:

```text
Delta_k(s) = || r(s) - p_k || - D_k(omega) = 0
```

It solves this in five unrolled fixed-point steps per probe. An 85 cm depth gate keeps colour from being blended across depth jumps, so edges stay sharp.

## Blending

The three colours `C_j`, each read at the direction where its probe saw the surface, are blended:

```text
I_s = sum_j w_j C_j / sum_j w_j

w_j = alpha_j / ((6 + 0.035 d_j^2) (1 + 42 eps_j^2))
eps_j = |Delta_kj| / max(min(r_act, r_prb), 40 cm)
```

`d_j` is the distance in centimeters from the camera to probe `k_j`, and `eps_j` is how far that probe's answer misses, relative to the depth. `alpha_j` is 1, 1 and 0.25 for the three probes in order. The weights use no exponentials or other transcendental functions, only multiplies and one division.

## Moving geometry

The moving triangles binned into the tile, cached in `SharedTri[32]`, are tested with a `1/z` depth test against the static depth:

```text
Z* = min(Z_static, Z_moving)
```

Where a moving surface is nearer, its colour wins. Elsewhere the static colour is kept and softened by a contact shadow with strength `sigma` between 0.35 and 1. The same test hides a teammate behind a wall and shows a visible one at its exact depth.

## Writing out

Each pixel ends with one coalesced FP16 write of colour and depth into the PyTorch tensor.

## Launch limits

At most 4,096 moving triangles are binned into one tile (`MAX_TILE_TRIS`). One launch covers up to 65,535 static worlds or 8,192 worlds with articulated robots; larger high-resolution batches, such as 40,960 worlds at 256 x 256, are split into chunks that fit free GPU memory and the `gridDim.y` limit of 65,535.

## What it buys

No pass over static triangles, no scene graph, and no graphics context: the cost of a frame depends on pixels and moving geometry, not on how large the baked world is.

<!-- page: api | Python API -->

Everything below is importable from the top-level package, `from spatialrt import ...`. Imports are lazy, so `import spatialrt` and `spatialrt.__version__` work on machines without a GPU.

## SplitSpaceCameraCfg

The camera settings shared by every world of a sensor.

| Field | Default | Meaning |
| :--- | :--- | :--- |
| `capsule_path` | required | the capsule to render |
| `width`, `height` | `128`, `128` | image size |
| `fov_deg` | `78.0` | horizontal field of view |
| `offset_pos` | `(0.28, 0.0, 0.12)` | camera position on its mount, meters |
| `offset_quat_wxyz` | `(1.0, 0.0, 0.0, 0.0)` | camera rotation on its mount |
| `convention` | `"ros"` | `"ros"`: +X forward, +Y left, +Z up; `"opengl"`: -Z forward, +X right, +Y up |
| `max_depth_m` | `25.0` | depth is clipped here |
| `exposure_scale` | `0.98` | exposure of the capsule colours |
| `contact_shadow` | `False` | soft shadows under moving bodies |
| `cams_per_world` | `1` | cameras per world, `K` |

`SplitSpaceCameraCfg.from_pinhole_params(capsule_path, width, height, focal_length, horizontal_aperture, offset_pos, offset_quat_wxyz, convention="opengl", cams_per_world=1)` builds the same settings from a pinhole camera, as Isaac Lab describes one.

## SplitSpaceSensor

```python
SplitSpaceSensor(cfg, num_envs, device="cuda:0", dynamic_meshes=None, shared_scene_tensors=None)
```

`num_envs` is the number of cameras, `N_worlds x K`.

| Method | Returns |
| :--- | :--- |
| `render_from_isaac_states(base_pos_w, base_quat_wxyz, env_origins=None, dynamic_link_states_w=None, preconverted_lh_poses=None, cams_per_world=None)` | `[N_cams, H, W, 4]` FP16 RGB-D, and fills `data.output` |
| `query_esdf_clearance_m(points_w, env_origins=None)` | distance to the nearest obstacle, meters |
| `export_shared_tensors()` | the capsule tensors, for another sensor's `shared_scene_tensors` |
| `render_raw_cuda(cam_deg_gpu, lh_poses_gpu=None, rgbd=True, cams_per_world=None)` | the kernel call on poses already in kernel units; `rgbd=False` returns uint8 RGB |
| `convert_rh_cam_to_cuda_deg(base_pos_w, base_quat_wxyz, env_origins=None)` | camera poses in kernel units |
| `convert_rh_links_to_cuda(link_states_w, env_origins=None)` | link poses in kernel units, also as `convert_isaac_links_to_cuda` |

Properties: `device`, `num_instances`, `image_shape`, and `data` with `output`, `pos_w` and `quat_w_ros`. `reset`, `update` and `set_debug_vis` exist so the sensor fits where an Isaac Lab sensor is expected, and do nothing. `RoboLabCameraCfg` and `RoboLabCudaCamera` are the same classes under the names the RoboLab adapter uses.

## GBufferSplitSpaceSensor

Renders moving meshes over pre-rendered backgrounds instead of a capsule.

```python
GBufferSplitSpaceSensor(dynamic_meshes, bg_rgb_u8, bg_depth_cm, max_envs, fov_deg=78.0, exposure_scale=0.96, cams_per_world=1, device="cuda:0")
sensor.render(lh_poses_gpu, cam_deg_gpu, bg_indices_gpu=None, rgbd=True)
```

## DynamicMeshRegistry

The moving bodies. Each call adds one link and returns its index; the link order is the `L` axis of the pose tensor.

| Method | Defaults |
| :--- | :--- |
| `add_link_mesh(verts_m, tris, color_rgb, roughness, vertex_colors_rgb, vertex_normals_m, vertex_roughness, name)` | `color_rgb=(0.82, 0.84, 0.88)`, `roughness=0.40`, the rest `None` |
| `add_box_link(size_xyz_m, color_rgb, roughness, name)` | `color_rgb=(0.85, 0.38, 0.15)`, `roughness=0.42` |
| `add_cylinder_link(radius_m, height_m, segs, color_rgb, roughness, name)` | `segs=20`, `color_rgb=(0.72, 0.74, 0.78)`, `roughness=0.32` |

`num_links` and `link_names` describe what has been added.

## SceneCapsule

| Call | Does |
| :--- | :--- |
| `SceneCapsule.load(path)` | loads and checks a capsule |
| `capsule.summary()` | `path`, `num_probes`, `face_res`, `has_esdf`, `esdf_shape`, `esdf_bounds_m`, `vram_footprint_mib` |
| `capsule.save(out_path)` | writes it back to `.npz` |
| `SceneCapsule(probes_pos_m, probes_rgb_u8, probes_rad_cm, esdf_m=None, esdf_bounds_m=None)` | builds one from arrays |

## Bakers

| Function | Does |
| :--- | :--- |
| `bake_capsule_from_mesh_gpu(verts_m, tris, probe_positions_m, out_capsule_path, tri_colors_rgb=None, face_res=160, esdf_res_m=0.10, device="cuda:0", cast_sun_shadows=True)` | bakes a capsule from a mesh on any CUDA GPU |
| `build_demo_arena_capsule(out_capsule_path, device="cuda:0", face_res=256)` | bakes the demo arena |
| `bake_capsule_from_ue5(ue_daemon, probe_positions_m, out_capsule_path, face_res=256, exposure_bias=-2.25, esdf_m=None, esdf_bounds_m=None)` | bakes from a running Unreal Engine |
| `capture_ue5_cubemap_probes(ue_daemon, probe_positions_cm, exposure_biases=-2.25, face_res=256, max_view_dist_cm=35000.0, batch_views=24)` | captures raw cube faces from the engine |
| `load_obj_or_stl_mesh(mesh_path)` | returns `(verts_m, tris)` |
| `load_urdf_dynamic_links(urdf_path, body_names_order=None, default_color=(0.78, 0.80, 0.84))` | a `DynamicMeshRegistry` with one link per URDF body |

## Adapters

| Name | Signature |
| :--- | :--- |
| `strip_rtx_cameras_from_env_cfg` | `(env_cfg)`, returns the removed cameras by name; also importable as `strip_hydra_cameras_from_env_cfg` |
| `attach_spatialrt_to_robolab_env` | `(env, extracted_cams=None, width=128, height=128, capsule_path=None, cache_dir=None, robot_name="robot", max_dynamic_tris=None, hook_env_step=True)`, returns a rig with `render_all()` |
| `attach_spatialrt_to_mujoco` | `(mj_model, capsule_path, num_envs=1, width=128, height=128, fov_deg=78.0, mount_body_name=None, offset_pos=(0, 0, 0), offset_quat_wxyz=(1, 0, 0, 0), convention="ros", device="cuda:0")`, returns a bridge with `render_mjdata_batch()` |
| `extract_mujoco_dynamic_meshes` | `(mj_model, body_ids=None, include_visual_groups=(0, 1, 2))`, returns `(registry, body_ids)` |
| `AirSimBatchedQuadrotorEnv` | `(capsule_path, num_envs=1024, num_agents_per_world=1, width=128, height=128, fov_deg=90.0, quad_cfg=None, device="cuda:0")` with `reset()` and `step(cmd)` |
| `OpenFlyV2SplitSpaceAdapter` | `(capsule_path, num_envs=256, protocol=None, device="cuda:0")` with `reset()`, `render()` and `step(action)` |
| `SpatialRTUEDaemon` | `(worker_id=0, gpu_slot=0, ue_binary=None, project_name=None, map_asset=None, shm_root=None, res_x=768, res_y=512, max_fps=120, pool_mb=2200, core_limit=6, ...)` with `launch_process()`, `wait_ready(timeout_s=360.0)`, `call(op, timeout_s=180.0, **fields)`, `close(cleanup_shm=True)` |
| `RLBatchShmClient` | `(daemon, init_reply)` with `start_loop()`, `step_capture(tick_world=False, timeout_s=30.0)`, `close()` |

## Distance fields and worlds

`ESDFCollider` is on [Distance fields and collision](?p=spatial), `WorldMutator` on [WorldMutator](?p=mutator).

## Runtime

| Name | Does |
| :--- | :--- |
| `ensure_spatialrt_cuda_lib(device="cuda:0", force_recompile=False)` | loads or builds the kernel library and returns its path |
| `get_runtime_diagnostics()` | what `spatialrt info` prints |
| `__version__` | `"0.1.0"` |

<!-- page: cli | Command line and scripts -->

## The spatialrt command

| Command | Does |
| :--- | :--- |
| `spatialrt info` | prints the version, the CUDA compiler and the GPUs as JSON |
| `spatialrt compile [--device cuda:0] [--force]` | builds and caches the kernel library ahead of time |
| `spatialrt inspect <capsule.npz>` | checks a capsule and prints its summary as JSON |
| `spatialrt smoke-test [--device cuda:0] [--num-envs 1024]` | bakes a demo capsule, renders, prints the frame rate |

## Examples

| Script | Shows |
| :--- | :--- |
| `examples/quickstart.py` | the Quickstart, with a sweep from 64 to 4,096 worlds |
| `examples/simulators/isaaclab_robolab.py` | the two lines on an Isaac Lab or RoboLab task |
| `examples/simulators/mujoco_visual_rl.py` | MuJoCo with SplitSpace cameras |
| `examples/simulators/airsim_multi_agent.py` | several quadrotors per world that see one another |
| `examples/simulators/openflyv2_group_rollout.py` | group rollouts for OpenFlyV2 |
| `examples/simulators/ue5_zero_shot_eval.py` | a trained policy tested in the live engine |

## Benchmarks

| Script | Measures |
| :--- | :--- |
| `benchmarks/benchmark_throughput.py` | frame rate over resolutions and world counts (see [Performance](?p=performance#measure-on-your-machine)) |
| `benchmarks/benchmark_esdf_ray.py` | a timed swept collision check of 50,000 rays |

<!-- page: env | Environment variables -->

| Variable | Default | Used for |
| :--- | :--- | :--- |
| `SPATIALRT_CACHE_DIR` | `spatialrt_cuda_cache` in the system temp folder | where built kernel libraries are kept |
| `CUDA_HOME`, `CUDA_PATH` | not set | checked first when looking for `nvcc` |
| `SPATIALRT_BUILD_CUDA_EXT` | `0` | set to `1` during `pip install` to build the PyTorch extension |
| `TORCH_CUDA_ARCH_LIST` | `8.0;8.6;8.9;9.0` | GPU types for that extension |
| `SPATIALRT_UE5_BINARY` | | the packaged Unreal Engine 5.8.2 program |
| `SPATIALRT_UE5_PROJECT` | | its project name |
| `SPATIALRT_UE5_MAP` | | the map to open |
| `SPATIALRT_SHM_ROOT` | `/dev/shm/spatialrt_ue5` | shared-memory folder of the engine bridge |

The Unreal Engine variables can also be passed as arguments of `SpatialRTUEDaemon`.

<!-- page: contributing | Contributing -->

SpatialRT is meant to keep growing, and everyone is welcome to grow it: the environment you train in, the physics engine you trust, the GPU you own. Each has a short contract.

| Add | Contract | Start at |
| :--- | :--- | :--- |
| an environment | hand over colour and metric depth once; it bakes into a capsule in 2 to 6 s | [Scene Capsules](?p=capsules) |
| a physics engine | write the pose of every link into one `[N, L, 7]` tensor per step | [Simulator adapters](?p=adapters#any-other-engine) |
| a GPU | port four compute kernels behind the C interface | [Porting to another GPU](?p=porting) |

!!! info "Where"
    Send pull requests to [xkqin/SpatialRT](https://github.com/xkqin/SpatialRT) on GitHub. The [contributing guide](https://github.com/xkqin/SpatialRT/blob/main/.github/CONTRIBUTING.md) explains the layout.

## Set up

```bash
pip install -e ".[dev]"
pytest                                   # runs without a GPU
ruff check .
spatialrt smoke-test                     # needs a GPU
```

## Where things go

| Change | Place |
| :--- | :--- |
| a simulator adapter | `spatialrt/adapters/` |
| a capsule baker | `spatialrt/baker/` |
| kernels | `csrc/splitspace_kernels.cu` and `.h` |
| a GPU backend | a library behind the same C interface, loaded from `spatialrt/ops/compiler.py` |
| an example | `examples/` |
| a benchmark | `benchmarks/` |

## Pull requests

1. One topic per pull request.
2. Tests pass, and `ruff check` is clean.
3. A change that can touch speed shows `smoke-test` output before and after, and names the GPU.
4. New numbers in the docs say where they were measured.

## License

Apache 2.0. New source files start with:

```python
# Copyright 2026 The SpatialRT Team. All Rights Reserved.
# SPDX-License-Identifier: Apache-2.0
```

<p class="ack" id="thanks">We thank everyone who helped with this project: the IPEC team at Shanghai AI Lab, as well as Yuqi Meng, Maohua Xu and others.</p>

<!-- page: help | Community & getting help | Community & help -->

Connect directly with the SpatialRT authors and contributors on **Discord** or in our **WeChat Group (微信技术交流群)**. Questions of any size — from your first Scene Capsule bake to Huawei Ascend NPU / GPU kernel ports and 48-GPU Embodied RL runs — are warmly welcome!

| Channel | For | Status |
| :--- | :--- | :--- |
| [**Discord (`discord.gg/b6hfTtGtDU`)**](https://discord.gg/b6hfTtGtDU) | Real-time global Q&A, simulator adapters, GPU/NPU ports & Embodied RL (国际技术社区) | **live** |
| **WeChat Group (微信技术交流群)** | Scan the QR code below with WeChat to join (微信扫码进群与作者实时交流) | **live** |
| These docs | Install, quickstart, simulator adapters, API | **live** |
| [GitHub Issues](https://github.com/xkqin/SpatialRT/issues) | Bug reports, feature requests and verification PRs | **live** |

## Join WeChat Group & Discord (加入微信交流群与 Discord)

<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;padding:18px 22px;border:1px solid rgba(140,155,175,.28);border-radius:16px;margin:16px 0">
  <a href="../media/img/wechat_qr.png?v=1" target="_blank" rel="noopener" style="display:block;padding:8px;background:#fff;border-radius:12px;flex:none"><img src="../media/img/wechat_qr.png?v=1" alt="SpatialRT WeChat Group QR Code" width="148" height="148" style="display:block;border-radius:6px"></a>
  <div style="flex:1 1 240px">
    <p style="margin:0 0 8px;font-weight:700;font-size:16px">🟢 WeChat Group · SpatialRT 微信技术交流群</p>
    <p style="margin:0 0 10px;font-size:14px;opacity:.86">Scan with WeChat to join the official group.<br>打开微信扫码即可进群交流（若群满 200 人或二维码过期，请通过 Discord 或 GitHub Issue 提醒我们更新）。</p>
    <p style="margin:0"><a class="b pri" href="https://discord.gg/b6hfTtGtDU" target="_blank" rel="noopener">💬 Join Discord (discord.gg/b6hfTtGtDU)</a></p>
  </div>
</div>

## A good bug report

- what you ran: the command or a short script
- `spatialrt info` output
- the GPU, the driver and the CUDA version
- the simulator and its version, if one is involved
- the full error, or a frame that looks wrong

## Before you ask

- [Troubleshooting](?p=installation#troubleshooting)
- [FAQ](?p=faq)
- the search box at the top of every page (press <kbd>/</kbd>)

<!-- page: faq | FAQ -->

### Do I need an RTX card?

No. SpatialRT uses no ray-tracing cores and no graphics API. It runs on data-centre GPUs such as the A800, which have no ray-tracing cores at all.

### Does it run on AMD, Intel, Apple or China-made chips?

Not yet. NVIDIA only today. The kernels are plain compute code, so a port is possible: see [Porting to another GPU](?p=porting). No port exists yet, and none of those chips has been tried.

### Is it a neural renderer, or Gaussian splatting?

Neither. There is no network to train per scene and no splats. A capsule holds colour and depth captured at probe points, and SplitSpace reads it with a fixed CUDA operator.

### What moves in the picture?

Everything registered as a moving mesh: robot links, held objects, obstacles from WorldMutator, and the other agents of the world. The baked part of the world is static.

### How close is the picture to the engine it was baked from?

38.23 dB PSNR and 0.9682 SSIM on 80 unseen doorway turns in five buildings, away from the probes, with no floaters. See [How good is the picture](?p=capsules#how-good-is-the-picture).

### Do policies trained on capsules work in the real engine?

The paper trains on capsules and then tests zero-shot in the live UE 5.8.2 engine, with SpatialRT switched off and every picture rendered by the engine:

| Task | Trained in | Live engine |
| :--- | :--- | :--- |
| Panda, frictional mug grasp | 6.4 min | 75.0 % success |
| TidyBot with Panda arm, pick, drive and place | | 100 % |
| Go2, street to lobby through automatic doors | 2.8 min | 75.0 % |
| Indoor obstacle navigation, NavRL | 3.4 min | 43.8 % |
| R2R-CE, all 11 unseen buildings | 69.7 min | 28.4 % SR, 37.5 % OSR, 0.255 SPL |
| AeroBrain-1B, unseen district | 10.8 min | 68.0 % to 80.0 %, no collisions |
| Seven districts, OpenVLN with group GRPO | | 4.2 % to 37.5 % |
| Turbulent canyon flight, NavRL | | 93.8 %, no collisions |

On all 100 official OpenFlyV2 tasks the unmodified AeroBrain-1B scores 76.0 % in SpatialRT and 73.0 % in the live engine.

### Which simulators work?

Isaac Lab, RoboLab, MuJoCo, AirSim, OpenFlyV2 and Unreal Engine 5.8.2 have adapters. Any other engine works through `SplitSpaceSensor` if it can write link poses into a tensor. See [Simulator adapters](?p=adapters).

### Which resolutions?

80 x 80, 128 x 128 and 256 x 256 are measured in the paper; 40,960 worlds at 256 x 256 fit on one A800. Width and height are free settings. Depth is clipped at `max_depth_m`, 25 m by default.

### Windows?

The build path exists (MSVC, a `.dll`), but every published number is from Linux, and the Unreal Engine bridge needs `/dev/shm`.

### Where are the paper and the code?

The paper is on arXiv: [2612.14607](https://arxiv.org/abs/2612.14607), and its page on Hugging Face is [huggingface.co/papers/2612.14607](https://huggingface.co/papers/2612.14607). The code is on GitHub: [xkqin/SpatialRT](https://github.com/xkqin/SpatialRT), under Apache 2.0. To cite the paper, see [Citation](?p=index#citation).
