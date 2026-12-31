# 本地分发检查

1. 按 [README](../README.md) 从锁定的依赖重新构建，完成类型检查、单元测试、浏览器测试以及 `npm run check:bundle`。
2. 在独立 Chrome 测试配置中加载 `dist/`，核对扩展 ID、权限、默认同步开关和手动校时。使用虚拟账号验证添加、文件恢复、锁定及离线生成。
3. 核对产物包含 MIT 许可证及清单公钥。只压缩 `dist/` 的内容，压缩包根目录应有 `manifest.json`。不得包含 PEM 私钥、用户数据、测试快照或浏览器配置。
4. 更新已有本地安装时保持相同公钥，先做加密备份。若未来单独上架，使用自己的商店条目，并按新 ID 安排数据迁移。

## Chrome Web Store 自动发布

首次创建商品必须使用 [开发者后台](https://chrome.google.com/webstore/devconsole)。在项目根目录运行以下命令，上传生成的 `authenticator-store-1.16.11.zip`。本地开发包带固定公钥，请勿混用。GitHub Actions 的 chrome-web-store 下载件有外层 ZIP，解压一次后上传内层文件。

```sh
npm ci
npm run build
npm run check:bundle
python3 scripts/store-package.py
```

填写商品详情、隐私声明、权限用途及截图。隐私政策可使用 [本仓库隐私说明](https://github.com/lzj565/2fa/blob/main/PRIVACY.md)。在 Distribution 选择 **Unlisted** 并保存，提交首次审核。知道链接的人都能安装。商店分配的商品 ID 与本地版本不同。

### 一次性配置

按 [Chrome Web Store API 官方指南](https://developer.chrome.com/docs/webstore/using-api) 启用 API 并获取 OAuth 客户端凭据和长期刷新令牌。使用有发布权限的账号以及 `https://www.googleapis.com/auth/chromewebstore` 范围。在 [Actions 设置](https://github.com/lzj565/2fa/settings/secrets/actions) 填写以下配置。请勿将令牌粘贴到代码、Issue 或聊天中。

| 类型 | 名称 | 值 |
|---|---|---|
| Variable | CWS_PUBLISHER_ID | 开发者后台的发布者 ID |
| Variable | CWS_VISIBILITY | 在后台核实后填入小写 unlisted |
| Secret | CWS_EXTENSION_ID | 新商店条目的 32 位 ID |
| Secret | CWS_CLIENT_ID | Google OAuth Client ID |
| Secret | CWS_CLIENT_SECRET | OAuth Client Secret |
| Secret | CWS_REFRESH_TOKEN | OAuth Refresh Token |

API v2 无法读取或修改商店可见性。CWS_VISIBILITY 仅作为人工核对标记，后台实际设置决定谁能安装。后续若改变分发范围，请同步清除该变量。建议限制 v* 标签的创建权限。

### 后续更新

在 main 上选定已检查的提交并推送一个递增版本标签，例如首次发布 1.16.11 后执行以下命令。

```sh
git tag v1.16.12
git push origin v1.16.12
```

标签决定上传包的三段版本号，每段 0–65535。脚本只改 ZIP 内的清单，保留源码和本地构建版本。普通提交、PR、定时及手动运行均不会提交商店审核。发布任务先等待单元和浏览器测试成功，再上传 ZIP 并请求正常审核。PENDING_REVIEW 代表待审，审核通过后由商店自动发布。若已有版本待审或上传未确认，请先检查后台状态，不要重复提交。
