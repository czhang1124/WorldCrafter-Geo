# WorldCrafter-Geo · Technical notes

[Project overview](README.en.md)　·　[简体中文](EXPERIMENTS.md) | **English**

## How external observations enter the generator

As a vehicle moves past a storefront, a side camera may already have captured its hedge. The generated forward view might contain only the road and distant buildings. When the camera turns, a posed side image can supply evidence about the entrance.

| Stage | Native WorldCrafter path | Additional Gate 2 path |
| :--- | :--- | :--- |
| Memory | Recent frames and generated history | Images, intrinsics and poses available before generation |
| Camera query | Retrieve native memory at the requested pose | Reuse the video and representation encoders to align observations to the target grid |
| Attention | Original projections | Add a learned source embedding to 3,840 tokens, prepend them to the native sequence and apply low-rank updates only to external tokens |
| Continuation | Write each 33-frame chunk back to memory | Keep the observations separate and query them for the next target view |

Denoising synthesizes each new view. Coverage masks weight the training loss. Inference never pastes reference pixels into the result. Disabling the branch and supplying empty memory each matched native output in all 12 cases tested per configuration.

## Data preparation

- **SUScape**　Associate sparse photographs with static calibration and time-varying poses. Update intrinsics after cropping and resizing. Withhold target photographs for evaluation. No campus fine-tuning was used.
- **Argoverse 2**　Align camera images and vehicle poses. Geometric coverage identifies static areas missing from native history but visible in earlier observations.
- **WorldCrafter samples**　Select 99 consecutive frames with valid poses and apply a consistent camera crop. Extract a starting image and nine earlier views. Two trials per category across eight categories yielded three selections for new 49.5-second generations.

<details>
<summary>Reference selection example · SUScape 000101</summary>

Six cameras provided 60 candidates over the preceding five seconds. Each chunk used four query poses, a 17 × 11 ray grid and nominal depths of 6, 18 and 45 meters. Candidates were ranked by additional coverage, distance and orientation. Each chunk used four to nine views, repeating images to fill nine slots if necessary. The trajectory used 47 distinct photographs. Depth hypotheses give approximate visibility and can fail near occlusion boundaries.

This example illustrates the selection procedure. The storefront sequence 000798 uses nine fixed observations.

</details>

## Training

The original generator weights, representation encoder, VAE and text encoder stay frozen. Rank-16 LoRA updates at 158 projections and a learned source embedding account for **25,891,840 trainable parameters**. Training ran for 1,000 updates at four samples per update, or 4,000 sample visits including repeats.

Weighted flow matching assigns weight 2 to squared velocity errors in static blind regions supported by external observations and 1 elsewhere in valid regions. The weighting increases the gradient contribution of newly visible areas.

<a id="anchors"></a>

## Frame and time index

The [film index](frames.csv) contains 23 sparse matches and five samples from the 33 synchronized crosswalk frames. Source time is (one-based frame number − 1) / 16. Player time includes holds and points to the midpoint of each photo comparison. MAE uses original experiment frames rounded to four decimal places for reporting. The gallery displays corresponding frames extracted from the encoded films.

The historical table below covers three **Base** scenes. In particular, 000092 here follows a Base path. The current [windows film](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#windows) uses **Fast C1** with different motion. Keep these two runs separate.

## SUScape · Matched camera poses

Each row compares both generations against the same held-out photograph. MAE is full-frame mean absolute error on a 0–1 scale. Frame numbers start at 1. Time in seconds equals (frame − 1) / 16. Relative reductions use unrounded values. [Full precision CSV](suscape.csv)

| Scene | Frame | Time (s) | Base | Gate 2 | MAE reduction |
| :--- | ---: | ---: | ---: | ---: | ---: |
| 000798 | 66 | 4.06 | 0.3062 | 0.1534 | 49.92% |
| 000798 | 858 | 53.56 | 0.2687 | 0.2125 | 20.91% |
| 000806 | 66 | 4.06 | 0.2703 | 0.1561 | 42.26% |
| 000806 | 132 | 8.19 | 0.2748 | 0.1559 | 43.27% |
| 000806 | 198 | 12.31 | 0.2919 | 0.1561 | 46.52% |
| 000092 | 66 | 4.06 | 0.3162 | 0.2499 | 20.96% |
| 000092 | 132 | 8.19 | 0.3182 | 0.2551 | 19.84% |
| 000092 | 198 | 12.31 | 0.3185 | 0.2548 | 20.00% |

The parking lane has similar readings across three visits. The storefront changes substantially after one turn. Repeated views from a single path are correlated. These eight observations from three selected scenes use a different sampling protocol from the eight-scene evaluation below.

## Controlled experiments

### Does the location of the reference matter?

In 12 held-out AV2 scenes, the mismatched condition uses a similar number of photographs with no measured geometric overlap with the target. Valid frames at offsets 8, 16, 24 and 32 within the target chunk are averaged within each scene. Scenes then receive equal weight. Evaluation covers static blind regions supported by external observations.

| Model and references | LPIPS ↓ | DINOv2 cosine ↑ | MAE ↓ |
| --- | ---: | ---: | ---: |
| Native Base（B0） | 0.749 | 0.288 | 0.213 |
| Gate 2 · mismatched | 0.733 | 0.298 | 0.204 |
| **Gate 2 · matched** | **0.689** | **0.347** | **0.184** |
| Gate 3 · mismatched | 0.734 | 0.297 | 0.204 |
| Gate 3 · matched | 0.711 | 0.327 | 0.186 |

LPIPS measures perceptual distance. DINOv2 cosine similarity compares visual features. With matched references, Gate 2 improves LPIPS over native generation in 11 of 12 scenes and over mismatched references in 10 of 12. The mean reduction against mismatched references is 0.0437. A paired bootstrap with 50,000 scene-level resamples gives a 95% interval of 0.0143–0.0788.

### Real-world fidelity and self-consistency

- **Campus transfer**　Across eight selected SUScape scenes, mean full-frame LPIPS at frame 66 against a held-out photograph is 0.749 for Base, 0.513 for Gate 2 and 0.554 for Gate 3. Gate 2 improves on Base in all eight. These results apply to the selected scenes.
- **Long trajectories**　Against real endpoints on six AV2 paths, MAE falls from 0.1831 to 0.1318. Comparing generated frames 99 and 528 within each run instead favors the native model on LPIPS. The two measurements separate fidelity to the scene from consistency with a model’s own history.
- **Model selection**　Gate 3 adds 885,505 parameters to Gate 2 and trains for another 1,000 steps to adjust the two memory streams. Some returns resemble earlier generations more closely, but fine details soften in some shots. Blind-region LPIPS, campus transfer and visual review informed the choice of Gate 2. The training budgets differ.

## Film protocols

Fourteen full comparisons selected from 105 distinct candidates preserve 5,379 source frame positions. The archive contains four earlier examples, including a neon excerpt. Selection favors identifiable landmarks and visible motion. The evaluation tables use scenes as their statistical unit.

- **SUScape.** Eight films cover seven scenes. Scene 000101 appears once with each backbone. In 000798, the first 66 frames establish the shop view. The next 24 chunks each request a 15° right turn. Only frames 66 and 858 match the same held-out photo. Commands alone cannot establish actual loop closure.
- **AV2.** The orange sign has two matched frame positions. The crosswalk covers source frames 100–132. Turning down the avenue follows a separate path without synchronized footage.
- **Free paths.** The spire and pine grove each span 24 consecutive 33-frame chunks. They illustrate occlusion, parallax and framing. They do not contribute to the matched-photo evaluation.

Source views are 640 × 384 at 16 fps. Graphics render at 32 fps, repeating each source frame twice during motion. Comparisons use the same backbone on both sides. Fast runs use six denoising steps. Quantitative evaluations use Base. Films with different paths do not isolate a speed–quality trade-off.

<a id="credits"></a>

## References and credits

1. Wangbo Yu et al. [WorldCrafter: Consistent Video World Model with Implicit 3D-aware Memory](https://arxiv.org/abs/2609.24984). 2026. [Project](https://drexubery.github.io/WorldCrafter/) · [GitHub](https://github.com/TencentARC/WorldCrafter) · [Base](https://huggingface.co/TencentARC/WorldCrafter-Base) · [Fast](https://huggingface.co/TencentARC/WorldCrafter-Fast)
2. SUSTech. [SUScape](https://intelligent-data-analysis-cse5002.github.io/Intelligent-Data-Analysis/modules/suscape-dataset-manual.html).
3. Benjamin Wilson et al. [Argoverse 2: Next Generation Datasets for Self-Driving Perception and Forecasting](https://www.argoverse.org/av2.html).
4. Edward J. Hu et al. [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685). ICLR 2022.
5. Yaron Lipman et al. [Flow Matching for Generative Modeling](https://arxiv.org/abs/2210.02747). ICLR 2023.
6. Richard Zhang et al. [The Unreasonable Effectiveness of Deep Features as a Perceptual Metric](https://arxiv.org/abs/1801.03924). CVPR 2018.
7. Maxime Oquab et al. [DINOv2: Learning Robust Visual Features without Supervision](https://arxiv.org/abs/2304.07193). 2023.

AV2 imagery and adaptations in the sign, crosswalk and avenue examples include cropped photographs, generated views and comparison layouts. © 2021 Argo AI, LLC · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) · [Argoverse](https://www.argoverse.org/about.html) · [WorldCrafter License](https://github.com/TencentARC/WorldCrafter/blob/main/LICENSE.txt)
