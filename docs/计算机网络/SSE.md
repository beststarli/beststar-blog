---
title: SSE
description: Server-Sent Events（以下简称 SSE）.
sidebar_position: 6
tags: [Network]
date: 2026-1-21
---

# SSE
## 概念
**SSE（Server-Sent Events，服务器发送事件）** 是一种基于 **HTTP** 的**服务器到客户端的单向**通信技术。客户端发起一次 HTTP 请求后，服务器保持连接不关闭，持续向客户端推送文本数据，客户端通过浏览器原生提供的 **`EventSource`** API 接收。

可以把它理解为"**服务器版的推送通道**"：连接一旦建立，服务器想什么时候发消息就什么时候发，客户端只管听。

核心特征：
- **单向**：只能服务端 → 客户端，客户端不能通过这条连接发消息
- **基于 HTTP**：复用 80/443 端口，无需协议升级，天然兼容现有网络设施和鉴权方式
- **纯文本**：数据以 UTF-8 文本传输（不支持二进制）
- **自动重连**：连接断开后浏览器会自动按间隔重连，并可通过 `Last-Event-ID` 续传
- **轻量**：协议简单，服务端只需按固定格式往响应流里写数据

## 通信格式
SSE 的响应必须是一个**不结束的 HTTP 流**，响应头约定如下：
```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

响应体由若干"事件"组成，每个事件是若干行 `字段: 值`，以**空行**结束：
```text
id: 1
event: message
data: 第一行
data: 第二行

id: 2
data: {"status":"done"}
```

四个字段：
| 字段 | 作用 |
| --- | --- |
| `data` | 消息内容（唯一必需字段，多行就写多个 `data:`） |
| `event` | 事件类型，客户端用 `addEventListener` 监听，缺省为 `message` |
| `id` | 事件 ID，断线重连时浏览器会带上 `Last-Event-ID` 请求头便于续传 |
| `retry` | 重连间隔（毫秒） |

以 `:` 开头的行是**注释**，常用来发送心跳，防止中间代理因长时间无数据而断开连接：
```text
: ping
```

## SSE如何使用
### 客户端
浏览器原生 `EventSource`，无需引入任何库：
```js
const es = new EventSource('/api/events');

// 默认事件（event 字段缺省时）
es.onmessage = (e) => {
  console.log('收到:', e.data);
};

// 自定义事件
es.addEventListener('progress', (e) => {
  console.log('进度:', e.data);
});

// 错误处理（默认会自动重连）
es.onerror = (err) => {
  console.warn('连接异常，浏览器将自动重连');
};

// 手动关闭，关闭后不再重连
// es.close();
```

需要注意的限制：
- `EventSource` **只支持 GET**，且**不能自定义请求头**，像 `Authorization: Bearer xxx` 这种鉴权方式用不了，通常靠 Cookie 或在 URL 上带 token
- 需要跨域时，服务端要正确配置 CORS
- HTTP/1.1 下浏览器对同一域名的并发连接数有限制（通常约 6 个），页面开太多 SSE 连接会互相挤占；HTTP/2 下限制放宽到上百个

### 服务端
Node.js（Express）：
```js
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const timer = setInterval(() => {
    res.write(`data: ${JSON.stringify({ time: Date.now() })}\n\n`);
  }, 1000);

  req.on('close', () => clearInterval(timer)); // 客户端断开时清理
});
```

## 应用场景
SSE 适合"**服务器有数据就推，客户端只负责展示**"的场景：
- **大模型流式输出**：如 ChatGPT 式的逐字打字机效果，是目前 SSE 最典型的落地场景
- **实时通知**：站内信、评论/点赞提醒、系统公告
- **实时数据看板**：监控指标、股票行情、竞品价格变动
- **任务进度推送**：文件导出、数据同步、CI 构建等长耗时任务的进度条
- **日志实时输出**：在线 IDE、终端控制台、部署日志
- **信息流更新**：新闻、社交媒体时间线

## SSE与短轮询、WebSocket 的区别
### 短轮询
客户端每隔固定时间（如 3 秒）发一次请求询问"有没有新数据"。
- 实现最简单，兼容性最好
- 但大量请求是空跑，**服务器压力和带宽浪费严重**，实时性取决于轮询间隔
- 适合更新频率低、实时性要求不高的场景

### 对比
| 维度 | 短轮询 | SSE | WebSocket |
| --- | --- | --- | --- |
| 通信方向 | 客户端拉取 | **服务端 → 客户端（单向）** | **双向** |
| 底层协议 | HTTP | HTTP | 协议升级（`ws://` / `wss://`） |
| 连接 | 每次请求新建 | 一条长连接 | 一条长连接 |
| 实时性 | 差（取决于间隔） | 好 | 好 |
| 服务端开销 | 高（大量无效请求） | 低 | 低 |
| 数据格式 | 任意 | **仅文本** | 文本 + 二进制 |
| 断线重连 | 天然支持 | **浏览器自动重连** | 需自己实现 |
| 客户端 API | `fetch` | 原生 `EventSource` | 原生 `WebSocket` |
| 代理/防火墙友好性 | 好 | 好（纯 HTTP） | 一般（升级握手可能被拦截） |

### 选型建议
- **只需要服务端推、客户端听** → **SSE**，实现成本最低，还能白嫖自动重连
- **需要双向、二进制、低延迟**（聊天、协同编辑、游戏、音视频信令） → **WebSocket**
- **更新频率低、实时性无所谓**（如每天变一次的数据） → **短轮询** 就够


