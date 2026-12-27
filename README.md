# Mini Atoms Projects

**[应用广场](https://clarkliang.github.io/mini-atoms-projects/)** · **[线上工作台](https://clarkliang.github.io/mini-atoms/)** · [平台源码与设计](https://github.com/Clarkliang/mini-atoms#概要设计)

这里收录了用 Mini Atoms 生成并公开发布的网页应用。点击名称即可试用，无需登录或配置模型密钥。你也可以下载源码在本地运行，或导回工作台继续修改。

## 应用示例

- **[饮水打卡](https://clarkliang.github.io/mini-atoms-projects/71327298-4610-4c3f-bb49-e911470ea0c8/)** · [查看源码](projects/71327298-4610-4c3f-bb49-e911470ea0c8/)<br>
  目标设为 6 杯，记录 3 杯后改为 10 杯，水位会从 50% 降到 30%。
- **[旅行规划应用](https://clarkliang.github.io/mini-atoms-projects/d33599d8-5a2f-4cf3-95ed-586ca390a4b3/)** · [查看源码](projects/d33599d8-5a2f-4cf3-95ed-586ca390a4b3/)<br>
  添加两段行程，切换每日安排，查看总预算。
- **[纸间](https://clarkliang.github.io/mini-atoms-projects/1c352053-bfdd-4d20-8c0d-cb6463399216/)** · [查看源码](projects/1c352053-bfdd-4d20-8c0d-cb6463399216/)<br>
  设定阅读目标，记录已读页数，再撤销一次。
- **[奶茶果茶咖啡下单站](https://clarkliang.github.io/mini-atoms-projects/7da249c2-c57d-4e7b-ad22-eb43fea97190/)** · [查看源码](projects/7da249c2-c57d-4e7b-ad22-eb43fea97190/)<br>
  筛选饮品，加入购物车，调整数量查看总价。下单仅作演示，请使用测试数据。
- **[哆啦A梦主题介绍页](https://clarkliang.github.io/mini-atoms-projects/da8ba2e3-b93b-4ebe-91c5-fa06fb222ed1/)** · [查看源码](projects/da8ba2e3-b93b-4ebe-91c5-fa06fb222ed1/)<br>
  点击「换一个道具」，查看不同道具的用途。

完整列表见[应用广场](https://clarkliang.github.io/mini-atoms-projects/)。每次发布后，广场会自动更新。按 `/` 可聚焦搜索框，输入名称、简介中的关键词或项目 ID 即可查找应用。

## 运行或继续修改

### 在本地运行

1. [下载仓库 ZIP](https://github.com/Clarkliang/mini-atoms-projects/archive/refs/heads/main.zip) 并解压。在 [`projects/`](projects/) 中找到对应目录，目录名就是应用网址最后一段的项目 ID。
2. 保持 `index.html`、`styles.css` 和 `app.js` 在同一目录，用浏览器打开 `index.html`。无需启动工作台或后端服务。

### 导入工作台

1. 在应用的源码目录中打开 `source.json`，例如[饮水打卡的源码文件](projects/71327298-4610-4c3f-bb49-e911470ea0c8/source.json)。点击 GitHub 文件页的「Download raw file」下载，或直接使用解压后的同名文件。
2. 在[工作台](https://clarkliang.github.io/mini-atoms/)首页点击输入框旁的「＋」或「导入源码」，选择下载的文件。
3. 核对源码，确认可信后点击「信任并运行」。在预览中试用应用，切换到「代码」查看实现。

导入会在当前浏览器创建新项目，只包含这一版的 HTML、CSS 和 JavaScript，不会带入原项目的对话和版本历史。导入和预览无需口令，使用模型继续修改需要生成访问码。

## 发布与更新

分享单个应用时，复制它的页面地址即可。重新发布同一项目，访问地址保持不变。

```text
https://clarkliang.github.io/mini-atoms-projects/<projectId>/
```

在工作台确认发布后，系统依次更新两个分支。

1. **同步源码。** 将选定版本的四个文件写入 [`main` 分支](https://github.com/Clarkliang/mini-atoms-projects/tree/main/projects)的 `projects/<projectId>/` 目录。
2. **发布网页。** 将应用打包成单个静态页面，在 [`gh-pages` 分支](https://github.com/Clarkliang/mini-atoms-projects/tree/gh-pages)的同一次提交中更新 `<projectId>/index.html` 和广场首页 `index.html`。GitHub Pages 部署完成后即可访问。

只修改 `main` 不会更新线上页面。如果源码已同步但网页发布失败，可在工作台重新发布同一版本。

本仓库公开可见，源码和提交历史均可被访问。发布前请检查所选版本，移除密钥、口令和个人信息。发布需要独立的管理口令，配置和操作步骤见[工作台发布指南](https://github.com/Clarkliang/mini-atoms#发布到应用广场)。
