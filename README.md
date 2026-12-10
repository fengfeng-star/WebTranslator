# WebTranslator

**WebTranslator** 是一个基于浏览器扩展的网页划词翻译工具。

用户可以选中网页中的文本，通过鼠标右键菜单触发翻译，并在选中文字附近弹出翻译窗口，显示翻译结果。

项目使用有道智云文本翻译 API 提供翻译能力，通过 Python Flask 搭建本地后端服务，并使用 SQLite 数据库存储用户收藏的内容。

**当前版本：v1.1**

---

## 1. 项目功能

### 划词翻译

- 选中网页中的文本后，通过右键菜单触发翻译
- 在选中文字附近显示翻译窗口
- 调用有道智云翻译 API 获取翻译结果
- 显示原文和翻译结果
- 支持点击关闭按钮关闭翻译窗口
- 点击翻译窗口以外的页面区域时自动关闭窗口
- 根据选中文字的位置调整窗口位置，尽量避免窗口超出浏览器可视区域

### 收藏功能

- 在翻译窗口中点击 `☆` 收藏当前内容
- 收藏成功后显示 `★`
- 再次点击可以取消收藏
- 收藏内容包括：
  - 原文
  - 翻译结果
  - 来源网页
  - 收藏时间
- 点击「收藏本」打开收藏页面
- 在收藏页面查看所有收藏内容
- 支持修改收藏内容的译文
- 支持删除收藏
- 删除后更新页面并显示操作提示
- 使用 SQLite 数据库存储收藏数据

---

## 2. 技术栈

| 技术 | 用途 |
| --- | --- |
| HTML | 构建翻译窗口和收藏页面的页面结构 |
| CSS | 设置翻译窗口和收藏页面的样式 |
| JavaScript | 实现浏览器扩展交互、翻译请求和收藏功能 |
| Python | 编写后端程序 |
| Flask | 搭建本地 HTTP 后端接口 |
| Requests | 由后端向有道翻译 API 发送 HTTP 请求 |
| python-dotenv | 从 `.env` 文件读取 API 配置 |
| Flask-CORS | 处理浏览器请求后端时的跨域访问 |
| SQLite | 存储和管理收藏数据 |
| SQL | 实现收藏数据的增删改查 |
| Youdao Translation API | 提供文本翻译服务 |

---

## 3. 项目结构

```text
WebTranslator/
├── backend/
│   ├── app.py              # Flask 后端，处理翻译和收藏相关请求
│   ├── database.py         # SQLite 数据库操作
│   └── .env                # 有道 API 密钥配置（不上传到 GitHub）
│
├── database/
│   └── schema.sql          # 收藏数据表结构
│
├── manifest.json           # 浏览器扩展配置
├── background.js           # 创建右键菜单并向内容脚本发送消息
├── content.js              # 创建翻译窗口、发送翻译请求和处理收藏
├── style.css               # 翻译窗口样式
│
├── favorites.html          # 收藏本页面
├── favorites.js            # 收藏内容的读取、显示、修改和删除
├── favorites.css           # 收藏页面样式
│
├── .gitignore              # Git 忽略规则
└── README.md               # 项目说明文档
```

运行项目后，SQLite 数据库文件 `favorites.db` 会在配置的数据库路径下生成，用于保存收藏记录。该文件属于本地数据，不需要上传到 GitHub。

---

## 4. 环境准备

运行项目之前，需要准备：

- Windows、macOS 或 Linux 系统
- Chrome 或 Microsoft Edge 浏览器
- Python 3
- Git（可选，用于管理和上传项目）

---

## 5. 安装与配置

### 5.1 获取项目

可以下载 GitHub 仓库的 ZIP 压缩包并解压，也可以使用 Git 克隆：

```bash
git clone https://github.com/fengfeng-star/WebTranslator.git
cd WebTranslator
```

### 5.2 安装 Python 依赖

在项目根目录打开终端，执行：

```bash
pip install flask requests python-dotenv flask-cors
```

### 5.3 配置有道 API 密钥

在 `backend` 文件夹中创建 `.env` 文件，填写自己的有道智云应用信息：

```text
YOUDAO_APP_KEY=你的应用ID
YOUDAO_APP_SECRET=你的应用密钥
```

请将示例值替换为自己在有道智云平台获取的真实值。

**安全提示：**

- 不要把 `.env` 上传到 GitHub。
- 不要把 `AppSecret` 写入 `content.js`、`background.js` 等浏览器端代码。
- 请确认项目根目录的 `.gitignore` 包含以下规则：

```gitignore
.env
**/.env
database/favorites.db
```

---

## 6. 如何运行

### 6.1 启动 Python 后端

在项目根目录打开终端，执行：

```bash
python backend/app.py
```

如果启动成功，终端会显示类似：

```text
Running on http://127.0.0.1:5000
```

请保持这个终端窗口运行。

当前版本使用本地 Flask 服务，因此使用翻译和收藏功能时，后端必须处于运行状态。

SQLite 数据库用于保存收藏数据。首次运行时，程序会根据 `schema.sql` 初始化收藏数据表（前提是数据库初始化代码正常执行）。

### 6.2 在浏览器中加载扩展

以 Microsoft Edge 为例：

1. 在地址栏输入：

```text
edge://extensions/
```

2. 打开页面中的「开发人员模式」。
3. 点击「加载解压缩的扩展」。
4. 选择 WebTranslator 项目的根目录，也就是包含 `manifest.json` 的文件夹。
5. 加载成功后，浏览器扩展列表中会出现 WebTranslator。

Chrome 浏览器可以打开：

```text
chrome://extensions/
```

然后按照类似步骤加载项目文件夹。

### 6.3 使用划词翻译

1. 确保 Flask 后端正在运行。
2. 打开任意普通网页。
3. 使用鼠标选中需要翻译的文本。
4. 右键点击选中的文本。
5. 选择「翻译选中的文字」。
6. 等待翻译结果显示在弹出的窗口中。

### 6.4 使用收藏功能

翻译完成后，可以点击翻译窗口中的 `☆` 按钮收藏当前内容。

收藏成功后：

```text
☆
 ↓
★
```

收藏记录会通过 Flask 后端保存到 SQLite 数据库中。

点击「收藏本」可以打开收藏页面，查看已经收藏的内容。

收藏页面支持：

- 查看所有收藏记录
- 修改收藏内容的译文
- 删除不需要的收藏记录

---

## 7. 工作流程

### 7.1 划词翻译流程

```text
用户选中网页文本
        |
        v
background.js 接收右键菜单操作
        |
        v
content.js 创建翻译窗口
        |
        v
content.js 向 Flask 后端发送文本
        |
        v
Flask 后端生成签名并请求有道翻译 API
        |
        v
有道 API 返回翻译结果
        |
        v
Flask 将结果返回给 content.js
        |
        v
翻译窗口显示翻译结果
```

### 7.2 收藏流程

```text
翻译完成
    |
    v
用户点击收藏按钮
    |
    v
content.js 向 Flask 后端发送收藏请求
    |
    v
Flask 接收请求并调用 database.py
    |
    v
database.py 执行 SQL 语句
    |
    v
SQLite 数据库存储收藏记录
    |
    v
收藏成功
```

### 7.3 收藏本读取与管理流程

```text
用户打开收藏本
       |
       v
favorites.js 向 Flask 后端发送 GET 请求
       |
       v
Flask 调用 database.py 查询收藏记录
       |
       v
SQLite 返回数据
       |
       v
收藏页面显示所有收藏内容
       |
       +-------------------+
       |                   |
       v                   v
   修改收藏             删除收藏
       |                   |
       v                   v
   PUT 请求             DELETE 请求
       |                   |
       +---------+---------+
                 |
                 v
          Flask 调用数据库操作
                 |
                 v
          SQLite 更新数据
```

---

## 8. 数据库设计

项目使用 SQLite 保存收藏数据。

收藏数据表为 `favorites`，结构如下：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键，自动递增 |
| original_text | TEXT | 原文 |
| translation | TEXT | 翻译结果 |
| source_url | TEXT | 来源网页地址 |
| created_at | DATETIME | 收藏时间 |

数据库表结构定义在 `database/schema.sql` 中。

收藏数据的增删改查由 `backend/database.py` 负责，Flask 后端通过接口调用这些数据库操作。

---

## 9. 后端 API 接口

项目使用 Flask 提供 HTTP 接口，浏览器扩展通过 `fetch()` 与后端进行通信。

| 请求方法 | 接口地址 | 功能 |
| --- | --- | --- |
| POST | `/translate` | 翻译文本 |
| POST | `/api/favorites` | 添加收藏 |
| GET | `/api/favorites` | 获取所有收藏 |
| PUT | `/api/favorites/<id>` | 修改收藏译文 |
| DELETE | `/api/favorites/<id>` | 删除收藏 |

其中，收藏接口负责将浏览器端的操作转换为数据库操作：

- POST：新增收藏记录
- GET：查询收藏记录
- PUT：更新收藏记录
- DELETE：删除收藏记录

---

## 10. 后续计划

- 优化收藏状态的同步，避免重复收藏
- 完善翻译窗口的交互体验
- 优化收藏页面的布局和功能
- 探索更方便的翻译服务部署方式

---

**WebTranslator v1.1**

一个用于学习浏览器扩展开发、前后端交互与数据库操作的小项目。

丰丰正在学习中，欢迎批评指正！
