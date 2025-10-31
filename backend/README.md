# MondoLinker Backend

Python + FastAPI で実装されたバックエンドAPIサーバーです。

## セットアップ

```bash
# 仮想環境の作成（推奨）
python -m venv venv
source venv/bin/activate  # Windowsの場合は venv\Scripts\activate

# 依存関係のインストール
pip install -r requirements.txt
```

## 起動方法

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

APIドキュメントは http://localhost:8000/docs で確認できます。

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

