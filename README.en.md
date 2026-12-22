<h1 align="center">WorldCrafter-Geo</h1>
<p align="center"><strong>Camera-controlled video generation with posed historical observations</strong></p>
<p align="center"><a href="README.md">简体中文</a> · <b>English</b></p>
<p align="center"><a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en"><b>Project page</b></a> · <a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#reel">45-second film</a> · <a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#gallery">Gallery</a> · <a href="EXPERIMENTS.en.md">Experiments</a> · <a href="https://github.com/TencentARC/WorldCrafter">WorldCrafter ↗</a></p>

<p align="center"><a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#reel"><img src="intro.webp" width="860" alt="From the campus to the coast. Open the film."></a><br><sub>Selected Gate 2 outputs · Click for the film</sub></p>

A forward-facing camera follows a road. A side camera has already captured a shop along it. When the view turns toward the shop, [WorldCrafter](https://drexubery.github.io/WorldCrafter/) can retrieve previously generated views, yet the shop may never have appeared in them.

**WorldCrafter-Geo** introduces **Gate 2**, a second memory stream that reads earlier photographs and their camera poses. The generator queries these observations alongside its own history. The images condition denoising, leaving the model to synthesize the new view.

<a id="suscape"></a>

## SUScape · Returning to the same camera pose

[![Fourth return, from left to right — photograph, native Base, Base with Gate 2](posters/return.jpg)](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#return)

**[The noticeboard](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#return)** · After four excursions involving shifts, turns and an orbit, the baseline faces a wall. Gate 2 still shows the board and the guard booth on opposite sides of the shrub. The window frame brightens and the lettering changes. At frame 528, full-frame MAE against the photograph falls from 0.2828 to 0.1638.

<table>
<tr>
<td width="50%" valign="top"><a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#panorama"><img src="posters/panorama-sm.jpg" width="100%" alt="Street panorama"><br><b>A full turn · Base</b></a><br>The camera pans right for 49.5 seconds. The shop and white car reappear, along with an extra tree trunk.</td>
<td width="50%" valign="top"><a href="https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#windows"><img src="posters/windows-sm.jpg" width="100%" alt="Windows above a red barrier"><br><b>Windows above the fence · Fast</b></a><br>Both outputs show the red fence. Above it, the baseline generates trees. Gate 2 retains vertical windows.</td>
</tr>
</table>

[Posters](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#posters) · [Curved railing](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#railing) · [Parking lane](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#parking) · [Guard booth with Fast](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#booth) · [Under the overpass](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#garden)

## Street corners and free camera paths

| Film | What to compare |
| --- | --- |
| [AV2 · The orange street sign](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#corner) | Heading commands reach 87.2° from the initial heading. Do the sign and both awnings return together? |
| [AV2 · The crosswalk](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#walk) | All 33 frames have synchronized footage. Neither model fully preserves the pedestrian and dog. |
| [Above the spire](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#tower) · [Coastal pines](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#pines) | Two uninterrupted 49.5-second shots. Watch the horizon as nearby trees and flagpoles move across the view. |
| [Turning down the avenue](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#crossing) · [Palm courtyard](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#palms) | Lane markings and rooflines diverge under the same camera commands. |

The [gallery](https://czhang1124.github.io/WorldCrafter-Geo/?lang=en#gallery) includes 14 full comparisons and four archive entries. Open a film to jump between chapters, play full screen or drag across keyframes. Native output appears on the left and Gate 2 on the right. A third panel on the far left shows the matched camera image when available. Free paths have no matching footage. Curves show commanded angles. The interface and commentary are bilingual. Video overlays are in Chinese.

## Method and results

- **Data preparation.** Synchronize camera images, intrinsics and poses. Update intrinsics for every crop and resize. Select views by estimated coverage at target poses.
- **Two memory streams.** Encode both streams on the target grid. A learned source embedding identifies 3,840 external visual tokens. Only those tokens receive the low-rank projection updates.
- **Training.** Freeze the backbone and train 158 rank-16 LoRA projections and a source embedding, totaling 25,891,840 parameters. Across 1,000 updates, double the loss weight in static blind regions covered by the external observations.

| Separate Base evaluations | Metric ↓ | Native | + Gate 2 |
| --- | --- | ---: | ---: |
| SUScape · 8 selected scenes | Full-frame LPIPS | 0.749 | **0.513** |
| AV2 · 12 unseen scenes | Static blind-region LPIPS | 0.749 | **0.689** |
| AV2 · 6 long trajectories | Endpoint MAE against real views | 0.1831 | **0.1318** |

Mean endpoint error against photographs decreased by **28.0%** across six long trajectories. When each model's first generated view serves as the reference, native Base achieves lower LPIPS. A model can reproduce its own earlier view and still depart from the actual street. The table reports Base experiments. Fast examples are qualitative.

[Training and mismatched-reference ablation](EXPERIMENTS.en.md) · [Frame-level measurements](frames.csv) · [References and credits](EXPERIMENTS.en.md#credits)

## References and data

- Wangbo Yu et al. [WorldCrafter: Consistent Video World Model with Implicit 3D-aware Memory](https://arxiv.org/abs/2609.24984). 2026.
- SUSTech [SUScape](https://intelligent-data-analysis-cse5002.github.io/Intelligent-Data-Analysis/modules/suscape-dataset-manual.html) · [Argoverse 2](https://www.argoverse.org/av2.html). AV2 adaptations include cropping, generated views and comparison layouts. © 2021 Argo AI, LLC · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

An independent course project based on Tencent ARC's WorldCrafter. All videos were generated offline. This release includes the gallery, films and experiment notes. Model training and inference code, weights and source datasets are excluded.
