# 世界一簡単なMCP

- 公開名：KoYM / koyamarium
- 公開日：2026-01-14T10:39:01.000+09:00
- 取得日：2026-12-31T02:09:34.749006+00:00
- 元のnote：https://note.com/hr_koyama/n/n28bd00ad1be5
- テーマ（仮分類）：科学・計算・開発

---

**MCP (Model Context Protocol)** を一言で言うと、**「AIのためのUSB端子」**です。

これまで（LangChainなど）は、AIに道具を使わせるために「専用の配線（Pythonコード）」を毎回書く必要がありました。MCPを使えば、**一度「道具（サーバー）」を作っておけば、Claude Desktopでも、Cursorでも、他のAIエージェントでも、USBを挿すように同じ道具を使い回せます。**

世界一簡単なMCPの使い方は、**「Claude Desktop アプリ」** と **「Python（FastMCP）」** を組み合わせる方法です。

---

### 世界一簡単なMCPサーバーのコード

これまでのコードと似ていますが、決定的な違いは **「AI（LLM）を呼び出していない」** 点です。MCPサーバーは、ただ「道具を提供して待っているだけ」の存在だからです。

まず、ライブラリを入れます。

pip install mcp

そして、Pythonファイル（myserver.py）を作ります。

Python

```
from mcp.server.fastmcp import FastMCP

# 1. サーバーを立ち上げる（名前をつけるだけ）
mcp = FastMCP("My First Server")

# 2. 道具を定義する（@mcp.tool をつけるだけ）
@mcp.tool()
def calculate_bmi(weight_kg: float, height_m: float) -> str:
    """体重と身長からBMIを計算し、健康状態を判定する"""
    bmi = weight_kg / (height_m ** 2)
    status = "普通" if 18.5 <= bmi < 25 else "注意"
    return f"BMIは{bmi:.2f}です。判定: {status}"

# 3. 実行待機（これを書くだけで通信周りを全部やってくれます）
if __name__ == "__main__":
    mcp.run()

```

### どうやって使うのか？（設定ファイルを書く）

このコードを動かすには、クライアント（使い手）である **Claude Desktop アプリ** に「ここに自作のサーバーがあるよ」と教えてあげる必要があります。

PC内の設定ファイル（claude_desktop_config.json）を以下のように書き換えます。

(Macの場合: ~/Library/Application Support/Claude/claude_desktop_config.json)

JSON

```
{
  "mcpServers": {
    "my-demo": {
      "command": "uv",
      "args": [
        "run",
        "with",
        "mcp",
        "--",
        "/絶対パス/path/to/myserver.py" 
      ]
    }
  }
}

```

(※Pythonの実行環境に合わせて uv run や python コマンドを指定します)

### 何が起きるか？（図解）

1. **接続:** Claude Desktop を再起動すると、自動的に myserver.py が裏で起動し、つながります。
2. **認識:** Claudeの画面に、小さなコンセントのアイコン（🔌）が出て、「calculate_bmi という道具を持っています」と表示されます。
3. **会話:** あなたがClaudeに**「身長170cmで体重65kgなんだけど」**と言うだけで、Claudeはこの自作関数を勝手に実行し、「BMIは22.49です。判定: 普通ですね」と答えてくれます。

### これまでの「Tool利用」との決定的違い

- **これまで (LangChainなど):**

  - 「私のPythonプログラム」の中に「AI」を閉じ込めていた。
  - アプリごとにツールの作り直しが必要。
- **MCP:**

  - 「AI（Claude Desktopなど）」と「道具（Python）」が完全に独立している。
  - 一度このサーバーを作れば、将来出る新しいAIアプリにも、設定ファイル一つでこの道具を持たせることができる。

### 次のステップ

これで、あなたのローカル環境にある「計算ロジック」や「ファイル」をClaudeに直結できました。
