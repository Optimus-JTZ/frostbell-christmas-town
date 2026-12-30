# 窗外的圣诞小镇 · Frostbell

[正式游戏](https://fach93az.qwenwork.host/) · [下载备份](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases) · [下载整个源码仓库](https://github.com/Optimus-JTZ/frostbell-christmas-town/archive/refs/heads/main.zip)

一款支持键盘、触屏和摄像头手势的 3D 圣诞探索游戏。搭上星光号，和小企鹅一起逛小镇，做姜饼人、拼火车、乘纸飞机旅行。模型使用 Blender 制作，网页端以 Three.js 渲染。

**原创代码采用 [MIT 许可证](LICENSE)，允许商业使用和修改，须保留版权与许可声明。** 音乐、美术、角色、3D 模型等素材不包含在 MIT 授权内，第三方内容按各自许可使用。详见 [许可与署名](NOTICE.md)。

## 阅读和运行源码

从 [src/app.js](src/app.js) 进入游戏，查看 [场景与镜头](src/town-walk.js)、[小屋漫游](src/lodge-walk.js)、[手势](src/hands.js)、[棋类规则](src/board-rules.js) 或 [任务路线](src/star-route.js)。

下载仓库并解压后，用 Python 3.11 或更高版本在仓库根目录运行以下命令。

```bash
python dev.py
```

在浏览器打开 [本机预览](http://127.0.0.1:8080/)。修改 `src/` 后刷新即可。端口冲突时使用 `python dev.py --port 8090`。不需要安装 npm 依赖，服务器仅监听本机。它会将 01 至 05 号分包里的资源解压到临时目录，退出时清理。第三方组件和模型数据仍放在资源包中。

## 还原完整制作工程

[下载与恢复指南](下载与恢复.md) · [发布版、旧版、画册和截图](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases/tag/v2026.12.30)

`restore.py` 还原的是 2026 年 12 月 30 日的开发快照。要调试当前分支的源码，请使用上面的 `dev.py`。

### 从备份还原

1. **找回源码**　点绿色的 **Code → Download ZIP**，将仓库解压到本机，例如 `D:\Games`。保持所有编号压缩包位于同一目录。
2. **还原目录**　安装 Python 3.12，在 `restore.py` 所在目录打开 PowerShell，依次运行下方命令。还原脚本只读本地压缩包，核对 SHA-256 后解压，不会静默覆盖已修改的源码。
3. **继续开发**　进入 `Frostbell/网页` 编辑。预览时使用终端打印的本机地址，按 Ctrl+C 结束服务。恢复源码不需要千问账号和 Blender。

```powershell
python -X utf8 restore.py
Set-Location Frostbell
python -X utf8 start.py --no-browser
```

## 分包索引

| 编号 | 内容 |
| --- | --- |
| 01 Code | 游戏代码、拖动与手势、学习题库、关卡、制作脚本、开发文档、重建工具、静音测试器 |
| 02 Models | 场景模型与烘焙光照数据 |
| 03 Sound | 已制作的配乐、音效、游戏英语语音 |
| 04 Artwork | 圣诞小镇、室内场景和互动素材 |
| 05 Gestures | 本地手势识别依赖和 WASM |
| 06 Design | 原始图像、字体、邀请函与设计资料 |
| 07 Blender | 47 个可编辑 Blender 工程，其中包括宣传片制作工程 |
| 08 Lights | 烘焙场景数据和灯光缓存 |

编号 01 到 05 是核心运行包。按用途下载时保留 `PACKS.json` 和 `restore.py`，有相同编号的多个压缩包建议一起下载。只想拿到开发文档，可直接解压 01-Code.zip，在根目录找到开发文档索引。Blender 版本为 4.5 LTS。

## 离线与发布

- 还原源码后运行 `python -X utf8 制作/打包网页.py` 生成离线版，再打开 `今夜，星星坐火车回家.html`。
- 发布用的 V2 目录与开发源码有分包和界面差异。参考 [重建与发布](重建与发布.md)，上线前确认域名仍是 `fach93az.qwenwork.host`。
- [Releases](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases) 存放另行上传的独立归档。若使用完整包 Frostbell-Developer.zip，请在该包内运行 `python -X utf8 恢复.py --unpack` 校验整套文件并还原千问 V2。编号分包使用本页的 `restore.py`。
- 云端不含私人相册、电脑凭据、个人配音母带或大体积宣传视频。影视制作记录里的外部依赖需从原始制作工作区恢复。浏览器内的个人存档与本项目分开。
