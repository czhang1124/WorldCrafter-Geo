<h1 align="center">WorldCrafter-Geo</h1>
<p align="center"><b>Camera-controlled video generation with posed image memory</b></p>
<p align="center"><a href="README.md">简体中文</a>　|　<b>English</b></p>
<p align="center">
<a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/assets/WorldCrafter-Geo.mp4"><b>Showreel · 01:12</b></a>　·　
<a href="#suscape">SUScape</a>　·　
<a href="#worlds">Gallery</a>　·　
<a href="EXPERIMENTS.en.md">Technical notes</a>　·　
<a href="#references">References</a>
</p>

[WorldCrafter](https://github.com/TencentARC/WorldCrafter) queries its generated history by camera pose. A storefront may be absent from that history even though another camera saw it earlier. Can those observations help recover the storefront?

**WorldCrafter-Geo** retains the native memory and adds **Gate 2**, a parallel branch for earlier photographs with known camera poses. The two streams meet in the generator’s attention layers. The model synthesizes each new frame.

<a id="suscape"></a>

## SUScape · Campus revisits

**Left · WorldCrafter-Base　/　Right · Base + Gate 2.** Each pair shares the input image, prompt, camera commands and initial noise. The opening 33 frames are identical. From frame 34, the right branch also receives nine earlier photographs.

### Storefront · 360° pan　[000798 · 53.63 s ↗](https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/panorama.mp4)

[![Storefront on arrival and after one full turn](assets/panorama.webp)](https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/panorama.mp4)

The camera faces the storefront at **4.06 s**, pans right through a full turn and returns to the same pose at **53.56 s**. The preview joins the opening and closing seconds. Select the image for the uninterrupted 858-frame video.

On return, a distorted blue and white car obscures the entrance on the left. The sign, hedge and white sedan remain recognizable on the right, although two new tree trunks appear. Mean absolute error against the held-out photograph falls from **0.2687 to 0.2125** at this frame.

<details>
<summary>Matched poses · frames 66 and 858</summary>

![First arrival above, return below](assets/revisit.jpg)

On the right, error against the photograph rises from 0.1534 on arrival to 0.2125 on return. Some features persist, but the scene still drifts.

</details>

### Lateral motion and turns · two returns

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/parking.mp4"><img src="assets/parking.webp" width="100%" alt="Parking lane · 000806"><br><b>Parking lane · 000806</b></a> · 12.38 s<br>At frames 66, 132 and 198, the camera faces the same row of cars. On the left a red car drives away and a black car enters. On the right the red hood stays at the bottom, with an orange car across the road.</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/barriers.mp4"><img src="assets/barriers.webp" width="100%" alt="Roadworks · 000092"><br><b>Roadworks · 000092</b></a> · 12.38 s<br>At frame 132 the left view looks down the curb toward distant towers. Only the edge of a barrier is visible. On the right, red barriers span the foreground below a grid of windows. The lettering remains distorted.</td>
</tr>
</table>

[Eight reference measurements across three scenes](suscape.csv)　·　[Evaluation protocol](EXPERIMENTS.en.md#anchors)

<a id="worlds"></a>

## Long takes and open-domain scenes

The next eight pairs use **WorldCrafter-Fast** on the left and **Fast + Gate 2** on the right. The same camera commands can produce different apparent motion and occlusion. These free trajectories have no frame-aligned ground truth, so the comparisons are qualitative.

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/pines.mp4"><img src="assets/pines.webp" width="100%" alt="Coastal pines"><br><b>Coastal pines</b></a> · 49.5 s<br>At 33.8 s a trunk fills the left view. On the right the beach and water remain visible beyond two pines.</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/crossing.mp4"><img src="assets/crossing.webp" width="100%" alt="Street crossing"><br><b>Street crossing</b></a> · 41.25 s<br>At 25.4 s a green bike lane meets the crosswalk on the left. Yellow lane markings and turn arrows occupy that area on the right.</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/tower.mp4"><img src="assets/tower.webp" width="100%" alt="Above the towers"><br><b>Above the towers</b></a> · 16.5 s · excerpt<br>At 13.6 s the turret is still visible on the left. On the right it has nearly passed out of view and the flagpole is centered.</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/ruins.mp4"><img src="assets/ruins.webp" width="100%" alt="Hilltop fortress"><br><b>Hilltop fortress</b></a> · 16.5 s<br>At 13.8 s the hillside is visible behind the outer wall on the left. Masonry fills much of the right view.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/hills.mp4"><img src="assets/hills.webp" width="100%" alt="Hillside trail"><br><b>Hillside trail</b></a> · 16.5 s<br>At 11.1 s a walker in purple reaches the far edge of the left frame. The right frame shows only the hillside and trees.</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/reef.mp4"><img src="assets/reef.webp" width="100%" alt="Shallow water"><br><b>Shallow water</b></a> · 16.5 s<br>At 14.1 s a bright patch spreads across the bottom left. The right view resolves a row of sand ridges and dark rocks.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/palms.mp4"><img src="assets/palms.webp" width="100%" alt="Palm court"><br><b>Palm court</b></a> · 16.5 s<br>At 14.1 s the upper windows are visible on the left. The right view has cleared the eaves and reveals the flat roof.</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/neon.mp4"><img src="assets/neon.webp" width="100%" alt="Light corridor"><br><b>Light corridor</b></a> · 20 s · excerpt<br>At 17.1 s the vertical strips extend to the bottom on the left. On the right they end above a dark wall.</td>
</tr>
</table>

Previews show excerpts at normal speed. Select any image for its MP4. Videos were generated offline and play at 16 fps. Original frame numbers appear at the top right. [ZIP · Videos and documentation](https://github.com/czhang1124/WorldCrafter-Geo/archive/refs/heads/main.zip)

## Method and results

Native memory carries recent generations forward. The extra branch encodes earlier observations for the target camera, adds a learned source embedding to 3,840 visual tokens and joins them with the native sequence for attention. LoRA applies only to projections of external tokens. Training updates **25,891,840 parameters** over 1,000 steps with the backbone frozen.

| Base evaluation | Metric ↓ | Native | + Gate 2 |
| :--- | :--- | ---: | ---: |
| SUScape · held-out views in 8 selected scenes | Full-frame LPIPS | 0.749 | **0.513** |
| Argoverse 2 · static blind regions in 12 scenes | LPIPS | 0.749 | **0.689** |
| Argoverse 2 · real endpoints of 6 long trajectories | MAE | 0.1831 | **0.1318** |

Mean error against real endpoints drops by **28.0%**. When the first generated view serves as the reference, the native model has lower LPIPS. The two evaluations measure fidelity to the real scene and consistency with a previous generation, respectively.

[Data processing, training and ablations](EXPERIMENTS.en.md)

<a id="references"></a>

## References and data

1. Wangbo Yu et al. [WorldCrafter: Consistent Video World Model with Implicit 3D-aware Memory](https://arxiv.org/abs/2609.24984). 2026. [GitHub](https://github.com/TencentARC/WorldCrafter) · [Project](https://drexubery.github.io/WorldCrafter/)
2. [SUScape · SUSTech campus dataset manual](https://intelligent-data-analysis-cse5002.github.io/Intelligent-Data-Analysis/modules/suscape-dataset-manual.html).
3. Benjamin Wilson et al. [Argoverse 2: Next Generation Datasets for Self-Driving Perception and Forecasting](https://www.argoverse.org/av2.html). [Crossing clip attribution and license](EXPERIMENTS.en.md#credits)

An independent course project built on WorldCrafter. This release contains generated comparisons, technical notes and evaluation records. Training and inference code, checkpoints and source datasets are not included.
