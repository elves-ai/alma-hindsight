import assert from "node:assert/strict";
import { activate } from "./main.js";
let button,
  ok = false,
  calls = 0,
  mode = "",
  queue = [],
  saved,
  body,
  gets = 0;
const hooks = {},
  sub = { dispose() {} },
  ctx = {
    settings: { get: (_, v) => v },
    storage: {
      local: {
        get: (k, d) => structuredClone(saved ?? d),
        set: (k, x) => (saved = structuredClone(x)),
      },
    },
    events: {
      on(k, f) {
        hooks[k] = f;
        return sub;
      },
    },
    ui: {
      createToolbarButton(x) {
        button = x;
        return sub;
      },
      showNotification() {},
      showQuickPick: () => queue.shift(),
      showConfirmDialog: () => ok,
    },
  };
let plugin = await activate(ctx);
const id = "localtest",
  parts = [{ type: "text", text: "之前管理容器的软件" }],
  i = {
    threadId: id,
    providerId: "local",
    model: "test",
    parts,
    content: parts[0].text,
    systemPrompt: "base",
  };
const row = {
  threadId: id,
  metadata: { source: "app" },
  message: { role: "user", parts },
};
const t = {
  id,
  workspaceId: "project1",
  isIncognito: false,
  model: "local:test",
  messages: [row],
};
const a = { tags: ["L3", "work"], text: "Portainer mock" };
globalThis.fetch = async (url, opts) => {
  calls++;
  if (url.includes("/api/threads/"))
    return Response.json({
      ...t,
      id: url.split("/").pop(),
      messages: [{ ...row, threadId: url.split("/").pop() }],
    });
  if (mode === "slow" || (mode === "delay" && opts.body))
    return new Promise((resolve, reject) =>
      opts.signal.addEventListener("abort", () => reject(Error())),
    );
  if (!url.includes("127.0.0.1:8888/v1/default/banks/personal-main/memories/"))
    throw Error();
  if (!opts.body) {
    gets++;
    return Response.json({
      items: [
        { ...a, text: "容器管理备用" },
        { ...a, text: "管理备用" },
      ],
    });
  }
  body = JSON.parse(opts.body);
  if (mode === "error") throw Error();
  if (mode === "empty") return Response.json({ results: [] });
  return Response.json({
    results: [
      a,
      a,
      { ...a, text: "Hindsight 密码" },
      { tags: ["chat", "L2"], text: "personal" },
      { ...a, state: "invalid", text: "invalid" },
      { tags: ["work", "L1"], text: "长".repeat(350) },
    ],
  });
};
const before = (x) => hooks["chat.message.willSend"](x),
  after = (x) => {
    const out = {};
    hooks["chat.system.transform"](x, out);
    return out.systemPrompt;
  };
const run = async (x = i) => {
  await before(x);
  return after(x);
};
const click = (...q) => {
  queue = q;
  return button.onClick(i);
};
const say = async (s) => {
  i.content = parts[0].text = s;
  return run();
};
assert.equal(await run(), undefined);
assert.equal(calls, 0);
await click("allow");
assert.equal(await run(), undefined);
assert.equal(calls, 1);
ok = true;
await click("allow");
plugin.dispose();
plugin = await activate(ctx);
await before(i);
assert.equal(after({ ...i, threadId: "other123" }), undefined);
const result = after(i);
assert.match(result, /^base/);
assert.equal(result.split("mock").length, 2);
assert.doesNotMatch(result, /personal|密码|invalid/);
assert.equal(after(i), undefined);
assert.ok(Buffer.byteLength(result) - 4 <= 1200);
assert.deepEqual(body.tags, ["work"]);
assert.equal(body.tags_match, "all_strict");
assert.notEqual(body.query, i.content);
assert.match(await run({ ...i, threadId: "other123" }), /mock/);
assert.doesNotMatch(
  (await run({ ...i, systemPrompt: "Portainer mock" })) || "",
  /mock.*mock/s,
);
const count = calls;
for (const content of ["哈哈哈", "不要查记忆", "密码"])
  assert.equal(await say(content), undefined);
assert.equal(calls, count);
assert.match(await say("继续写公众号"), /personal/);
assert.match(await say("接着上次的话题"), /personal/);
assert.equal(await say("很奇怪的问题"), undefined);
await click("projects", "work");
assert.match(await say("公众号"), /mock/);
await click("threads", "chat");
assert.match(await say("开发项目"), /personal/);
await click("threads", "off");
assert.equal(await run(), undefined);
await click("threads", "inherit");
await say("管理容器");
t.isIncognito = true;
assert.equal(await run(), undefined);
t.isIncognito = false;
t.parentThreadId = "parent";
assert.equal(await run(), undefined);
delete t.parentThreadId;
row.metadata.source = "telegram";
assert.equal(await run(), undefined);
row.metadata.source = "app";
t.metadata = { sharedThread: true };
assert.equal(await run(), undefined);
delete t.metadata;
assert.equal(await run({ ...i, providerId: "other" }), undefined);
for (mode of ["error", "empty", "delay"]) assert.match(await run(), /备用/);
assert.ok(gets >= 3);
mode = "slow";
const start = Date.now();
assert.equal(await run(), undefined);
assert.ok(Date.now() - start < 2500);
mode = "";
await Promise.all([before(i), before(i)]);
assert.equal(after(i), undefined);
assert.equal(after(i), undefined);
await before(i);
await click("remove");
assert.equal(after(i), undefined);
plugin.dispose();
plugin = await activate(ctx);
assert.equal(await run(), undefined);
plugin.dispose();
console.log(
  "PASS V2: persistent consent/revocation, cross-thread, tags, semantic, project/session, private-only, size, dedup, fallback, timeout, concurrency",
);
