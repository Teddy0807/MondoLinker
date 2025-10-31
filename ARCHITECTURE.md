# MondoLinker アーキテクチャ説明

## 📋 目次

1. [全体構成](#全体構成)
2. [データフロー](#データフロー)
3. [バックエンド構造](#バックエンド構造)
4. [フロントエンド構造](#フロントエンド構造)
5. [主要な処理の流れ](#主要な処理の流れ)

---

## 全体構成

### システムアーキテクチャ

```
┌─────────────────┐         HTTP/REST API          ┌─────────────────┐
│                 │◄──────────────────────────────►│                 │
│  フロントエンド   │                                 │   バックエンド    │
│  (React + TS)   │                                 │  (FastAPI)     │
│  Port: 5173     │                                 │  Port: 8000    │
│                 │                                 │                 │
└─────────────────┘                                 └────────┬────────┘
                                                             │
                                                             │ 読み込み
                                                             ▼
                                                      ┌──────────────┐
                                                      │  data/*.json  │
                                                      │  データファイル │
                                                      └──────────────┘
```

### プロジェクト構造

```
MondoLinker/
├── backend/                    # Python バックエンド
│   ├── main.py                # FastAPIサーバー、API定義
│   ├── requirements.txt       # Python依存関係
│   └── README.md
│
├── frontend/                   # TypeScript フロントエンド
│   ├── src/
│   │   ├── components/        # Reactコンポーネント
│   │   │   ├── SearchForm.tsx     # 検索フォーム
│   │   │   ├── SearchResults.tsx  # 検索結果一覧
│   │   │   ├── PublicationDetail.tsx # 文献詳細表示
│   │   │   └── Stats.tsx           # 統計情報表示
│   │   ├── api.ts             # APIクライアント（axios）
│   │   ├── types.ts            # TypeScript型定義
│   │   ├── App.tsx             # メインアプリケーション
│   │   └── main.tsx            # エントリーポイント
│   ├── package.json
│   └── vite.config.ts          # Vite設定（プロキシ設定）
│
└── data/                       # データファイル
    └── *.json                  # 各文献のJSONデータ
```

---

## データフロー

### 1. アプリケーション起動時のフロー

```
ユーザー → ブラウザ → http://localhost:5173
                                    │
                                    ▼
                            ┌──────────────┐
                            │   App.tsx    │
                            │ (useEffect)  │
                            └──────┬───────┘
                                   │
                                   │ getStats()
                                   ▼
                    ┌────────────────────────┐
                    │   api.ts               │
                    │   GET /api/stats       │
                    └───────────┬────────────┘
                                │
                                │ HTTP Request
                                ▼
                    ┌────────────────────────┐
                    │   backend/main.py      │
                    │   @app.get("/api/stats")│
                    └───────────┬────────────┘
                                │
                                │ load_all_publications()
                                ▼
                    ┌────────────────────────┐
                    │   data/*.json          │
                    │   (全ファイル読み込み)   │
                    └───────────┬────────────┘
                                │
                                │ 統計情報を計算
                                ▼
                    ┌────────────────────────┐
                    │   JSON Response        │
                    │   {                    │
                    │     total_publications,│
                    │     total_annotations, │
                    │     ...                │
                    │   }                    │
                    └───────────┬────────────┘
                                │
                                │ Response
                                ▼
                            Stats コンポーネント
                            に表示
```

### 2. 検索処理のフロー

```
ユーザーが検索フォームに入力
        │
        ▼
┌──────────────────┐
│  SearchForm.tsx  │
│  検索条件入力     │
└────────┬─────────┘
         │ onSubmit
         ▼
┌──────────────────┐
│    App.tsx       │
│ handleSearchResults()
└────────┬─────────┘
         │
         │ searchPublications(params)
         ▼
┌──────────────────┐
│    api.ts        │
│ GET /api/search  │
│ ?q=...&mondo_id=...│
└────────┬─────────┘
         │
         │ HTTP Request
         ▼
┌──────────────────────┐
│  backend/main.py     │
│  @app.get("/api/search")│
└──────────┬───────────┘
           │
           │ search_publications()
           ▼
┌──────────────────────┐
│  検索ロジック          │
│  1. load_all_publications()│
│  2. 各文献をフィルタリング │
│  3. スコアリング       │
│  4. ソート            │
│  5. ページネーション   │
└──────────┬───────────┘
           │
           │ SearchResponse
           ▼
┌──────────────────────┐
│  JSON Response       │
│  {                   │
│    total: 100,       │
│    results: [...],   │
│    page: 1           │
│  }                   │
└──────────┬───────────┘
           │
           │ Response
           ▼
┌──────────────────────┐
│  App.tsx             │
│  setSearchResults()  │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  SearchResults.tsx   │
│  検索結果を表示        │
└──────────────────────┘
```

---

## バックエンド構造

### 主要な関数とクラス

#### 1. データモデル（Pydantic）

```python
# データ検証とシリアライゼーション用のクラス
class Publication(BaseModel):
    bibliographic_information: BibliographicInformation
    annotation: List[Annotation]

class SearchResult(BaseModel):
    pmid: str
    title: str
    abstract: str
    mondo_ids: List[str]
    mondo_names: List[str]
    mesh_terms: List[str]
    score: Optional[float] = None
```

**役割:**
- JSONデータの構造を定義
- データ型の検証
- APIレスポンスの自動シリアライゼーション

#### 2. データローダー

```python
def load_all_publications() -> Dict[str, Dict[str, Any]]:
    """data/ディレクトリから全JSONファイルを読み込む"""
```

**動作:**
1. 初回呼び出し時に`data/*.json`を全件読み込み
2. メモリ（`_data_cache`）にキャッシュ
3. 2回目以降はキャッシュを返す

**キャッシュの利点:**
- ファイルI/Oの削減
- 高速な検索処理

#### 3. 検索関数

```python
def search_publications(
    query: Optional[str] = None,
    mondo_id: Optional[str] = None,
    mesh_term: Optional[str] = None,
    pmid: Optional[str] = None,
    limit: int = 20,
    offset: int = 0
) -> tuple[List[Dict[str, Any]], int]:
```

**検索ロジック:**

1. **PMID指定検索**
   - 直接PMIDで文献を返す

2. **条件検索**
   - 各文献に対して以下をチェック:
     - **キーワード検索**: タイトル/要約に含まれるか
     - **Mondo ID検索**: アノテーション内に該当IDがあるか
     - **MeSH検索**: MeSH用語に一致するか

3. **スコアリング**
   - タイトル一致: +10点
   - 要約一致: +5点
   - Mondo ID一致: +20点
   - MeSH一致: +15点
   - より関連性の高い結果を上位に表示

4. **ソートとページネーション**
   - スコア順（降順）でソート
   - offsetとlimitでページング

#### 4. APIエンドポイント

| エンドポイント | メソッド | 説明 |
|-------------|---------|------|
| `/api/search` | GET | 文献検索 |
| `/api/publication/{pmid}` | GET | 特定文献の詳細取得 |
| `/api/stats` | GET | 統計情報取得 |

**CORS設定:**
- フロントエンド（localhost:5173）からのアクセスを許可
- ブラウザのクロスオリジン制約を回避

---

## フロントエンド構造

### コンポーネント階層

```
App (ルートコンポーネント)
├── Stats (統計情報表示)
├── SearchForm (検索フォーム)
├── SearchResults (検索結果一覧)
│   └── 各結果カード
│       └── "詳細を見る" ボタン
└── PublicationDetail (文献詳細表示)
    └── "検索結果に戻る" ボタン
```

### 状態管理（State Management）

#### App.tsx の主要な状態

```typescript
const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
// 検索結果のリスト

const [selectedPublication, setSelectedPublication] = useState<Publication | null>(null);
// 現在選択されている文献（詳細表示中の場合）

const [stats, setStats] = useState<StatsType | null>(null);
// 統計情報

const [total, setTotal] = useState(0);
// 検索結果の総数

const [currentPage, setCurrentPage] = useState(1);
// 現在のページ番号

const [loading, setLoading] = useState(false);
// ローディング状態

const searchParamsRef = useRef<SearchParams>({});
// 検索パラメータの保存（ページネーション用）
```

**`useRef`の役割:**
- 検索条件を保持
- ページ変更時に同じ条件で再検索するため

### 各コンポーネントの役割

#### 1. SearchForm.tsx

**役割:**
- 検索条件の入力フォーム
- 4つの検索方法を提供
  - キーワード検索
  - Mondo ID検索
  - MeSH用語検索
  - PMID検索

**処理の流れ:**
1. ユーザーがフォームに入力
2. "検索"ボタンクリック
3. `handleSearch()`実行
4. `searchPublications()` API呼び出し
5. `onSearch`コールバックで親（App）に結果を渡す

#### 2. SearchResults.tsx

**役割:**
- 検索結果の一覧表示
- ページネーション
- 各結果から詳細表示への遷移

**表示内容:**
- タイトル
- 要約（300文字まで）
- Mondoタグ
- MeSHタグ
- "詳細を見る"ボタン

**ページネーション:**
- "前へ"/"次へ"ボタン
- `onPageChange`で親に通知
- 親（App）が`executeSearch()`を実行

#### 3. PublicationDetail.tsx

**役割:**
- 文献の完全な情報を表示
- Mondoアノテーションの詳細
- MeSH用語の詳細

**表示内容:**
- タイトル・PMID
- 完全な要約
- 全MeSH用語
- Mondoアノテーション
  - 定義
  - 同義語
  - 外部参照（xrefs）
  - 出現箇所（annotation_info）

#### 4. Stats.tsx

**役割:**
- データベースの統計情報を表示
- 4つの統計カード:
  - 総文献数
  - 総アノテーション数
  - ユニークMondo ID数
  - ユニークMeSH用語数

### APIクライアント（api.ts）

**役割:**
- バックエンドAPIとの通信
- axiosベースのHTTPクライアント

**関数:**
- `searchPublications()`: 検索API呼び出し
- `getPublication()`: 文献詳細取得
- `getStats()`: 統計情報取得

**プロキシ設定:**
```typescript
// vite.config.tsで設定
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
  },
}
```

これにより、フロントエンドは`/api`でバックエンドにアクセス可能

---

## 主要な処理の流れ

### 1. アプリケーション初期化

```
1. ブラウザで http://localhost:5173 を開く
   ↓
2. Reactアプリがマウント（App.tsx）
   ↓
3. useEffect実行 → loadStats()呼び出し
   ↓
4. GET /api/stats → バックエンド
   ↓
5. バックエンドがdata/*.jsonを読み込み
   ↓
6. 統計情報を計算して返す
   ↓
7. Statsコンポーネントに表示
```

### 2. 検索実行

```
1. ユーザーが検索フォームに入力
   ↓
2. "検索"ボタンクリック
   ↓
3. SearchForm: handleSearch()
   - 入力値を検証
   - loading = true
   ↓
4. api.searchPublications(params)
   - GET /api/search?q=...&mondo_id=...
   ↓
5. バックエンド: search_publications()
   - 全文献をロード（キャッシュから）
   - 条件に一致する文献をフィルタリング
   - スコアリング
   - ソート
   - ページネーション
   ↓
6. SearchResponseを返す
   ↓
7. App: handleSearchResults()
   - searchResults更新
   - searchParamsRef更新
   - loading = false
   ↓
8. SearchResultsコンポーネントが結果を表示
```

### 3. 詳細表示

```
1. 検索結果で"詳細を見る"クリック
   ↓
2. SearchResults: handleSelect(pmid)
   ↓
3. api.getPublication(pmid)
   - GET /api/publication/{pmid}
   ↓
4. バックエンド: get_publication(pmid)
   - キャッシュから文献データを取得
   ↓
5. Publicationオブジェクトを返す
   ↓
6. App: handleSelectPublication()
   - selectedPublication更新
   ↓
7. PublicationDetailコンポーネントが表示
   - 検索結果は非表示（条件分岐）
```

### 4. ページネーション

```
1. 検索結果ページで"次へ"クリック
   ↓
2. SearchResults: onPageChange(page + 1)
   ↓
3. App: handlePageChange(newPage)
   ↓
4. App: executeSearch(searchParamsRef.current, newPage)
   - 保存された検索条件 + 新しいページ番号
   ↓
5. api.searchPublications({ ...params, page: newPage })
   ↓
6. バックエンドで同じ検索条件でページング
   ↓
7. 新しいページの結果を表示
```

---

## データ構造

### JSONファイル構造（例: 27471819.json）

```json
{
  "bibliographic_information": {
    "pmid": "27471819",
    "title": "Association between meal frequency...",
    "abstract": "This study aimed to assess...",
    "mesh": [
      {
        "id": "D008297",
        "label": "Male",
        "subheadings": []
      },
      ...
    ],
    "publication_types": ["Journal Article"]
  },
  "annotation": [
    {
      "id": "MONDO:0011122",
      "name": "obesity disorder",
      "definition": "A disorder involving...",
      "synonyms": ["obesity disease", "obesity"],
      "xrefs": ["MEDGEN:18127", "DOID:9970", ...],
      "subset": ["otar"],
      "annotation_info": [
        {
          "text": "obesity",
          "start": "784",
          "end": "791",
          "from": "abstract"
        },
        ...
      ]
    }
  ]
}
```

### メモリ内のデータ構造

```python
_data_cache = {
    "27471819": {
        "bibliographic_information": {...},
        "annotation": [...]
    },
    "12345678": {
        ...
    },
    ...
}
```

- **キー**: PMID（文字列）
- **値**: 完全な文献データ（辞書）

---

## 重要な設計判断

### 1. メモリキャッシュ

**理由:**
- 大量のJSONファイルを毎回読み込むと遅い
- 検索処理を高速化

**トレードオフ:**
- メモリ使用量が増加
- データファイル変更時は再起動が必要

### 2. スコアリングシステム

**理由:**
- 検索結果を関連性順にソート
- より有用な結果を上位に表示

**スコア配分:**
- Mondo ID一致: 高優先度（20点）
- タイトル一致: 中優先度（10点）
- MeSH一致: 中優先度（15点）
- 要約一致: 低優先度（5点）

### 3. ページネーション

**理由:**
- 大量の検索結果を効率的に表示
- フロントエンドのパフォーマンス向上

**実装:**
- バックエンドでページング
- 必要な分だけデータを送信

### 4. CORS設定

**理由:**
- フロントエンドとバックエンドが異なるポート
- ブラウザのセキュリティ制約

**設定:**
- localhost:5173（Vite）からのアクセスを許可
- localhost:3000（代替ポート）も許可

---

## 拡張のヒント

### パフォーマンス改善

1. **インデックス化**
   - 検索用のインデックスを事前構築
   - 全文検索エンジン（Elasticsearch等）の導入

2. **データベース化**
   - SQLiteやPostgreSQLへの移行
   - より複雑なクエリのサポート

3. **キャッシュ戦略**
   - Redis等の外部キャッシュ
   - TTL付きキャッシュ

### 機能拡張

1. **高度な検索**
   - 複合条件検索（AND/OR）
   - 範囲検索（日付、PMID範囲）
   - ファジー検索

2. **エクスポート機能**
   - CSV/JSONエクスポート
   - 参考文献形式のエクスポート

3. **ユーザー機能**
   - お気に入り機能
   - 検索履歴

---

以上がMondoLinkerのアーキテクチャと動作の説明です。

