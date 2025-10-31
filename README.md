# MondoLinker

PubMed文献データベースとMondoオントロジーを紐付けた検索システムです。TypeScriptとPythonを使用してWebアプリケーションとして実装されています。

## 概要

MondoLinkerは、PubMed文献にMondoオントロジーアノテーションを付与したデータを検索・閲覧できるWebアプリケーションです。

### 主な機能

- **多様な検索方法**
  - キーワード検索（タイトル・要約）
  - Mondo ID検索
  - MeSH用語検索
  - PubMed ID検索
  
- **検索結果表示**
  - 検索結果の一覧表示
  - ページネーション対応
  - スコアリングによる結果のランキング

- **詳細情報表示**
  - 文献の完全な情報表示
  - Mondoアノテーションの詳細
  - MeSH用語の表示
  - アノテーションの出現箇所の表示

- **統計情報**
  - データベース内の総文献数
  - 総アノテーション数
  - ユニークなMondo ID数
  - ユニークなMeSH用語数

## プロジェクト構成

```
MondoLinker/
├── backend/          # Python + FastAPI バックエンド
│   ├── main.py       # APIサーバー
│   ├── requirements.txt
│   └── README.md
├── frontend/         # TypeScript + React フロントエンド
│   ├── src/
│   │   ├── components/
│   │   ├── api.ts
│   │   ├── types.ts
│   │   └── App.tsx
│   ├── package.json
│   └── README.md
└── data/             # PubMed文献データ（JSON形式）
    └── *.json
```

## セットアップ

### 前提条件

- **Python**: 3.8以上
- **Node.js**: 18.0.0以上
- **npm**: 9.0.0以上（またはyarn）

バージョン確認:
```bash
python --version
node --version
npm --version
```

**注意**: Node.jsが古い場合（v10やv12など）、Viteが動作しません。Node.js 18以上にアップグレードしてください。

### バックエンドのセットアップ

```bash
cd backend

# 仮想環境の作成（推奨）
python -m venv venv
source venv/bin/activate  # Windowsの場合は venv\Scripts\activate

# 依存関係のインストール
pip install -r requirements.txt

# サーバーの起動
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

バックエンドAPIは http://localhost:8000 で起動します。
APIドキュメントは http://localhost:8000/docs で確認できます。

### フロントエンドのセットアップ

```bash
cd frontend

# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

フロントエンドは http://localhost:5173 で起動します。

## 使用方法

1. バックエンドとフロントエンドを起動します（上記のセットアップを参照）

2. ブラウザで http://localhost:5173 を開きます

3. 検索フォームに検索条件を入力します：
   - **キーワード検索**: タイトルや要約から検索
   - **Mondo ID**: 例: `MONDO:0011122`
   - **MeSH用語**: 例: `Obesity`
   - **PubMed ID**: 例: `27471819`

4. 「検索」ボタンをクリックして結果を表示します

5. 検索結果から「詳細を見る」をクリックすると、文献の詳細情報とMondoアノテーションを確認できます

## API エンドポイント

### GET /api/search
文献を検索します。

**クエリパラメータ:**
- `q`: 検索クエリ（タイトル、要約）
- `mondo_id`: Mondo IDで検索
- `mesh`: MeSH用語で検索
- `pmid`: PubMed IDで検索
- `page`: ページ番号（デフォルト: 1）
- `page_size`: 1ページあたりの結果数（デフォルト: 20）

### GET /api/publication/{pmid}
指定されたPMIDの文献詳細を取得します。

### GET /api/stats
データベースの統計情報を取得します。

## データ形式

各JSONファイルは以下の構造を持ちます：

```json
{
  "bibliographic_information": {
    "pmid": "27471819",
    "title": "...",
    "abstract": "...",
    "mesh": [...],
    "publication_types": [...]
  },
  "annotation": [
    {
      "id": "MONDO:0011122",
      "name": "...",
      "definition": "...",
      "synonyms": [...],
      "xrefs": [...],
      "subset": [...],
      "annotation_info": [...]
    }
  ]
}
```

## 技術スタック

- **バックエンド**
  - Python 3.8+
  - FastAPI
  - Pydantic
  - Uvicorn

- **フロントエンド**
  - TypeScript
  - React 18
  - Vite
  - Axios

## ライセンス

MIT License

## 開発者向け情報

### 開発モードでの実行

バックエンドとフロントエンドの両方を開発モードで実行する場合：

**ターミナル1（バックエンド）:**
```bash
cd backend
uvicorn main:app --reload
```

**ターミナル2（フロントエンド）:**
```bash
cd frontend
npm run dev
```

### データの追加

新しい文献データを追加する場合は、`data/`ディレクトリに`{pmid}.json`という形式でJSONファイルを配置してください。バックエンドは起動時に自動的に全JSONファイルを読み込みます。
