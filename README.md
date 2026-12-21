<h1 align="center">WorldCrafter-Geo</h1>
<p align="center"><b>用带位姿的历史照片引导长视频生成</b></p>
<p align="center"><b>简体中文</b>　|　<a href="README.en.md">English</a></p>
<p align="center">
<a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/assets/WorldCrafter-Geo.mp4"><b>对比合辑 · 01:12</b></a>　·　
<a href="#suscape">SUScape</a>　·　
<a href="#worlds">更多场景</a>　·　
<a href="EXPERIMENTS.md">方法与实验</a>　·　
<a href="#references">参考文献</a>
</p>

[WorldCrafter](https://github.com/TencentARC/WorldCrafter) 能根据相机位姿，从已经生成的画面中找回场景细节。如果店面从未出现在这段视频里，另一台相机却拍到过它，这些照片能否帮助模型还原店面？

**WorldCrafter-Geo** 保留原生记忆，增加一条读取历史照片及其相机位姿的分支 **Gate 2**。两路特征在生成器的注意力层汇合。视频中的每一帧仍由模型生成。

<a id="suscape"></a>

## SUScape · 校园回访

**左侧为原生 WorldCrafter-Base，右侧为 Base + Gate 2。** 两侧共用起始画面、提示词、相机指令和初始噪声。前 33 帧完全相同，从第 34 帧起，右侧额外读取 9 张历史照片。

### 沿街店面 · 360° 环视　[000798 · 53.63 s ↗](https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/panorama.mp4)

[![同一店面，首次到达与转过一整圈后](assets/panorama.webp)](https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/panorama.mp4)

相机在 **4.06 秒** 对准店面，向右转一整圈，在 **53.56 秒** 回到相同机位。预览拼接了开头和结尾，点击画面可获取连续的 858 帧视频。

回到原位时，左侧一辆变形的蓝白色汽车遮住了门前区域。右侧仍能辨认出上方的店招、中间的绿篱和前景里的白车，但门前多出了两根树干。对照同机位实拍，末帧的平均绝对误差从 **0.2687 降到 0.2125**。

<details>
<summary>同机位定格对照 · 第 66 帧与第 858 帧</summary>

![上排为首次到达，下排为回访](assets/revisit.jpg)

右侧与实拍的误差从首次到达时的 0.1534 增至回访时的 0.2125。保留部分外观的同时，长时间生成仍然出现了漂移。

</details>

### 侧移与转向 · 两次回到原位

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/parking.mp4"><img src="assets/parking.webp" width="100%" alt="停车区 · 000806"><br><b>停车区 · 000806</b></a> · 12.38 s<br>第 66、132、198 帧，镜头三次对准同一排车。左侧红车逐渐驶远，黑车进入前景。右侧红色引擎盖始终在画面下沿，对面车列中的橙红色轿车也仍在原处。</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/barriers.mp4"><img src="assets/barriers.webp" width="100%" alt="施工路段 · 000092"><br><b>施工路段 · 000092</b></a> · 12.38 s<br>第 132 帧，左侧沿路缘望向远处的高楼，红色路障只露出一角。右侧路障横贯画面下半部，白色车尾后方能看到成排窗格。路障上的文字仍有变形。</td>
</tr>
</table>

[三个场景的 8 个实拍对照点](suscape.csv)　·　[评测方法](EXPERIMENTS.md#anchors)

<a id="worlds"></a>

## 长镜头与跨场景生成

以下 8 组使用 **WorldCrafter-Fast**。左侧为原生 Fast，右侧为 Fast + Gate 2。相同的相机指令也会生成不同的运动幅度和遮挡关系。这些自由轨迹缺少逐帧实拍，画面差异只作定性比较。

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/pines.mp4"><img src="assets/pines.webp" width="100%" alt="海岸松林"><br><b>海岸松林</b></a> · 49.5 s<br>33.8 秒，左侧被近处的树干遮满，右侧两棵松树之间仍可见沙滩和海面。</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/crossing.mp4"><img src="assets/crossing.webp" width="100%" alt="城市路口"><br><b>城市路口</b></a> · 41.25 s<br>25.4 秒，左侧绿色自行车道延伸到斑马线，右侧相应位置变成了黄色车道线和转向箭头。</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/tower.mp4"><img src="assets/tower.webp" width="100%" alt="塔楼上空"><br><b>塔楼上空</b></a> · 16.5 s · 节选<br>13.6 秒，左侧塔尖仍在画面内，右侧已经掠过塔尖，旗杆移到中央。</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/ruins.mp4"><img src="assets/ruins.webp" width="100%" alt="山间石堡"><br><b>山间石堡</b></a> · 16.5 s<br>13.8 秒，左侧能看到外墙后的山坡，右侧石墙已经占据大半个画面。</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/hills.mp4"><img src="assets/hills.webp" width="100%" alt="草坡步道"><br><b>草坡步道</b></a> · 16.5 s<br>11.1 秒，紫衣行人走到左侧画面的右边缘，同一时刻右侧画面里只有草坡和树林。</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/reef.mp4"><img src="assets/reef.webp" width="100%" alt="浅海沙纹"><br><b>浅海沙纹</b></a> · 16.5 s<br>14.1 秒，左下角出现一大片亮斑，右侧可以分辨出连续的沙脊和其间的暗色礁石。</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/palms.mp4"><img src="assets/palms.webp" width="100%" alt="棕榈庭院"><br><b>棕榈庭院</b></a> · 16.5 s<br>14.1 秒，左侧仍能看到二层窗户，右侧视线已经越过屋檐，露出平屋顶。</td>
<td width="50%" valign="top"><a href="https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/videos/neon.mp4"><img src="assets/neon.webp" width="100%" alt="霓虹街廊"><br><b>霓虹街廊</b></a> · 20 s · 节选<br>17.1 秒，左侧竖直灯带延伸至画面底部，右侧灯带在黑色墙面上方截断。</td>
</tr>
</table>

预览为原速节选。点击各组画面可打开对应 MP4，视频均为离线生成，播放帧率为 16 帧/秒，右上角标注原片帧号。 [ZIP · 全部视频与文档](https://github.com/czhang1124/WorldCrafter-Geo/archive/refs/heads/main.zip)

## 方法与结果

原生记忆负责延续刚刚生成的内容。外部分支按目标机位编码历史照片，在 3,840 个外部视觉 token 上加入来源标记，再与原生序列一起参与注意力计算。LoRA 只作用于外部 token 的投影。底模保持冻结，训练 1,000 步，共更新 **25,891,840 个参数**。

| Base 评测 | 指标 ↓ | 原生 | + Gate 2 |
| :--- | :--- | ---: | ---: |
| SUScape · 8 个入选场景的留出视角 | 整帧 LPIPS | 0.749 | **0.513** |
| Argoverse 2 · 12 个场景的静态盲区 | LPIPS | 0.749 | **0.689** |
| Argoverse 2 · 6 条长轨迹的实拍终点 | MAE | 0.1831 | **0.1318** |

长轨迹终点与实拍之间的平均误差降低了 **28.0%**。换一个参照，比较回访画面与首次生成画面的相似度，原生模型的 LPIPS 更低。两项结果分别反映实景还原和生成内容的自洽程度。

[数据处理、训练细节与消融实验](EXPERIMENTS.md)

<a id="references"></a>

## 参考文献与数据来源

1. Wangbo Yu et al. [WorldCrafter: Consistent Video World Model with Implicit 3D-aware Memory](https://arxiv.org/abs/2609.24984). 2026. [GitHub](https://github.com/TencentARC/WorldCrafter) · [Project](https://drexubery.github.io/WorldCrafter/)
2. [SUScape · 南方科技大学校园数据集使用说明](https://intelligent-data-analysis-cse5002.github.io/Intelligent-Data-Analysis/modules/suscape-dataset-manual.html).
3. Benjamin Wilson et al. [Argoverse 2: Next Generation Datasets for Self-Driving Perception and Forecasting](https://www.argoverse.org/av2.html). [城市路口视频及预览的署名与许可](EXPERIMENTS.md#credits)

本项目为基于 WorldCrafter 的独立课程研究。公开内容包括生成视频、方法说明与评测记录。训练及推理代码、权重和原始数据暂未发布。
