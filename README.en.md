# Alma Hindsight

[简体中文](README.md) · English · [Download](https://github.com/elves-ai/alma-hindsight/releases/latest) · [MIT License](LICENSE)

Alma Hindsight retrieves relevant memories from a local Hindsight service before Alma replies. It does not capture conversations, write memories or install background jobs. **No model provider is authorized by default.**

## Installation

1. Use Alma Desktop 0.4.3098 or later with `chat.message.willSend`, `chat.system.transform` and the plugin toolbar. Hindsight must be reachable from the plugin at `http://127.0.0.1:8888`. If you use Docker, bind the API to loopback on the host running Alma.
2. In **Settings → Plugins**, install from GitHub using `https://github.com/elves-ai/alma-hindsight`. Alternatively, download the plugin ZIP from [Releases](https://github.com/elves-ai/alma-hindsight/releases/latest), extract the `alma-hindsight/` folder into your Alma plugins directory and refresh plugins. `manifest.json` and `main.js` must be directly inside that folder. No npm installation is needed.
3. Check `bankId` in the plugin settings (default: `personal-main`). Each eligible record needs one scope tag (`work` or `chat`) and a level tag (`L1` for facts, `L2` for summaries, or `L3` for inferred profiles). Untagged records and records with both scope tags are skipped.
4. In a private desktop conversation whose latest user message is plain text, click the book icon below the composer. Select **持久授权当前提供商** (authorize this provider) and confirm. Only do this on a desktop account you use exclusively. The same menu lets you revoke access, disable all providers and inspect session statistics. Some web clients do not display the toolbar.

**Upgrading from Hindsight Memory Bridge:** disable the old plugin first to avoid duplicate retrieval. The new plugin ID uses separate storage, so a fresh installation requires new consent.

## Usage and troubleshooting

- Automatic routing uses primarily Chinese language rules and a few English technical terms. If the scope is unclear, the plugin may skip retrieval. For English conversations, explicitly select `work` or `chat`. Conversation overrides take precedence over project defaults. Privacy checks and provider authorization always apply.
- To test, use a non-sensitive fact about Docker tagged `work` and `L1`. Ask “Which Docker tool did I use?” and check **查看本次运行统计** in the book menu. If queries increase but injections do not, check service availability, tags, record length and sensitive-content filters. Alma's native memory can also answer questions, so a correct answer alone is not proof of retrieval.
- The plugin tries `POST /v1/default/banks/{bankId}/memories/recall`, then falls back to `GET .../memories/list` on failure or when no usable results remain. On timeout the conversation continues without additional context.

## Privacy

The plugin reads the local Alma thread to verify the current message and its source. Search terms go to local Hindsight, which may use external inference services depending on your configuration. **Retrieved excerpts may be sent to any model under an authorized provider** as part of the system prompt, increasing input usage. Filters cannot guarantee that every sensitive detail is removed. Keep secrets out of the bank.

Authorization and policies are stored locally by Alma. The plugin does not authenticate users. Disabling it does not erase prior chats, service logs or native memories.

## Development

With Node.js 22.12 or newer, run these commands in the repository root:

```sh
npm ci
npm run build
npm test
```

`main.ts` is the source and `main.js` is the compiled entry point. Tests use mocks, not a live bank or model account. This independent plugin follows the [Alma plugin structure](https://github.com/yetone/alma-plugins#plugin-structure) and is distributed through GitHub.
