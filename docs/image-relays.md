# 自定义生图中转

在项目根目录运行 `npm start`，打开终端显示的本机地址，进入「API 设置 → 自定义中转」。本机预览包含转发代理。仅托管静态文件时，需要另外部署 `functions/api/proxy.js` 才能使用代理。

## 后台生图

完整工作台、画布和悬浮工作台共用当前标签页的任务队列。生成过程中仍可编辑素材和提示词，点击「加入队列」会按当时的配置提交新批次。批次按提交顺序运行，每批最多同时处理两张图片。已完成的图片会保存到生成记录。

浏览器支持 Web Worker 时，生图请求、Base64 编解码和响应解析都在后台线程执行。服务商返回兼容的 `task_id` 时会自动查询任务。直接返回图片的接口会在后台等待原请求完成。不会为模拟异步而重复发送生图请求。

完整工作台的「全部取消」停止当前批次并清空等待队列，悬浮工作台的停止按钮仅取消从该面板发出的任务。刷新或关闭页面会丢失尚未完成的本地任务，服务商已受理的请求可能继续执行和计费。

## APIMart

选择 **APIMart** 预设，确认地址为 `https://api.apimart.ai/v1`、模型为 `gpt-image-2`，保持「通过本站代理转发」开启。填入你自己的密钥，测试连接后保存。连接测试只读取模型信息，无法验证生图权限或余额。

应用按照 [APIMart 生图协议](https://docs.apimart.ai/cn/api-reference/images/gpt-image-2/generation) 提交提示词和参考图。收到任务编号后每 5 秒[查询状态](https://docs.apimart.ai/cn/api-reference/tasks/status)，最多等待 10 分钟。取消会停止本地查询，服务商仍可能继续生成。遇到超时、下载失败或页面关闭，请先到服务商后台查看任务，再决定是否重新提交。

## 其他中转

根据中转站提供的请求示例选择协议。一般填写以 `/v1` 或 `/v1beta` 结尾的 Base URL，也可以粘贴下表中的完整接口地址。应用会按所选协议拼接路径，保留网关前缀和查询参数。请勿将密钥填入网址。

| 服务商要求 | 接口协议与设置 |
| --- | --- |
| `/images/edits`，multipart 文件上传 | 选 OpenAI Images。参考图字段选 `image[]` 或 `image`。无参考图时调用 `/images/generations`。 |
| `/images/generations`，JSON 多图 | 选 JSON。按文档指定 `image`、`images` 或 `image_urls` 数组。单张字符串模式仅接受一张参考图。 |
| `/chat/completions`，多模态消息 | 选 Chat，关闭代理。支持非流式返回的 Markdown 图片、图片链接和 `image_url`。服务商必须允许浏览器跨域直连。 |
| `/models/<模型>:generateContent` | 选 Gemini，按要求选择 `x-goog-api-key` 或 Bearer 鉴权，用服务商指定的版本路径。 |
| Grok Imagine JSON 编辑 | 选 xAI，使用模型支持的画幅，最多发送前 5 张参考图。 |

OpenAI Images 和 JSON 协议可选择像素尺寸、宽高比或不发送 `size`。服务商不接受 `response_format` 时使用「服务商默认」。图片链接受跨域限制时，可在服务商支持的情况下改用 `b64_json`。

代理仅为 APIMart 开放任务查询。其他站点若使用相同的任务返回结构与 `/tasks/{id}` 路径，可尝试直连。不同的异步接口、签名算法、流式协议和仅接受公开参考图网址的接口需要单独适配。
