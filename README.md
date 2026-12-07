# 滚动播放

用 [ScrollyVideo](https://github.com/dkaoster/scrolly-video) 把滚动位置映射到视频进度。向下滚动前进，向上滚动倒放。浏览器支持 WebCodecs 时走库的 WebCodecs + Canvas 路径，按帧画到 canvas 上，倒放不依赖 `playbackRate`。

## 环境

- Node.js 20 及以上
- 页面必须通过 `http` 或 `https` 打开。不要用 `file://`，WebCodecs 解码会 `fetch` 视频，本地文件协议下会失败。
- WebCodecs 建议用 Chromium 内核浏览器（Chrome、Edge、Arc 等）。没有 `VideoDecoder` 时，库会退回 `<video>`：向前还能靠 `playbackRate`，向后只能跳 `currentTime`，倒放会明显变粗。

## 安装与本地运行

```bash
npm install
npm run dev
```

终端会打印本地地址，默认是 `http://127.0.0.1:5173`。用上面的浏览器打开。

构建后再预览：

```bash
npm run build
npm run preview
```

预览地址是 `http://127.0.0.1:4173`。

## 页面在做什么

`#track` 是一段很高的滚动轨道（800vh）。ScrollyVideo 把 `#scrolly-video` 设成吸顶、铺满视口。页面用和库相同的公式把轨道滚动百分比算出来，再调用 `setVideoPercentage(progress, { jump: true })` 把进度钉到那一帧。

库自带的 `trackScroll` 每次滚动都会新开一段过渡，而且不会取消已经排进帧循环的上一段。快速向上滚时，上一段会把新的倒放过渡取消掉，画面停在旧帧。所以这里关掉 `trackScroll`，改由 `setVideoPercentage` 跳到目标帧。解码、画布和吸顶容器仍然是 ScrollyVideo。

- `useWebCodecs: true`
- 解码完成后 `<video>` 被藏起来，画面由 canvas 逐帧绘制
- 向下滚动前进，向上滚动倒放，进度和滚动位置一一对应

顶部细线是当前进度。提示在第一次滚动后会变淡。

## 视频文件

页面播放的是 `public/video.mp4`。

附件原片是 HEVC（`hvc1`），保存在 `sources/attached-original.mp4`，字节与上传文件一致。ScrollyVideo 0.0.24 的 WebCodecs 解复用只读 H.264 的 `avcC`，并且取 `moov` 里第一条轨道。原片是 HEVC，还有一条 AAC 音轨，这条路径会直接失败，然后退回 `<video>`。

`public/video.mp4` 是同一段画面的 H.264（`avc1`，960×720，24fps，241 帧）重新编码：去掉音轨，让视频轨道排在第一位，并加上 `faststart`。页面引用的是这个文件，不是另一段素材。
