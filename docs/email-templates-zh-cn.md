# 生产库通知邮件模板中文对照清单（`email_notification`）

> 本文档提取自 `schema.sql`（L1173–L1424）中全部 **8 条** 内置 `email_notification` 模板，供运维或管理员在系统后台 **「设置 -> 模板管理」** 中直接复制替换为中文模板。
>
> **重要约束**：
> - 请勿修改数据库中模板的 `name` 主键（后端业务代码通过 `Tmpl*` 常量按名称索引）。
> - 所有 Go 模板变量（如 `{{ .Recipient.FirstName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ RootURL }}` 等）必须完整保留，不可增删字段名。
> - 落款已去除硬编码的 `Libredesk` / `libredesk`，使用 `{{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}`（优先取系统配置的站点名称，未配置时回退为 `OKAI`）。

---

## 模板总览

| 序号 | 数据库模板名称（`name`，不可改） | 适用场景 | 涉及模板变量 |
| --- | --- | --- | --- |
| 1 | `Conversation assigned` | 会话分配给客服 | `.Recipient.FirstName`, `.Conversation.ReferenceNumber`, `.Conversation.Subject`, `.Conversation.UUID`, `RootURL`, `SiteName` |
| 2 | `New reply from contact` | 联系人回复已分配会话 | `.Recipient.FirstName`, `.Author.FullName`, `.Conversation.ReferenceNumber`, `.Conversation.Subject`, `.Conversation.UUID`, `.Message.Content`, `RootURL`, `SiteName` |
| 3 | `New reply on participating conversation` | 参与过的会话收到新回复 | `.Recipient.FirstName`, `.Author.FullName`, `.Conversation.ReferenceNumber`, `.Conversation.Subject`, `.Conversation.UUID`, `.Message.Content`, `RootURL`, `SiteName` |
| 4 | `Conversation reopened` | 已解决/关闭的会话重新打开 | `.Recipient.FirstName`, `.Author.FullName`, `.Conversation.ReferenceNumber`, `.Conversation.Subject`, `.Conversation.UUID`, `.Message.Content`, `RootURL`, `SiteName` |
| 5 | `SLA breach warning` | SLA 即将超时预警 | `.Recipient.FirstName`, `.Conversation.ReferenceNumber`, `.Conversation.UUID`, `.SLA.Metric`, `.SLA.DueIn`, `RootURL`, `SiteName` |
| 6 | `SLA breached` | SLA 已超时紧急告警 | `.Recipient.FirstName`, `.Conversation.ReferenceNumber`, `.Conversation.UUID`, `.SLA.Metric`, `.SLA.OverdueBy`, `RootURL`, `SiteName` |
| 7 | `Mentioned in conversation` | 内部备注中 `@提及` 客服 | `.Recipient.FirstName`, `.MentionedBy.FullName`, `.Conversation.ReferenceNumber`, `.Conversation.UUID`, `.Message.Content`, `.Message.UUID`, `RootURL`, `SiteName` |
| 8 | `CSAT request` | 向联系人发送满意度评价邀请 | `.Conversation.ReferenceNumber`, `.CSATLink`（可选 `CSATUUID`） |

---

## 1. `Conversation assigned`

- **模板名称（`name`）**：`Conversation assigned`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .Conversation.Subject }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`New conversation assigned to you`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>A new conversation has been assigned to you:</p>

<div>
    Reference number: {{ .Conversation.ReferenceNumber }} <br>
    Subject: {{ .Conversation.Subject }}
</div>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>

<div>
    Best regards,<br>
    Libredesk
</div>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
新会话已分配给您
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>有一个新会话已分配给您处理：</p>

<div>
    会话编号：{{ .Conversation.ReferenceNumber }}<br>
    主题：{{ .Conversation.Subject }}
</div>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<div>
    此致<br>
    {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</div>
```

---

## 2. `New reply from contact`

- **模板名称（`name`）**：`New reply from contact`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Author.FullName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .Conversation.Subject }}`、`{{ .Message.Content }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`New reply on conversation #{{ .Conversation.ReferenceNumber }}`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>{{ .Author.FullName }} replied to a conversation assigned to you:</p>

<div>
    Reference number: {{ .Conversation.ReferenceNumber }} <br>
    Subject: {{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>

<div>
    Best regards,<br>
    Libredesk
</div>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
会话 #{{ .Conversation.ReferenceNumber }} 收到新回复
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>{{ .Author.FullName }} 回复了分配给您的会话：</p>

<div>
    会话编号：{{ .Conversation.ReferenceNumber }}<br>
    主题：{{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<div>
    此致<br>
    {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</div>
```

---

## 3. `New reply on participating conversation`

- **模板名称（`name`）**：`New reply on participating conversation`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Author.FullName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .Conversation.Subject }}`、`{{ .Message.Content }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`New reply on conversation #{{ .Conversation.ReferenceNumber }}`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>{{ .Author.FullName }} replied to a conversation you are participating in:</p>

<div>
    Reference number: {{ .Conversation.ReferenceNumber }} <br>
    Subject: {{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>

<div>
    Best regards,<br>
    Libredesk
</div>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
您参与的会话 #{{ .Conversation.ReferenceNumber }} 收到新回复
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>{{ .Author.FullName }} 回复了您参与的会话：</p>

<div>
    会话编号：{{ .Conversation.ReferenceNumber }}<br>
    主题：{{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<div>
    此致<br>
    {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</div>
```

---

## 4. `Conversation reopened`

- **模板名称（`name`）**：`Conversation reopened`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Author.FullName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .Conversation.Subject }}`、`{{ .Message.Content }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`Conversation #{{ .Conversation.ReferenceNumber }} reopened`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>{{ .Author.FullName }} replied and reopened a conversation assigned to you:</p>

<div>
    Reference number: {{ .Conversation.ReferenceNumber }} <br>
    Subject: {{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>

<div>
    Best regards,<br>
    Libredesk
</div>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
会话 #{{ .Conversation.ReferenceNumber }} 已重新打开
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>{{ .Author.FullName }} 回复并重新打开了分配给您的会话：</p>

<div>
    会话编号：{{ .Conversation.ReferenceNumber }}<br>
    主题：{{ .Conversation.Subject }}
</div>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<div>
    此致<br>
    {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</div>
```

---

## 5. `SLA breach warning`

- **模板名称（`name`）**：`SLA breach warning`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .SLA.Metric }}`、`{{ .SLA.DueIn }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`SLA Alert: Conversation {{ .Conversation.ReferenceNumber }} is approaching SLA deadline for {{ .SLA.Metric }}`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>This is a notification that the SLA for conversation {{ .Conversation.ReferenceNumber }} is approaching the SLA deadline for {{ .SLA.Metric }}.</p>

<p>
  Details:<br>
  - Conversation reference number: {{ .Conversation.ReferenceNumber }}<br>
  - Metric: {{ .SLA.Metric }}<br>
  - Due in: {{ .SLA.DueIn }}
</p>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>


<p>
  Best regards,<br>
  Libredesk
</p>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
SLA 预警：会话 {{ .Conversation.ReferenceNumber }} 的「{{ .SLA.Metric }}」即将到达 SLA 时限
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>特此提醒，会话 {{ .Conversation.ReferenceNumber }} 的「{{ .SLA.Metric }}」即将达到 SLA 截止时间，请及时关注。</p>

<p>
  详情：<br>
  - 会话编号：{{ .Conversation.ReferenceNumber }}<br>
  - SLA 指标：{{ .SLA.Metric }}<br>
  - 剩余时间：{{ .SLA.DueIn }}
</p>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<p>
  此致<br>
  {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</p>
```

---

## 6. `SLA breached`

- **模板名称（`name`）**：`SLA breached`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .SLA.Metric }}`、`{{ .SLA.OverdueBy }}`、`{{ .Conversation.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`Urgent: SLA Breach for Conversation {{ .Conversation.ReferenceNumber }} for {{ .SLA.Metric }}`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>This is an urgent alert that the SLA for conversation {{ .Conversation.ReferenceNumber }} has been breached for {{ .SLA.Metric }}. Please take immediate action.</p>

<p>
  Details:<br>
  - Conversation reference number: {{ .Conversation.ReferenceNumber }}<br>
  - Metric: {{ .SLA.Metric }}<br>
  - Overdue by: {{ .SLA.OverdueBy }}
</p>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">View Conversation</a>
</p>


<p>
  Best regards,<br>
  Libredesk
</p>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
紧急告警：会话 {{ .Conversation.ReferenceNumber }} 的「{{ .SLA.Metric }}」已超出 SLA 时限
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>紧急提醒：会话 {{ .Conversation.ReferenceNumber }} 的「{{ .SLA.Metric }}」已超出 SLA 时限，请立即处理。</p>

<p>
  详情：<br>
  - 会话编号：{{ .Conversation.ReferenceNumber }}<br>
  - SLA 指标：{{ .SLA.Metric }}<br>
  - 已超时长：{{ .SLA.OverdueBy }}
</p>

<p>
    <a href="{{ RootURL }}/inboxes/assigned/conversation/{{ .Conversation.UUID }}">查看会话</a>
</p>

<p>
  此致<br>
  {{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</p>
```

---

## 7. `Mentioned in conversation`

- **模板名称（`name`）**：`Mentioned in conversation`
- **可用变量**：`{{ .Recipient.FirstName }}`、`{{ .MentionedBy.FullName }}`、`{{ .Conversation.ReferenceNumber }}`、`{{ .Message.Content }}`、`{{ .Conversation.UUID }}`、`{{ .Message.UUID }}`、`{{ RootURL }}`、`{{ SiteName }}`

### 英文原文

- **Subject**：`{{ .MentionedBy.FullName }} mentioned you in conversation #{{ .Conversation.ReferenceNumber }}`
- **Body**：

```html
<p>Hi {{ .Recipient.FirstName }},</p>

<p>{{ .MentionedBy.FullName }} mentioned you in a private note on conversation #{{ .Conversation.ReferenceNumber }}.</p>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
<a href="{{ RootURL }}/inboxes/mentioned/conversation/{{ .Conversation.UUID }}?scrollTo={{ .Message.UUID }}">View Conversation</a>
</p>

<p>
Best regards,<br>
libredesk
</p>
```

### 中文模板（可直接复制）

- **中文主题**：

```text
{{ .MentionedBy.FullName }} 在会话 #{{ .Conversation.ReferenceNumber }} 中提到了您
```

- **中文 HTML 正文**：

```html
<p>{{ .Recipient.FirstName }}，您好：</p>

<p>{{ .MentionedBy.FullName }} 在会话 #{{ .Conversation.ReferenceNumber }} 的内部备注中提到了您：</p>

<blockquote style="background-color: #f5f5f5; padding: 12px; margin: 16px 0; border-left: 4px solid #ddd;">
{{ .Message.Content }}
</blockquote>

<p>
<a href="{{ RootURL }}/inboxes/mentioned/conversation/{{ .Conversation.UUID }}?scrollTo={{ .Message.UUID }}">查看会话</a>
</p>

<p>
此致<br>
{{ if ne SiteName "" }}{{ SiteName }}{{ else }}OKAI{{ end }}
</p>
```

---

## 8. `CSAT request`

- **模板名称（`name`）**：`CSAT request`
- **可用变量**：`{{ .Conversation.ReferenceNumber }}`、`{{ .CSATLink }}`（此外系统也提供 `{{ .CSATUUID }}`）

### 英文原文

- **Subject**：`""`（留空）
- **Body**：

```html
<p style="margin: 0 0 4px; font-size: 15px; color: #374151; text-align: center; line-height: 1.5;">
  Your conversation <strong style="color: #111827;">#{{ .Conversation.ReferenceNumber }}</strong> has been resolved.
</p>
<p style="margin: 0 0 28px; font-size: 13px; color: #9ca3af; text-align: center;">
  We would love to hear how it went.
</p>
<p style="margin: 0 0 20px; font-size: 14px; font-weight: 600; color: #374151; text-align: center;">
  How would you rate your experience?
</p>
<!-- Variable CSATUUID is also available -->
<div style="text-align: center; margin: 0 auto; max-width: 400px; font-size: 0;">
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=1" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128546;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">Poor</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=2" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128533;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">Fair</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=3" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128522;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">Good</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=4" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128515;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">Great</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=5" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#129321;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">Excellent</span>
    </a>
  </div>
</div>
```

### 中文模板（可直接复制）

- **中文主题**：（留空，保持与内置模板一致，系统发送时自动沿用会话主题）
- **中文 HTML 正文**：

```html
<p style="margin: 0 0 4px; font-size: 15px; color: #374151; text-align: center; line-height: 1.5;">
  您的会话 <strong style="color: #111827;">#{{ .Conversation.ReferenceNumber }}</strong> 已解决。
</p>
<p style="margin: 0 0 28px; font-size: 13px; color: #9ca3af; text-align: center;">
  我们非常期待了解您对本次服务的体验。
</p>
<p style="margin: 0 0 20px; font-size: 14px; font-weight: 600; color: #374151; text-align: center;">
  您对本次服务满意吗？
</p>
<!-- Variable CSATUUID is also available -->
<div style="text-align: center; margin: 0 auto; max-width: 400px; font-size: 0;">
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=1" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128546;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; letter-spacing: 0.05em; margin-top: 4px;">很差</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=2" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128533;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; letter-spacing: 0.05em; margin-top: 4px;">较差</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=3" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128522;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; letter-spacing: 0.05em; margin-top: 4px;">一般</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=4" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#128515;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; letter-spacing: 0.05em; margin-top: 4px;">满意</span>
    </a>
  </div>
  <div style="display: inline-block; width: 72px; text-align: center; vertical-align: top; padding: 4px 0;">
    <a href="{{ .CSATLink }}?rating=5" style="text-decoration: none; display: block;">
      <span style="font-size: 34px; display: block; line-height: 1.4;">&#129321;</span>
      <span style="font-size: 10px; display: block; font-weight: 600; color: #b0b5bd; letter-spacing: 0.05em; margin-top: 4px;">非常满意</span>
    </a>
  </div>
</div>
```
