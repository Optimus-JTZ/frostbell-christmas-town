# 窗外的圣诞小镇 · Frostbell

[正式游戏](https://fach93az.qwenwork.host/) · [下载备份](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases) · [下载整个源码仓库](https://github.com/Optimus-JTZ/frostbell-christmas-town/archive/refs/heads/main.zip)

2026 年 12 月 30 日的私有开发备份。游戏发布在千问办公，源码、建模和制作文档保存在此。Copyright © 柱子AI · 2026。

## 重装后重新打开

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
