<div align="center">

# WorldCrafter-Geo

**相机转过一圈，还能找回原来的街景吗？**

[**观看全部视频**](https://worldcrafter-geo.spryboar2048.chatgpt.site/)　·　[**360° 回访**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#panorama)　·　[**下载 1 分 43 秒合辑**](https://raw.githubusercontent.com/czhang1124/WorldCrafter-Geo/main/assets/WorldCrafter-Geo.mp4)　·　[**实验记录**](EXPERIMENTS.md)　·　[**WorldCrafter 原项目**](https://github.com/TencentARC/WorldCrafter)

[![三个场景的同步对照，左边为原生模型，右边加入 Gate 2。点击播放长镜头](assets/reel.webp)](https://worldcrafter-geo.spryboar2048.chatgpt.site/)

左侧为原生 WorldCrafter，右侧在同一模型上加入 Gate 2 和历史图像。

</div>

从路口看过去，墙角挡住了店面。镜头转向右边时，模型可以画出一家很自然的店。但如果我们昨天刚经过这里，它能不能画出**昨天看到的那一家**？

我们在 [WorldCrafter](https://drexubery.github.io/WorldCrafter/) 原有的生成记忆之外，加了一路可以读取旧照片的记忆。我们给模型看的是此前拍到的画面和相机位姿，下一帧仍由模型生成。

## 先看两个长镜头

### 校园环视 · 53.625 秒

[![校园店面，左侧为 WorldCrafter-Base，右侧为 Base 加 Gate 2](assets/panorama.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#panorama)

[播放完整环视](https://worldcrafter-geo.spryboar2048.chatgpt.site/#panorama)　**WorldCrafter-Base** · SUScape

先看店门口的立柱、白车和绿篱。镜头就位后向右转一整圈。播放器里的「首次到达」和「回到原位」分别停在第 66 帧和第 858 帧，两次的目标机位相同。右侧还能看到门前的白车，店面前却多出了树干。这一帧里，找回的细节和新出现的偏差同时存在。

### 海岸松林 · 49.5 秒

[![海岸松林，左侧为 WorldCrafter-Fast，右侧为 Fast 加 Gate 2](assets/pines.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#pines)

[播放完整穿行](https://worldcrafter-geo.spryboar2048.chatgpt.site/#pines)　**WorldCrafter-Fast** · 24 段连续生成

相机沿海岸前进，侧移的同时转向海面，再转回松林。到第 34 秒，左侧树干几乎挡住了整个镜头，右侧仍能看到沙滩。这里没有逐帧实拍参照，可以观察遮挡和构图的变化，不能仅凭视野更开阔就断定轨迹更准。

## 更多场景

每张图都能直接打开对应镜头。播放器支持并排、滑动对比、单独观看和全屏连播。

| 场景 | 观察位置 |
| --- | --- |
| [![城堡上空](assets/tower.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#tower) | [**城堡上空**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#tower) · 16.5 秒节选<br>近处塔尖移过远处的天际线。 |
| [![十字路口](assets/crossing.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#crossing) | [**十字路口**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#crossing) · 41.25 秒<br>穿过斑马线，沿着路缘看街角的建筑。 |
| [![山间石堡](assets/ruins.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#ruins) | [**山间石堡**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#ruins) · 16.5 秒<br>从远处的山坡一直靠近石墙。 |
| [![光之城](assets/neon.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#neon) | [**光之城**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#neon) · 20 秒节选<br>看近处的灯带如何滑出画面。 |
| [![棕榈庭院](assets/palms.jpg)](https://worldcrafter-geo.spryboar2048.chatgpt.site/#palms) | [**棕榈庭院**](https://worldcrafter-geo.spryboar2048.chatgpt.site/#palms) · 16.5 秒<br>越过屋檐时，树冠从楼后露出来。 |

这五组都用 Fast。每组左右两侧共用起始图、提示词、相机指令和分段初始噪声。前 33 帧相同，从第 34 帧起右侧多用了一组历史图像。视频均为离线生成，按原速播放。角度读数表示给模型的相机指令。

## 我们改了什么

- **把不同来源的图像放到同一个坐标系里。** 车载视频有连续帧，校园数据只有间隔拍摄的照片。我们按时间戳关联图像、内参和位姿，统一裁切与坐标变换，再从过去的观测里找出对下一段有帮助的视角。
- **保留两路记忆。** 原生分支沿用模型已经生成的世界，外部分支提供更早观察到的细节。两路特征都按目标视角编码，在注意力层汇合。模型自己生成新画面，旧照片不直接覆盖输出。
- **只训练新增部分。** Gate 2 冻结原模型，在 158 处注意力投影上加入秩为 16 的 LoRA，连同来源标记共训练 25,891,840 个参数。训练进行了 1,000 步，对原生记忆看不到、历史照片却能覆盖的区域加倍计权。
- **把两种“记得”分开测。** 回访时，我们分别问画面像不像实拍，以及画面像不像模型上一次画出的结果。另设一组数量相近、地点不匹配的照片，检验收益是否来自正确的历史内容。

## 实验结果

下面的结果来自独立的 **Base** 对照实验。每行在相同目标帧、相同评测区域上比较两个模型，误差越低越好。

| 评测范围 | 指标 | 原生 Base | Base + Gate 2 |
| --- | --- | ---: | ---: |
| Argoverse 2，12 个场景的静态盲区 | LPIPS | 0.749 | **0.689** |
| Argoverse 2，6 条长轨迹的实拍终点 | MAE | 0.1831 | **0.1318** |
| SUScape，8 个入选场景的留出视角 | 整帧 LPIPS | 0.749 | **0.513** |

在六条长轨迹上，Gate 2 的回访终点与实拍之间的平均像素误差降低了 **28.0%**。如果拿模型自己第一次生成的画面当参照，原生模型反而更稳定。一个模型完全可能两次画出同一堵现实中不存在的墙。

[训练过程、对照设计和局限](EXPERIMENTS.md)　·　[数据来源与致谢](EXPERIMENTS.md#sources)　·　[演示页二维码](assets/demo-qr.png)　·　[仓库二维码](assets/github-qr.png)

---

本项目是基于腾讯 ARC 团队 WorldCrafter 的独立课程研究。当前公开演示视频、方法说明和评测结果，暂不发布训练与推理代码、权重或原始数据。
