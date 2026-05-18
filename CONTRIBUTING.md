# Vibe Recruit 共同開発マニュアル

## はじめに

このドキュメントは、Vibe Recruitの開発に参加する方向けのセットアップガイドです。

---

## 事前準備（初回のみ）

以下のツールをPCにインストールしてください。

| ツール | 用途 | ダウンロード先 |
|---|---|---|
| Git | バージョン管理 | https://git-scm.com/downloads |
| Node.js (v18以上) | 開発環境 | https://nodejs.org/ja |
| VS Code（推奨） | コードエディタ | https://code.visualstudio.com |

インストール確認（ターミナルで実行）:
```bash
git --version   # git version 2.x.x と表示されればOK
node --version  # v18.x.x 以上ならOK
npm --version   # 8.x.x 以上ならOK
```

---

## GitHubアカウントの準備

1. https://github.com にアクセスしてアカウントを作成
2. 作成したユーザー名をオーナー（nakanok-demo）に伝える
3. オーナーからの招待メールを承認する

---

## プロジェクトのセットアップ

### 1. リポジトリをクローン

ターミナル（Windowsはコマンドプロンプト or PowerShell）を開いて実行:

```bash
git clone https://github.com/nakanok-demo/vibe-recruit.git
cd vibe-recruit
```

### 2. 依存パッケージをインストール

```bash
npm install
```

### 3. 環境変数ファイルを作成

`.env.example` をコピーして `.env` という名前で保存:

```bash
# Mac / Linux
cp .env.example .env

# Windows（コマンドプロンプト）
copy .env.example .env
```

`.env` ファイルを開き、Supabaseのキーを入力してください（オーナーから共有されます）:

```
VITE_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_OPENAI_API_KEY=          ← 現在は空でOK（デモモードで動作します）
```

### 4. 開発サーバーを起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 を開くとアプリが表示されます。

---

## 日常の開発フロー

### 作業開始前（最新のコードを取得）

```bash
git pull
```

### コードを変更したら

```bash
git add .
git commit -m "変更内容を一言で（例: 学生詳細画面のレイアウト修正）"
git push
```

push後、約1〜2分でVercelに自動デプロイされます。

### 公開URL

https://vibe-recruit.vercel.app

---

## ブランチを使った安全な開発（推奨）

直接 `main` ブランチに push するとすぐ本番に反映されます。
機能追加やバグ修正は専用ブランチで作業するのが安全です。

```bash
# 新しいブランチを作成して移動
git checkout -b feature/機能名

# 作業・コミット後、GitHubにpush
git push origin feature/機能名
```

GitHub上でプルリクエスト（PR）を作成してレビューしてもらってからマージします。

---

## プロジェクト構成

```
src/
├── App.jsx                  # メインアプリ・ルーティング
├── components/
│   ├── Sidebar.jsx          # サイドバー
│   ├── Dashboard.jsx        # 学生管理一覧
│   ├── StudentCard.jsx      # 学生カード
│   ├── StudentDetail.jsx    # 学生詳細モーダル
│   ├── AddStudentModal.jsx  # 学生追加モーダル
│   ├── Recording.jsx        # 録音・AI分析
│   ├── Questionnaires.jsx   # アンケート管理
│   ├── Events.jsx           # イベント管理
│   └── PublicForm.jsx       # 公開アンケートフォーム
└── lib/
    ├── supabase.js          # Supabase接続設定
    ├── openai.js            # OpenAI API（デモモード対応）
    └── storage.js           # データ保存（Supabase / localStorage）
```

---

## よくあるトラブル

### `npm install` でエラーが出る
→ Node.jsのバージョンを確認。v18以上が必要です。

### アプリが表示されない
→ `.env` ファイルが作成されているか確認してください。

### push できない
→ GitHubのCollaboratorとして招待されているか確認してください。
　 招待されている場合は `git pull` を先に実行してみてください。

### OpenAI機能が使えない
→ 現在はデモモードで動作します。APIキーは会社の請求問題解決後に設定予定です。

---

## 連絡先

問題が解決しない場合はオーナー（nakanok-demo）にGitHubのIssueで連絡してください。
