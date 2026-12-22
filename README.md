<h1 align="center">WorldCrafter-Geo</h1>
<p align="center"><strong>用带位姿的历史照片引导可控视频生成</strong></p>
<p align="center"><b>简体中文</b> · <a href="README.en.md">English</a></p>
<p align="center"><a href="https://czhang1124.github.io/WorldCrafter-Geo/"><b>项目主页</b></a>　·　<a href="https://czhang1124.github.io/WorldCrafter-Geo/#reel">45 秒短片</a>　·　<a href="https://czhang1124.github.io/WorldCrafter-Geo/#gallery">全部影片</a>　·　<a href="EXPERIMENTS.md">方法与实验</a>　·　<a href="https://github.com/TencentARC/WorldCrafter">原项目 ↗</a></p>

<p align="center"><a href="https://czhang1124.github.io/WorldCrafter-Geo/#reel"><img src="intro.webp" width="860" alt="从校园到海岸，点击进入宣传片详情"></a><br><sub>Gate 2 生成画面节选 · 点击播放完整短片</sub></p>

车头相机沿街行驶时，侧面的相机已经拍到了店铺。等镜头转向店面，原生 [WorldCrafter](https://drexubery.github.io/WorldCrafter/) 可以检索此前生成的画面，但这家店可能从未进入过生成历史。

**WorldCrafter-Geo** 增加了一条读取历史照片和相机位姿的记忆分支 **Gate 2**。生成器在保留原生记忆的同时，也能利用更早的真实观测。照片作为条件参与去噪，模型自行合成新的视角。

<a id="suscape"></a>

## SUScape · 回到同一机位

[![第四次回访，依次为实拍、原生 Base 和 Base 加 Gate 2](posters/return.jpg)](https://czhang1124.github.io/WorldCrafter-Geo/#return)

**[再访宣传栏](https://czhang1124.github.io/WorldCrafter-Geo/#return)**　镜头经历横移、转头、反向横移和绕行。第四次返回时，原生画面正对墙角，Gate 2 仍能看到树丛左侧的宣传栏和右侧的岗亭。窗框逐渐变亮，字样也有偏差。第 528 帧与实拍的整帧 MAE 从 0.2828 降至 0.1638。

<table>
<tr>
<td width="50%" valign="top"><a href="https://czhang1124.github.io/WorldCrafter-Geo/#panorama"><img src="posters/panorama-sm.jpg" width="100%" alt="沿街环视"><br><b>沿街环视 360° · Base</b></a><br>向右连续环视 49.5 秒，回到白车和橱窗前。店面再次出现，门前也多了一根树干。</td>
<td width="50%" valign="top"><a href="https://czhang1124.github.io/WorldCrafter-Geo/#windows"><img src="posters/windows-sm.jpg" width="100%" alt="红色围挡与上方竖窗"><br><b>围挡上方的窗格 · Fast</b></a><br>两边都生成了红色围挡。抬眼看上方，原生画面里是树丛，Gate 2 保留了一排竖窗。</td>
</tr>
</table>

[蓝白展板](https://czhang1124.github.io/WorldCrafter-Geo/#posters) · [弯道护栏](https://czhang1124.github.io/WorldCrafter-Geo/#railing) · [停车带](https://czhang1124.github.io/WorldCrafter-Geo/#parking) · [岗亭的 Fast 版本](https://czhang1124.github.io/WorldCrafter-Geo/#booth) · [桥下花坛](https://czhang1124.github.io/WorldCrafter-Geo/#garden)

## 城市街角与自由轨迹

| 影片 | 画面中可核对的细节 |
| --- | --- |
| [AV2 · 橙色路牌](https://czhang1124.github.io/WorldCrafter-Geo/#corner) | 航向指令相对起点最大变化 87.2°。回访时，路牌、商铺和雨篷能否一起出现？ |
| [AV2 · 斑马线](https://czhang1124.github.io/WorldCrafter-Geo/#walk) | 33 帧连续实拍。两路都画出了路口，却没能完整保留过街的行人和狗。 |
| [越过塔尖](https://czhang1124.github.io/WorldCrafter-Geo/#tower) · [海岸松林](https://czhang1124.github.io/WorldCrafter-Geo/#pines) | 两条 49.5 秒连续长镜头。近处的旗杆和树干掠过时，观察远处的天际线和海岸线。 |
| [从街角转入车道](https://czhang1124.github.io/WorldCrafter-Geo/#crossing) · [棕榈庭院](https://czhang1124.github.io/WorldCrafter-Geo/#palms) | 相同指令下，道路标线、树冠和屋檐的位置逐渐分开。 |

[片库](https://czhang1124.github.io/WorldCrafter-Geo/#gallery) 收录 14 条完整对比及 4 条早期作品，支持章节定位、全屏播放和关键帧滑动对比。双屏从左到右为原生模型和同一模型加 Gate 2。三屏在最左侧加入实拍。自由轨迹没有同步实拍，角度曲线表示输入指令。

## 方法与结果

- **数据处理**　按时间戳关联多相机图像、内参和位姿。裁切和缩放同步更新内参，按目标视角的几何覆盖筛选照片。
- **双路记忆**　两路特征在目标视角网格上编码。3,840 个外部视觉 token 带有独立的来源标记，低秩投影仅作用于这些 token。
- **训练**　冻结底模，训练 158 处秩为 16 的 LoRA 投影和来源标记，共 25,891,840 个参数。训练 1,000 步，对历史照片可覆盖的静态盲区加倍计权。

| 独立 Base 评测 | 指标 ↓ | 原生 | + Gate 2 |
| --- | --- | ---: | ---: |
| SUScape · 8 个入选场景 | 整帧 LPIPS | 0.749 | **0.513** |
| AV2 · 12 个未见场景 | 静态盲区 LPIPS | 0.749 | **0.689** |
| AV2 · 6 条长轨迹 | 实拍终点 MAE | 0.1831 | **0.1318** |

以实拍为参照，六条长轨迹的终点误差平均降低 **28.0%**。若改用模型首次生成的画面作参照，原生模型的 LPIPS 更低。回访时重复画出相似的外观，仍有可能偏离真实街景。表中数据来自 Base 实验，Fast 影片仅用于展示。

[训练与错配消融](EXPERIMENTS.md) · [逐帧对照记录](frames.csv) · [参考文献与署名](EXPERIMENTS.md#credits)

## 引用与数据

- Wangbo Yu et al. [WorldCrafter: Consistent Video World Model with Implicit 3D-aware Memory](https://arxiv.org/abs/2609.24984). 2026.
- 南方科技大学 [SUScape](https://intelligent-data-analysis-cse5002.github.io/Intelligent-Data-Analysis/modules/suscape-dataset-manual.html) · [Argoverse 2](https://www.argoverse.org/av2.html). AV2 相关画面经裁切、生成和对比剪辑，© 2021 Argo AI, LLC · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。

基于腾讯 ARC 团队 WorldCrafter 的独立课程研究。所有影片均为离线生成。当前公开展示页、视频及实验说明，暂不发布模型训练与推理代码、权重或原始数据集。
