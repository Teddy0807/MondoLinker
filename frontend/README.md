# MondoLinker Frontend

TypeScript + React + Vite で実装されたフロントエンドアプリケーションです。

## 前提条件

- **Node.js**: 18.0.0以上
- **npm**: 9.0.0以上

Node.jsのバージョンを確認:
```bash
node --version
```

## セットアップ

```bash
# 依存関係のインストール
npm install
```

## 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 を開きます。

## ビルド

```bash
npm run build
```

ビルド結果は `dist` ディレクトリに出力されます。

## 機能

- **検索機能**: キーワード、Mondo ID、MeSH用語、PMIDで検索
- **検索結果表示**: 文献のリスト表示とページネーション
- **詳細表示**: 個別文献の詳細情報とMondoアノテーション表示
- **統計情報**: データベースの統計情報表示

