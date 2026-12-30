# 游戏源码

从 [app.js](app.js) 开始阅读。下载仓库后，在上一级目录运行 `python dev.py`，打开 http://127.0.0.1:8080/ 即可预览。资源和第三方库由启动脚本从 01 至 05 号分包读取。

| 模块 | 入口 |
| --- | --- |
| 银河开场与圣诞树 | [cosmic-rail.js](cosmic-rail.js) · [fir.js](fir.js) |
| 小镇与室内漫游 | [town-walk.js](town-walk.js) · [lodge-walk.js](lodge-walk.js) |
| 纸飞机与手势 | [air-post.js](air-post.js) · [hands.js](hands.js) |
| 游戏与学习 | [arcade.js](arcade.js) · [little-lessons.js](little-lessons.js) |
| 任务与伙伴 | [star-route.js](star-route.js) · [street-friends.js](street-friends.js) |

原创代码按 [MIT](../LICENSE) 授权。素材和第三方内容见 [许可说明](../NOTICE.md)。
