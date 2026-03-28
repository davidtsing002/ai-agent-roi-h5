# AI Agent ROI 评估 H5 部署指南

## 项目文件
```
ai-agent-roi-h5/
├── index.html          # 首页（欢迎页）
├── survey.html         # 问卷页（5步骤）
├── result.html         # ROI报告页
└── js/
    └── roi-calculator.js  # 计算引擎
```

## 部署到腾讯云静态网站（推荐）

### 方式一：腾讯云 COS 对象存储（最简单）
1. 登录 https://console.cloud.tencent.com/cos
2. 创建存储桶 → 选「公有读私有写」
3. 开启「静态网站」功能，索引页填 `index.html`
4. 上传 4 个文件（保持 js/ 目录结构）
5. 绑定自定义域名（可选）→ 配置HTTPS

### 方式二：GitHub Pages（免费）
1. 新建 GitHub 仓库
2. 上传所有文件
3. Settings → Pages → Deploy from branch → main
4. 访问 https://你的用户名.github.io/仓库名/

### 方式三：Vercel（最快，自带HTTPS）
1. 访问 https://vercel.com
2. 导入 GitHub 仓库
3. 一键部署，自动分配域名

---

## 使用前必改项目

打开 `result.html`，搜索 `your_wechat_id`，替换为你的真实微信号：
```javascript
alert('📱 请联系我们的AI顾问：\n\n微信：你的微信号\n电话：你的电话');
```

---

## 在微信内分享

部署完成后，把链接发给任何人，微信内打开即可使用，无需安装，无限制分享。
