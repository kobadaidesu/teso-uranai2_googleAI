# Gemini AI 手相占い（拡張版）

Google Gemini AIを使用した手相占いWebアプリケーション。
画像のドラッグ&ドロップ、クリップボード貼り付けに対応した拡張版です。

## 特徴

### 🎯 主要機能
- **AI手相鑑定**: Google Gemini AI (gemini-2.5-flash-image) による高精度な手相分析
- **多様な画像入力方法**:
  - ファイル選択ボタン
  - ドラッグ&ドロップ
  - クリップボード貼り付け (Ctrl+V)
- **トースト通知**: クリック不要の自動消滅通知（成功は緑、エラーは赤）
- **クリップボードコピー**: 鑑定結果を簡単にコピー可能

### 🎨 UI/UX
- 神秘的なグラデーション背景アニメーション
- すりガラス風のモダンなデザイン
- ドラッグオーバー時の視覚的フィードバック
- レスポンシブ対応

## セットアップ

### 1. 必要な環境
- Node.js (v14以上推奨)
- Google Gemini API キー

### 2. インストール

```bash
# 依存関係をインストール
npm install
```

### 3. 環境変数の設定

プロジェクトルートに `.env.local` ファイルを作成:

```env
GEMINI_API_KEY=AIzaSy...（あなたのAPIキー）
PORT=3000
```

Google Gemini APIキーの取得方法:
1. [Google AI Studio](https://makersuite.google.com/app/apikey) にアクセス
2. APIキーを作成
3. `.env.local` に貼り付け

### 4. サーバー起動

```bash
npm start
```

ブラウザで `http://localhost:3000` にアクセス

## 使い方

### 画像のアップロード（3つの方法）

1. **ファイル選択**: 「ファイルを選択」ボタンをクリック
2. **ドラッグ&ドロップ**: 手相画像をアップロード領域にドロップ
3. **貼り付け**: 画像をコピーしてページ内で `Ctrl+V` (Windows) / `Cmd+V` (Mac)

### 鑑定

1. 手のひらの画像をアップロード（10MB以下）
2. 「この手相で占う」ボタンをクリック
3. AIが生命線、知能線、感情線を分析
4. 結果が表示されたら「コピー」ボタンでまとめを保存可能

## 技術スタック

### フロントエンド
- バニラJavaScript (ES6+)
- HTML5 / CSS3
- FileReader API
- Clipboard API
- Drag and Drop API

### バックエンド
- Node.js
- Express.js
- Google Generative AI SDK
- dotenv

## プロジェクト構成

```
teso-uranai2_googleAI/
├── public/                 # 静的ファイル
│   ├── index.html         # メインHTML
│   ├── style.css          # スタイルシート
│   └── script.js          # クライアントサイドJS
├── server.js              # Expressサーバー
├── package.json           # 依存関係
├── .gitignore            # Git除外設定
├── .env.local            # 環境変数（Git管理外）
└── README.md             # このファイル
```

## 主要な追加機能

### ドラッグ&ドロップ
- `.upload-container` 領域にファイルをドロップ
- ドラッグ中は紫色の枠線で視覚的フィードバック
- 複数ファイルの場合は先頭の1枚のみ使用

### クリップボード貼り付け
- ページ内で `Ctrl+V` / `Cmd+V` で画像を貼り付け
- スクリーンショット等をそのまま使用可能

### 共通バリデーション
- 画像ファイルのみ受付 (`image/*`)
- ファイルサイズ上限: 10MB
- エラー時は赤いトースト通知で警告

## API仕様

### POST `/api/analyze`

**リクエスト**:
```json
{
  "imageDataUrl": "data:image/png;base64,...",
  "prompt": "手相占いのプロンプト"
}
```

**レスポンス**:
```json
{
  "resultText": "鑑定結果のテキスト"
}
```

## 注意事項

- APIキーは必ず `.env.local` で管理し、Gitにコミットしないでください
- 画像データはサーバー経由でGoogle Gemini APIに送信されます
- 完全にローカルで完結する処理ではありません

## ライセンス

このプロジェクトは学習・個人利用目的で作成されています。

## 更新履歴

### v2.0 (拡張版)
- ドラッグ&ドロップ機能を追加
- クリップボード貼り付け機能を追加
- トースト通知システムを実装
- 共通の画像処理関数に統一
- UI/UXの改善

### v1.0
- 基本的な手相占い機能
- ファイル選択によるアップロード
- Gemini AI連携
