#!/usr/bin/env node
/**
 * i18n 语言包门禁校验脚本（Node ESM，无外部依赖）
 * 检查项：
 * 1. JSON 语法与扁平结构合法性
 * 2. zh-CN.json 与 en-US.json 的缺失 key、多余 key
 * 3. 复数语法 `|` 分段数一致性（正确忽略 `{'...'}` 字面量内部的 `|`）
 * 4. Vue I18n 占位符（`{var}`、`{'...'}`）及 `%s`/`%d` 占位符一致性
 * 5. 非白名单的纯英文未翻译项检查
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const EN_PATH = path.join(ROOT_DIR, 'i18n', 'en-US.json');
const ZH_PATH = path.join(ROOT_DIR, 'i18n', 'zh-CN.json');

// 允许保留为非中文（专有名词、协议名、占位符示例或语言代码）的 key 白名单
const NON_CJK_KEY_WHITELIST = new Set([
  '_.code',
  'admin.ai.title',
  'admin.ai.tool.headerKeyPlaceholder',
  'admin.ai.tool.headerValuePlaceholder',
  'admin.automation.and',
  'admin.automation.or',
  'admin.general.faviconURL',
  'admin.inbox.authProtocol.login',
  'admin.inbox.authProtocol.plain',
  'admin.inbox.livechat.installation.jsApi.title',
  'admin.inbox.oauth.googleCloudConsole',
  'admin.inbox.oauth.microsoftAzurePortal',
  'admin.inbox.replyToAddress.placeholder',
  'admin.inbox.fromNameTemplate.placeholder',
  'admin.inbox.whatsapp.testNumber.placeholder',
  'admin.inbox.smtp.port.placeholder',
  'admin.inbox.imap.port.placeholder',
  'command.key.backspace',
  'command.key.enter',
  'command.key.esc',
  'helpCenter.social.facebook',
  'helpCenter.social.github',
  'helpCenter.social.instagram',
  'helpCenter.social.linkedin',
  'helpCenter.social.twitter',
  'helpCenter.social.youtube',
  'globals.terms.google',
  'globals.terms.microsoft',
  'globals.terms.logoUrl',
  'globals.terms.rootURL',
  'globals.terms.sla',
  'globals.terms.sso',
  'globals.terms.tls',
  'globals.terms.url',
  'globals.terms.webhook',
  'globals.terms.api',
  'globals.terms.id',
  'globals.terms.ip',
  'globals.terms.csv',
  'globals.terms.json',
  'globals.terms.uuid',
  'globals.terms.oidc',
  'globals.terms.whatsapp',
  'globals.terms.imap',
  'globals.terms.smtp',
]);

// 纯技术缩写或品牌/协议专有名词（剥离占位符后完全匹配时放行）
const TECHNICAL_TERM_WHITELIST = new Set([
  'API',
  'CSV',
  'DNS',
  'HTML',
  'HTTP',
  'HTTPS',
  'ID',
  'IMAP',
  'IP',
  'JSON',
  'JWT',
  'MD',
  'MIME',
  'OIDC',
  'OKAI',
  'PDF',
  'PNG',
  'SDK',
  'SLA',
  'SMTP',
  'SSO',
  'TLS',
  'UI',
  'URL',
  'UUID',
  'Webhook',
  'WhatsApp',
  'XML',
]);

function readJsonStrict(filePath) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    throw new Error(`无法读取文件 ${filePath}: ${err.message}`);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new Error(`JSON 语法错误 (${filePath}): ${err.message}`);
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${filePath} 根节点必须是 JSON 对象`);
  }

  const badEntries = [];
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'string') {
      badEntries.push(`${k} (类型: ${typeof v})`);
    }
  }
  if (badEntries.length > 0) {
    throw new Error(
      `${filePath} 存在非字符串条目（应为扁平键值对）: ${badEntries.slice(0, 10).join(', ')}`
    );
  }

  return data;
}

/**
 * 遮罩 Vue I18n 字面量转义 `{'...'}`，避免其内部的 `|` 或 `{var}` 干扰分割。
 */
function maskLiterals(text) {
  return text.replace(/\{'[^']*'\}/g, (match) => `'${'_'.repeat(Math.max(0, match.length - 2))}'`);
}

/**
 * 按 Vue I18n 复数分隔符 `|` 拆分文本，保持与原始分段数量对齐。
 */
function splitPluralSegments(text) {
  const masked = maskLiterals(text);
  const segments = [];
  let start = 0;
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] === '|') {
      segments.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  segments.push(text.slice(start).trim());
  return segments;
}

/**
 * 提取文本中的命名占位符、Vue I18n 字面量转义和 printf 占位符。
 */
function extractPlaceholders(text) {
  const literals = [];
  const withoutLiterals = text.replace(/\{'[^']*'\}/g, (m) => {
    literals.push(m);
    return ' ';
  });

  const named = [];
  const withoutNamed = withoutLiterals.replace(/\{([a-zA-Z0-9_.-]+)\}/g, (m) => {
    named.push(m);
    return ' ';
  });

  const printf = [];
  withoutNamed.replace(/%(?:\d+\$)?[+#0\- ]*(?:\d+)?(?:\.\d+)?[sdvfxX]/g, (m) => {
    printf.push(m);
    return ' ';
  });

  return {
    literals: literals.sort(),
    named: named.sort(),
    printf: printf.sort(),
  };
}

function sameSortedList(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function hasCjk(text) {
  return /[\u4e00-\u9fff]/.test(text);
}

/**
 * 判断译文是否属于非白名单的纯英文未翻译项。
 */
function isUntranslatedEnglish(key, enVal, zhVal) {
  if (NON_CJK_KEY_WHITELIST.has(key)) return false;

  // 若包含任意中文字符，视为已汉化（如 "SLA {type}：{metric} - #{referenceNumber}"）
  if (hasCjk(zhVal)) return false;

  // 剥离占位符、转义字面量、反引号代码、数字及标点后检查是否仍包含英文字母
  const stripped = zhVal
    .replace(/\{'[^']*'\}/g, ' ')
    .replace(/\{[a-zA-Z0-9_.-]+\}/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/%(?:\d+\$)?[+#0\- ]*(?:\d+)?(?:\.\d+)?[sdvfxX]/g, ' ')
    .trim();

  // 纯符号、纯数字、空占位组合放行
  if (!/[a-zA-Z]/.test(stripped)) return false;

  // 复数如 "SLA | SLA" 拆分后每段都是技术缩写则放行
  const parts = splitPluralSegments(stripped);
  if (parts.every((p) => TECHNICAL_TERM_WHITELIST.has(p.trim()))) {
    return false;
  }

  // URL / 域名 / 邮箱示例占位符放行
  if (/^(https?:\/\/|mailto:|[\w.+-]+@[\w.-]+|[a-z0-9-]+(\.[a-z0-9-]+)+)/i.test(stripped)) {
    return false;
  }

  // 与英文原文完全相同或无中文且包含英文字母，视为未翻译
  if (zhVal === enVal || /[a-zA-Z]{2,}/.test(stripped)) {
    return true;
  }

  return false;
}

function main() {
  const errors = [];

  let en;
  let zh;
  try {
    en = readJsonStrict(EN_PATH);
    zh = readJsonStrict(ZH_PATH);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }

  const enKeys = Object.keys(en);
  const zhKeys = Object.keys(zh);
  const enSet = new Set(enKeys);
  const zhSet = new Set(zhKeys);

  const missingKeys = enKeys.filter((k) => !zhSet.has(k));
  const extraKeys = zhKeys.filter((k) => !enSet.has(k));
  const commonKeys = enKeys.filter((k) => zhSet.has(k));

  const pluralErrors = [];
  const placeholderErrors = [];
  const untranslatedErrors = [];
  const emptyErrors = [];

  for (const key of commonKeys) {
    const enVal = en[key];
    const zhVal = zh[key];

    if (zhVal.trim() === '' && enVal.trim() !== '') {
      emptyErrors.push(key);
      continue;
    }

    // 1. 复数段数一致性
    const enSegments = splitPluralSegments(enVal);
    const zhSegments = splitPluralSegments(zhVal);
    if (enSegments.length !== zhSegments.length) {
      pluralErrors.push(
        `${key}: 复数段数不一致 (en=${enSegments.length}, zh=${zhSegments.length})\n    en: ${enVal}\n    zh: ${zhVal}`
      );
    }

    // 2. 整体占位符一致性
    const enPh = extractPlaceholders(enVal);
    const zhPh = extractPlaceholders(zhVal);
    if (
      !sameSortedList(enPh.named, zhPh.named) ||
      !sameSortedList(enPh.literals, zhPh.literals) ||
      !sameSortedList(enPh.printf, zhPh.printf)
    ) {
      placeholderErrors.push(
        `${key}: 占位符不一致\n    en: ${JSON.stringify(enPh)} | "${enVal}"\n    zh: ${JSON.stringify(zhPh)} | "${zhVal}"`
      );
    } else if (enSegments.length > 1 && enSegments.length === zhSegments.length) {
      // 逐段检查复数内部的占位符是否对应（例如 "No items | 1 item | {count} items"）
      for (let i = 0; i < enSegments.length; i++) {
        const segEnPh = extractPlaceholders(enSegments[i]);
        const segZhPh = extractPlaceholders(zhSegments[i]);
        if (
          !sameSortedList(segEnPh.named, segZhPh.named) ||
          !sameSortedList(segEnPh.literals, segZhPh.literals) ||
          !sameSortedList(segEnPh.printf, segZhPh.printf)
        ) {
          placeholderErrors.push(
            `${key} [第 ${i + 1} 段]: 分段占位符不一致\n    en: "${enSegments[i]}"\n    zh: "${zhSegments[i]}"`
          );
          break;
        }
      }
    }

    // 3. 未翻译纯英文检查
    if (isUntranslatedEnglish(key, enVal, zhVal)) {
      untranslatedErrors.push(`${key}: en="${enVal}" | zh="${zhVal}"`);
    }
  }

  console.log('=== i18n 语言包门禁检查报告 ===');
  console.log(`en-US.json 条目数: ${enKeys.length}`);
  console.log(`zh-CN.json 条目数: ${zhKeys.length}`);
  console.log(`缺失 key: ${missingKeys.length}`);
  console.log(`多余 key: ${extraKeys.length}`);
  console.log(`空译文: ${emptyErrors.length}`);
  console.log(`复数段数异常: ${pluralErrors.length}`);
  console.log(`占位符异常: ${placeholderErrors.length}`);
  console.log(`疑似未翻译纯英文: ${untranslatedErrors.length}`);

  const printSample = (title, items, limit = 20) => {
    if (items.length === 0) return;
    console.error(`\n[${title}] (共 ${items.length} 条${items.length > limit ? `，仅展示前 ${limit} 条` : ''}):`);
    for (const item of items.slice(0, limit)) {
      console.error(`  - ${item}`);
    }
    errors.push(`${title}: ${items.length}`);
  };

  printSample('缺失 key', missingKeys);
  printSample('多余 key', extraKeys);
  printSample('空译文', emptyErrors);
  printSample('复数段数异常', pluralErrors);
  printSample('占位符异常', placeholderErrors);
  printSample('疑似未翻译纯英文', untranslatedErrors);

  if (errors.length > 0) {
    console.error(`\n❌ i18n 校验未通过 (${errors.join('; ')})`);
    process.exit(1);
  }

  console.log('\n✅ i18n 校验全部通过：0 缺失、0 多余、占位符与复数完全一致！');
}

main();
