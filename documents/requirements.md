# 仕様書：都道府県別ビラランキングアプリ（ローカル版）

## 1. 概要

### 1.1 目的
日本地図から都道府県を選択し、その都道府県に紐づく  
「仮想イベントのビラ」をランキング形式で閲覧・評価できる  
ローカル実行アプリを作成する。

### 1.2 実行環境
- ローカルPCのみで動作
- フロントエンド：ブラウザ
- バックエンド：ローカルNode.js
- データ管理：JSONファイル
- ネットワーク通信：localhostのみ

---

## 2. アプリ全体構成

### 2.1 画面構成
1. 日本地図画面  
2. 都道府県画面（ビラ一覧）  
3. ビラ登録画面（簡易）

### 2.2 画面遷移
- 日本地図 → 都道府県画面  
- 都道府県画面 → ビラ登録  
- ビラ登録完了 → 都道府県画面  

---

## 3. 機能要件

### 3.1 日本地図画面
- 日本地図（SVG）を表示
- 都道府県クリックで prefCode を取得
- /pref/{prefCode} に遷移

---

### 3.2 都道府県画面
- 選択中の都道府県名を表示
- ビラ一覧を表示
- ビラは「いいね数」降順でランキング表示
- 表示項目
  - ランキング順位
  - タイトル
  - いいね数
  - 作成日時
- 「いいね」ボタンで +1
- 「ビラを登録」ボタンを表示

---

### 3.3 ビラ登録
- 対象都道府県にビラを登録
- 入力項目
  - タイトル（必須）
  - 場所 （任意）
  - イベント開催期間 （任意）
  - 説明（任意）
  - ビラ画像
  - 参考URL
- 登録後、一覧に反映

---

## 4. データ設計

### 4.1 Flyer（ビラ）

```
{
    "id": "string",
    "prefCode": "string",
    "title": "string",           
    "place": "string",            
    "eventPeriod": "string",     
    "description": "string",     
    "image": jpeg,png,pdfなど,      
    "url": "string",   
    "likeCount": 0,
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
}
```

---

## 5. アーキテクチャ

### 5.1 採用方針
- クリーンアーキテクチャを採用
- UseCase は永続化手段を知らない
- Repository をインタフェースとして定義

### 5.2 レイヤ構成

```
domain/
  entities/
usecase/
  ports/
  interactors/
infrastructure/
  persistence/
  repository/
ui/
```

---

## 6. Repositoryインタフェース

### 6.1 FlyerRepository
- listByPref(prefCode)
- create(flyer)
- incrementLike(flyerId)

---

## 7. 永続化（MVP）

### 7.1 方式
- JSONファイルによる管理
- Node.js API 経由で読み書き

### 7.2 ファイル
- data/flyers.json

---

## 8. 非機能要件
- 小さく作って差し替え可能な設計
- UIは最低限
- 認証なし
- 同時アクセスは考慮しない

---

# 進捗管理書（スモールステップ開発）

../progress_managements.mdに記載
