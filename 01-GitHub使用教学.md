# 第 2 讲：GitHub 与 Pages 发布

> 课程：人工智能  
> 主题：Git、GitHub 与团队协作入门  
> 学习目标：能管理自己的代码版本，能把项目托管到 GitHub，并通过分支、Issue 和 Pull Request 完成一次基本协作。

---

## 1. 先分清 Git 和 GitHub

| 名称 | 是什么 | 主要作用 |
| --- | --- | --- |
| Git | 运行在电脑上的版本控制工具 | 记录代码每次修改，支持恢复、分支与合并 |
| GitHub | 基于 Git 的代码托管与协作平台 | 在线保存仓库，开展团队协作、问题讨论和代码审查 |

一句话理解：

- **Git 负责“管理版本”**。
- **GitHub 负责“托管项目并组织协作”**。
- 使用 GitHub 不一定要很熟悉 Git 命令，但理解 Git 的基本模型会明显减少出错。

### 仓库、提交和分支

- **仓库（Repository / Repo）**：一个受 Git 管理的项目目录，包含全部文件及其版本历史。
- **提交（Commit）**：一次被记录的修改快照，也是版本历史中的一个节点。
- **分支（Branch）**：从某条版本历史分出的独立开发线，适合开发新功能或修复问题。
- **远程仓库（Remote）**：托管在网络平台上的仓库，通常命名为 `origin`。
- **工作区、暂存区、本地仓库**：
  - 工作区：正在编辑的文件。
  - 暂存区：准备写入下一次提交的修改。
  - 本地仓库：已经形成的提交历史。

Git 的基本路径：

```text
修改文件 → git add → 暂存区 → git commit → 本地仓库 → git push → GitHub
```

---

## 2. 第一次使用前的配置

安装 Git 后，在终端中设置提交者信息：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

检查配置：

```bash
git config --global --list
```

建议同时设置默认分支名：

```bash
git config --global init.defaultBranch main
```

说明：

- `user.name` 和 `user.email` 会写入提交记录，不是登录 GitHub 的账号密码。
- 推荐让这里的邮箱与 GitHub 账号邮箱一致。
- 不应把密码、访问令牌、API Key 写进仓库。

---

## 3. 创建并管理本地仓库

### 3.1 新建仓库

```bash
mkdir my-project
cd my-project
git init
```

`git init` 会在目录中创建隐藏的 `.git` 文件夹。它保存版本历史，不能随意删除。

### 3.2 查看状态

```bash
git status
```

常见文件状态：

- **Untracked**：Git 尚未跟踪的新文件。
- **Modified**：已跟踪文件发生了修改。
- **Staged**：修改已放入暂存区，等待提交。
- **Unmodified**：文件与最近一次提交一致。

### 3.3 暂存并提交

暂存一个文件：

```bash
git add filename.py
```

暂存全部修改：

```bash
git add .
```

提交：

```bash
git commit -m "Add data preprocessing script"
```

查看提交历史：

```bash
git log --oneline --graph --decorate --all
```

### 3.4 好提交的习惯

一次提交应只解决一个清晰的问题。提交信息建议使用“动词 + 对象”的短句，例如：

- `Add model training script`
- `Fix missing-value handling`
- `Update README installation steps`
- `Refactor loss calculation`

避免使用 `update`、`修改一下`、`final`、`final2` 这类无法说明内容的提交信息。

---

## 4. 把本地项目发布到 GitHub

### 方法一：先在 GitHub 创建空仓库，再连接本地目录

1. 在 GitHub 点击 **New repository**。
2. 填写仓库名，选择 Public 或 Private。
3. 不要同时勾选自动创建 README、`.gitignore` 和 License，否则远程仓库不是完全空的。
4. 复制仓库地址，在本地执行：

```bash
git remote add origin https://github.com/用户名/仓库名.git
git branch -M main
git push -u origin main
```

参数解释：

- `remote add`：给远程仓库起名 `origin`。
- `branch -M main`：把当前分支命名为 `main`。
- `push`：把本地提交上传到远程。
- `-u`：建立本地分支与远程分支的跟踪关系，以后通常直接执行 `git push` 即可。

查看远程地址：

```bash
git remote -v
```

### 方法二：直接克隆已有仓库

```bash
git clone https://github.com/用户名/仓库名.git
cd 仓库名
```

克隆会同时得到项目文件、历史记录和远程仓库配置。

### HTTPS 与 SSH

- **HTTPS**：初次配置简单，通常使用浏览器授权或个人访问令牌（PAT）。
- **SSH**：需要生成密钥并把公钥添加到 GitHub，配置完成后推送更方便。

课堂和初学阶段使用 GitHub Desktop、VS Code 的 Git 面板或 HTTPS 都可以，但应理解界面背后的操作仍然对应 `add`、`commit`、`push` 和 `pull`。

---

## 5. 日常同步：Pull 与 Push

开始工作前先获取远程更新：

```bash
git pull
```

完成并提交本地修改后再上传：

```bash
git push
```

推荐习惯：

```text
拉取更新 → 修改代码 → 查看状态和差异 → 暂存 → 提交 → 推送
```

对应命令：

```bash
git pull
git status
git diff
git add .
git commit -m "Describe the change"
git push
```

`git diff` 只显示尚未暂存的修改；`git diff --staged` 显示已经暂存的修改。

---

## 6. 分支与 Pull Request 协作流程

直接在 `main` 分支上开发容易影响稳定版本。团队项目通常这样做：

```bash
git switch -c feature/data-cleaning
```

修改并提交后，将新分支推送到 GitHub：

```bash
git push -u origin feature/data-cleaning
```

随后在 GitHub 上打开这个分支，点击 **Compare & pull request**，填写：

- 标题：这次改动解决了什么问题。
- 说明：改了什么、为什么改、如何测试。
- 关联问题：例如 `Closes #12`。
- 审查者：需要检查代码的人。

完整协作流程：

```text
Issue 说明任务
    ↓
从 main 创建功能分支
    ↓
开发、提交、推送
    ↓
创建 Pull Request
    ↓
代码审查与修改
    ↓
合并到 main
    ↓
删除已合并的功能分支
```

### Issue、Pull Request 和 Merge 的区别

| 名称 | 用途 |
| --- | --- |
| Issue | 记录任务、问题、建议或讨论 |
| Pull Request（PR） | 请求把某个分支的修改合并到目标分支，并提供审查与讨论入口 |
| Merge | 将已经审核通过的修改正式合并 |

Pull Request 不是“上传代码”的同义词。代码已经通过 `push` 上传后，PR 才是“请求合并并接受审查”的步骤。

---

## 7. 在 GitHub 网页上完成常见操作

### 创建仓库

点击右上角 **+ → New repository**，设置名称、可见性和初始化文件。

### 编辑和新增文件

在仓库页面点击 **Add file → Create new file** 或打开文件后点击铅笔按钮。网页编辑后仍需填写提交信息并选择目标分支。

### 上传文件

点击 **Add file → Upload files**。网页上传适合少量小文件，不适合大规模数据集。

### 下载项目

可以：

- 使用 `git clone` 获取完整版本历史。
- 点击 **Code → Download ZIP** 下载当前文件快照；ZIP 中不包含 Git 历史，也不能直接像克隆仓库一样更新。

### 使用 README

`README.md` 是项目的首页说明，通常包含：

1. 项目简介。
2. 环境与依赖。
3. 安装步骤。
4. 运行示例。
5. 目录结构。
6. 实验结果或截图。
7. 引用方式和许可证。

---

## 8. 冲突：为什么会产生，如何处理

当两个分支修改了同一文件的同一部分，Git 无法自动判断应该保留哪一版，就会产生冲突。执行 `pull`、`merge` 或 `rebase` 时都可能遇到。

冲突文件中会出现类似标记：

```text
<<<<<<< HEAD
本地分支中的内容
=======
另一个分支中的内容
>>>>>>> feature-branch
```

处理步骤：

1. 打开冲突文件，理解两边的修改。
2. 手动编辑成最终需要的内容。
3. 删除 `<<<<<<<`、`=======`、`>>>>>>>` 标记。
4. 运行测试，确认结果正确。
5. 暂存并提交：

```bash
git add 冲突文件
git commit
```

处理冲突时不要机械地只保留一边，应先理解双方改动的目的。

---

## 9. 撤销与回退

### 工作区文件改坏了

```bash
git restore filename.py
```

这会丢弃该文件尚未提交的修改，执行前要确认内容确实不需要保留。

### 已暂存，想移出暂存区

```bash
git restore --staged filename.py
```

文件内容不会被删除，只是不再处于待提交状态。

### 想修改最近一次提交

```bash
git commit --amend
```

仅适合该提交还没有被其他人使用的情况。如果提交已经共享，优先追加新提交。

### 撤销已经推送到远程公共分支的提交

```bash
git revert <commit-id>
```

`revert` 会创建一个反向修改的新提交，不会改写公开的历史，更适合团队仓库。

### 不要随意使用

```bash
git reset --hard
```

它会丢弃工作区修改，风险较高。不要用它来代替正常的检查、暂存和提交。

---

## 10. 人工智能项目中应纳入版本管理的文件

适合提交：

- Python 脚本、配置文件和实验参数。
- `README.md` 与使用说明。
- `requirements.txt`、`environment.yml` 或 `pyproject.toml`。
- 小型测试数据。
- 实验结果摘要、图表与必要说明。
- Notebook 的清理版本（必要时清除过大的输出）。

不应直接提交：

- 密码、Token、API Key、`.env` 文件。
- 大型原始数据集。
- 模型权重和体积很大的检查点。
- 缓存、临时文件、虚拟环境和编辑器配置。
- 含有个人隐私或未授权数据的内容。

### `.gitignore` 示例

```gitignore
# Python
__pycache__/
*.py[cod]
.venv/
.pytest_cache/

# 环境和密钥
.env

# 数据和模型
data/raw/
checkpoints/
*.pth
*.pt
*.ckpt

# 编辑器与系统文件
.vscode/
.idea/
.DS_Store
Thumbs.db
```

补充说明：

- `.gitignore` 只对尚未被 Git 跟踪的文件生效。
- 如果敏感文件已经提交，删除文件还不够，应立刻更换泄露的密钥并清理历史。
- 大型文件确有共享需求时，可使用 Git LFS，但普通代码笔记不必一开始就引入。

---

## 11. Markdown 速查

```markdown
# 一级标题
## 二级标题
### 三级标题

**加粗**
*斜体*
`行内代码`

- 无序列表
1. 有序列表

[链接文字](https://github.com)

![图片说明](images/result.png)

> 引用内容
```

代码块可标注语言，以获得语法高亮：

````markdown
```python
print("Hello, GitHub")
```
````

---

## 12. 常见错误与排查

| 现象 | 常见原因 | 处理方向 |
| --- | --- | --- |
| `not a git repository` | 当前终端不在仓库目录 | 进入项目目录，或检查是否执行过 `git init` |
| `nothing to commit` | 没有新修改，或修改已经提交 | 运行 `git status` 查看当前状态 |
| `remote origin already exists` | 已经配置过名为 `origin` 的远程地址 | 用 `git remote -v` 检查，必要时修改地址 |
| `rejected ... non-fast-forward` | 远程已有本地没有的提交 | 先 `git pull`，解决可能的冲突，再 `git push` |
| `Authentication failed` | 密码、令牌或授权方式不正确 | 使用 GitHub 授权、PAT 或正确配置 SSH |
| 文件已加入 `.gitignore` 但仍显示 | 文件已经被 Git 跟踪 | 使用 `git rm --cached` 取消跟踪，再提交 |
| 切换分支失败，提示本地修改会被覆盖 | 未提交的修改与目标分支冲突 | 先提交、暂存或恢复修改，再切换分支 |

排查问题的第一步通常是：

```bash
git status
```

不要在不了解当前分支和文件状态时直接强行覆盖或重置。

---

## 13. 课堂练习

### 练习一：个人仓库

1. 创建本地目录并初始化仓库。
2. 新建 `README.md` 和一个 Python 文件。
3. 完成第一次提交。
4. 在 GitHub 创建空仓库并推送。
5. 在网页上修改 `README.md`，再在本地执行 `git pull` 获取变化。

### 练习二：分支与 Pull Request

1. 从 `main` 创建 `feature/hello-github` 分支。
2. 在新分支中新增一个说明文件。
3. 提交并推送该分支。
4. 在 GitHub 创建 Pull Request。
5. 自查改动后合并到 `main`。

### 练习三：保护人工智能项目

为一个假想的目标检测项目编写 `.gitignore`，至少排除：

- Python 缓存。
- 虚拟环境。
- `.env` 密钥文件。
- 原始数据集。
- 模型权重。

---

## 14. GitHub Pages：把仓库发布成网站

GitHub Pages 可以把仓库中的静态文件（HTML、CSS、JavaScript、Markdown 转成的页面）发布到公网。它适合课程笔记、作品集、项目介绍和不需要数据库的轻量工具。

### 静态网站适合什么

- 内容展示、个人主页与文档；
- 前端计算和小型演示工具；
- 读取公开 JSON、Markdown 或图片的项目；
- 不需要服务端私密逻辑的网站。

如果项目需要保管 API Key、验证用户、多人写入数据库或处理私密数据，就需要真正的后端服务，不能把秘密直接放进静态网站。

### 基本发布流程

1. 把网站入口命名为 `index.html`，并放在发布目录根级。
2. 提交并推送文件到 GitHub 的 `main` 分支。
3. 打开仓库 **Settings → Pages**。
4. 选择“从分支部署”，指定 `main` 和根目录 `/`；也可以选择 GitHub Actions 工作流。
5. 等待构建完成，打开 `https://用户名.github.io/仓库名/`。

本项目地址是：

```text
https://1w1016.github.io/ai-course-notes/
```

### 相对路径很重要

GitHub Pages 项目通常运行在 `/仓库名/` 子路径下，而不是网站根路径。因此资源地址应优先使用相对路径：

```html
<link rel="stylesheet" href="styles.css">
<script src="app.js"></script>
<img src="assets/preview.png" alt="项目预览">
```

如果写成 `/styles.css`，浏览器会到域名根目录寻找文件，项目仓库部署时很可能出现 404。

### Pages 常见问题

| 现象 | 常见原因 | 检查方向 |
| --- | --- | --- |
| 打开后 404 | Pages 未启用、分支或目录选错 | 检查 Settings → Pages 与构建记录 |
| 页面存在但 CSS/JS 丢失 | 使用了错误的绝对路径 | 检查大小写和相对路径 |
| 已经推送但网页没变化 | Pages 仍在构建或浏览器缓存 | 查看最近部署，强制刷新 |
| Markdown 文件无法读取 | 直接双击本地文件时浏览器限制 `fetch` | 用本地静态服务器或在线页面预览 |
| 所有环境都正常但 Secrets 丢失 | 静态页面没有服务端 | 密钥应由后端保管 |

> Pages 的便利来自“静态”，限制也来自“静态”。理解这条边界，比记住点击位置更重要。

## 15. 复习清单

- [ ] 能解释 Git 与 GitHub 的区别。
- [ ] 能说明工作区、暂存区、本地仓库和远程仓库的关系。
- [ ] 能完成 `init → add → commit → push`。
- [ ] 能使用 `clone` 和 `pull` 获取项目。
- [ ] 能创建功能分支并提交 Pull Request。
- [ ] 能看懂并处理基本合并冲突。
- [ ] 知道提交前检查状态和差异。
- [ ] 知道不能把密码、Token、大型数据集和模型权重随意提交。
- [ ] 能写出基本的 `.gitignore`。

---

## 16. 一分钟速查

```bash
# 首次配置
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"

# 新仓库
git init
git add .
git commit -m "Initial commit"
git remote add origin 仓库地址
git branch -M main
git push -u origin main

# 获取已有项目
git clone 仓库地址

# 日常开发
git pull
git status
git diff
git add .
git commit -m "Describe the change"
git push

# 功能分支
git switch -c feature/name
git push -u origin feature/name

# 查看历史
git log --oneline --graph --decorate --all
```

> 核心原则：小步提交、说明清楚、先同步再推送、通过分支和 Pull Request 协作、任何密钥和敏感数据都不要进入仓库。
