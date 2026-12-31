# 全自動エージェントのコード

- 公開名：KoYM / koyamarium
- 公開日：2026-01-14T10:16:41.000+09:00
- 取得日：2026-12-31T02:09:34.891553+00:00
- 元のnote：https://note.com/hr_koyama/n/n5c1bf98de60e
- テーマ（仮分類）：科学・計算・開発

---

**LangChain** というフレームワークを使って、先ほどの「思考→道具選択→実行→報告」というループを**全自動化**するコードです。

これこそが、現在多くのAIアプリ開発で使われている標準的な「エージェント実装」の形です。

### 全自動エージェントのコード (LangChain使用)

ここでは、面倒なJSONの解析や、APIの実行結果をAIに戻す処理を、AgentExecutor という機能が全て裏側でやってくれます。

Python

```
from langchain_openai import ChatOpenAI
from langchain.agents import tool, create_tool_calling_agent, AgentExecutor
from langchain_core.prompts import ChatPromptTemplate

# 1. 道具を作る（@toolをつけるだけでAIが使える形式になります）
@tool
def get_weather(city: str):
    """指定された都市の天気を取得します。"""
    # 実際はここで気象庁APIなどを叩く
    return f"{city}は現在、快晴で気温は22度です。"

# 2. 脳みそ (LLM) と道具を紐づける
llm = ChatOpenAI(model="gpt-4o")
tools = [get_weather]

# 3. エージェントの「指示書（プロンプト）」を作る
prompt = ChatPromptTemplate.from_messages([
    ("system", "あなたは親切なアシスタントです。"),
    ("user", "{input}"),
    ("placeholder", "{agent_scratchpad}"), # ここに「思考の履歴」が自動で入る重要ポイント
])

# 4. エージェントの組み立てと実行機能（Executor）の作成
agent = create_tool_calling_agent(llm, tools, prompt)
executor = AgentExecutor(agent=agent, tools=tools, verbose=True)

# 5. 丸投げで実行！
executor.invoke({"input": "東京の天気を教えて"})

```

### 実行すると何が起きるか？ (verbose=True の中身)

コンソールには、AIが裏側で高速に思考・行動しているログ（ReActループ）が表示されます。

1. **Start:** ユーザーの「東京の天気は？」を受け取る。
2. **Thought:** AIが「get_weather ツールを使う必要がある」と判断。
3. **Action:** get_weather(city="東京") を自動実行。
4. **Observation:** 関数から「東京は現在、快晴で気温は22度です。」という戻り値を受け取る。
5. **Final Answer:** 戻り値を元に、「東京は快晴で、気温は22度ですよ」と自然な日本語に直して回答完了。

### エージェントの思考ループ（ReAct）の図解

この AgentExecutor が行っている処理を図にすると、以下のようになります。

このループ構造こそがエージェントの核心です。

単に質問に答えるだけでなく、**「行動（Action）」して、その結果を「観察（Observation）」し、うまくいかなければ「再考（Thought）」**するというプロセスを自律的に繰り返します。

### 次のステップ：さらに高度な世界へ

ここまでで「単体のエージェント」は完成です。

しかし、今のAI業界のトレンドは、一人のエージェントに全てやらせるのではなく、**「チーム」**を組ませることです。

- **リサーチャー役のエージェント**（検索担当）
- **ライター役のエージェント**（記事作成担当）
- **マネージャー役のエージェント**（進行管理担当）

これらを連携させる**「マルチエージェント（Multi-Agent）」**の仕組み（LangGraphやCrewAIなど）について知りたいですか？ それとも、今のコードを自分のPCで動かすための環境構築について知りたいですか？
