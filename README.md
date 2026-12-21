# fun-now-and-future-frontend

公立はこだて未来大学の学内サイネージと、そこに載せるニュースの投稿画面のフロントエンド。
バックエンドは [fun-now-and-future-backend](https://github.com/Funcy-ICT/fun-now-and-future-backend)。

| アプリ | フォルダ | 何をするか | どこで動くか |
| --- | --- | --- | --- |
| サイネージ | [signage/](signage/) | 食堂とバス停の混雑度、天気、学内トピックス（ニュース）を表示する | 学内の Raspberry Pi（自動デプロイなし） |
| 投稿画面 | [web/](web/) | 学生が大学の Google アカウントでログインし、サイネージに載せるニュースを申請する | Firebase Hosting: https://fun-now-and-future-510007.web.app/ |

## 全体の流れ

```
[ESP32センサー] ──> ingest ──> (集計) ──> GET /getCongestion ──> サイネージの混雑度
[投稿画面 web] ──Auth0のトークン──> app: POST /pr-assets ──> 審査待ち ──(管理画面で承認)──> GET /signage/assets ──> サイネージの学内トピックス
サイネージのQRコード ──> 投稿画面
```

バックエンドは Cloud Run の 3 つのサービスに分かれている。フロントが呼ぶのは次の 2 つ。

| サービス | URL | フロントから呼ぶもの |
| --- | --- | --- |
| `ingest` | https://ingest-638313186296.asia-northeast1.run.app | サイネージ: `/getCongestion`, `/signage/assets` |
| `app` | https://app-638313186296.asia-northeast1.run.app | 投稿画面: `/pr-assets` |

API の型は、バックエンドの Release で配っている `@fnaf/api-types` を読む（`package.json` に URL がある）。

## 今の状況（2026-12-21 時点）

### サイネージ

| 項目 | 状況 |
| --- | --- |
| 混雑度（食堂・バス停） | 画面とAPIの呼び出しはできている。**バックエンドにまだデータが無い**（`/getCongestion` が `No data found` を返す）ので、今は**デモデータ**で表示している |
| 学内トピックス | 画面とAPIの呼び出しはできている。承認済みの投稿がまだ無いので、今は**デモデータ**で表示している |
| QRコード | 投稿画面（https://fun-now-and-future-510007.web.app/ ）を開くものに変えた |
| 天気 | 気象庁のAPIから取っている |
| バス停の location | 仮に `bus` にしている。バックエンドで決まった ID に合わせる（[Bus.tsx](signage/src/components/Bus/Bus.tsx) の TODO） |

デモデータを表示しているときは、画面の右下に「デモデータを表示中」と出る。

### 投稿画面

| 項目 | 状況 |
| --- | --- |
| 画面（入力 → 確認 → 完了） | できている。項目はバックエンドの入力に合わせた（カテゴリ、タイトル30字、本文100字、JPEG/PNGで10MBまでの画像、掲載期間、掲載許諾） |
| ログイン（Auth0） | コードはできている。**Auth0 の設定値が GitHub に入っていない**ので、**公開中の画面ではログインできない** |
| 投稿（POST /pr-assets） | コードはできている。下の「残っている作業」が済むまで、**実際には投稿できない** |
| 自分の投稿の一覧・取り下げ | API を呼ぶ関数（[web/src/api/api.ts](web/src/api/api.ts)）だけある。画面はまだ無い |
| 掲載許諾の文言 | バックエンドの仮の版（`2026-10-draft`）に合わせている。本番の文言はまだ決まっていない |

## 残っている作業

### 投稿画面を本当に使えるようにする（優先）

1. **GitHub の Variables を設定する**（リポジトリの Settings → Secrets and variables → Actions → Variables）

   | 名前 | 値 |
   | --- | --- |
   | `VITE_API_BASE_URL` | `https://app-638313186296.asia-northeast1.run.app` |
   | `VITE_AUTH0_DOMAIN` | Auth0 のテナントのドメイン（`https://` と末尾の `/` は付けない）。バックエンドの `AUTH0_DOMAIN` と同じ |
   | `VITE_AUTH0_CLIENT_ID` | Auth0 に登録した、投稿画面用の Single Page Application のクライアント ID |
   | `VITE_AUTH0_AUDIENCE` | `https://fun-now-and-future/api`（バックエンドの `AUTH0_AUDIENCE` と同じ） |

   設定したら、Actions の「Deploy web」を手動で実行（Run workflow）して、デプロイし直す。

2. **Auth0 の SPA アプリケーションに URL を登録する**
   Allowed Callback URLs、Allowed Logout URLs、Allowed Web Origins に、次の 2 つを入れる。

   * `https://fun-now-and-future-510007.web.app`
   * `http://localhost:5173`（ローカルで試すとき）

3. **バックエンドの CORS を設定する**（バックエンド側の作業）
   `app` の `APP_ALLOWED_ORIGINS` に、
   `https://fun-now-and-future-510007.web.app,https://fun-now-and-future-510007.firebaseapp.com` を入れて、デプロイし直す。
   今はどのオリジンも許していないので、ブラウザからの投稿は必ず失敗する。

### サイネージを本物のデータにする

1. センサーのデータがバックエンドに届くようにする（バックエンド側の作業）
2. Raspberry Pi の `signage/.env.local` で `VITE_USE_DEMO_DATA=false` にする（下の「デモデータの切り替え」）
3. バス停の location の ID を、バックエンドに合わせる

### そのほか

* 投稿画面に「自分の投稿の一覧」と「取り下げ」の画面を作る
* Lottieの作品: デザインの決まったアニメーションと文言に差し替え、バックエンドが main に入ったら本物の API で確かめる
* 掲載許諾の本番の文言が決まったら、投稿画面の文言と `CONSENT_VERSION` を合わせる
* `signage` の `@fnaf/api-types` が v0.1.0 のまま（`web` は v0.1.1）。揃える

## 動かし方

Node.js 24 を使う（CI と同じ）。

### サイネージ

```sh
cd signage
npm install
cp .env.example .env.local   # 値を書き換える
npm run dev                  # http://localhost:5173
```

ブラウザからは同じオリジンで API を呼び、Vite の proxy でバックエンドへ転送する（バックエンドが CORS を返さないため）。

| 環境変数（`signage/.env.local`） | 意味 |
| --- | --- |
| `VITE_API_BASE_URL` | `/` のままにする（proxy を使う） |
| `API_PROXY_TARGET` | proxy の転送先。デプロイ済みなら `https://ingest-638313186296.asia-northeast1.run.app`、ローカルのバックエンドなら `http://localhost:8080` |
| `VITE_SIGNAGE_API_KEY` | `/signage/assets` を呼ぶための API キー。バックエンドの担当に聞く。**コミットしない** |
| `VITE_USE_DEMO_DATA` | `true` ならデモデータを表示する。`false` か未設定なら本物のデータ |

#### デモデータの切り替え

* `VITE_USE_DEMO_DATA=true` のとき、[signage/src/api/api.ts](signage/src/api/api.ts) の `getCongestion` と `getNews` が、バックエンドを呼ばずに [signage/src/api/demo.ts](signage/src/api/demo.ts) のデータを返す
* 混雑度は日本時間の時刻で変わる（食堂は昼休み、バス停は朝と夕方に混む）。ニュースは 3 件で、画像は `signage/public/demo/` にある
* 本物のデータにするには `.env.local` で `VITE_USE_DEMO_DATA=false` にし、`npm run dev` を起動し直す。画面のコードは変えなくてよい
* 本物のデータで動くようになったら、`demo.ts` と `public/demo/` は消してよい

#### Lottieの作品（動的サイネージ）

状況で表示が変わるアニメーションを、学内トピックスの1枚として出す。設計はバックエンドの [issue #128](https://github.com/Funcy-ICT/fun-now-and-future-backend/issues/128) と ADR 0021。

* バックエンドの API（`GET /signage/works` を5分ごと、`GET /signage/state` を10秒ごと）は、まだ `feature/dynamic-signage` にあり main に入っていない。今は**デモデータでだけ動く**
* 型パッケージに型が無いので、[signage/src/api/signageWorks.ts](signage/src/api/signageWorks.ts) に型を写している。配られたら差し替える
* テンプレートは [signage/src/templates/](signage/src/templates/) に置く。今は `recruit`（協力者の募集）だけ
  * `progress.json`（進み具合のバー）と `celebrate.json`（お祝いの紙吹雪）は**仮のアニメーション**。デザインが決まったら、同じ名前の JSON を差し替える
  * 進み具合のバーは、フレーム0で0%、100で100%になるように作る（値に合わせて、そのフレームで止める）
  * 文言は [RecruitTopic.tsx](signage/src/templates/recruit/RecruitTopic.tsx) の `TEXTS` にある（値に自由な文を入れられないため）。これも仮
* デモのときは `?demo-state=needed`（`almost` `completed` `closed` `unavailable`）を URL に付けると、その状態で止まる。付けなければ40秒ごとに状態が変わる
* QRコードの飛び先は `app` の `/qr/{作品のid}`。変えるときは `VITE_QR_BASE_URL`

### 投稿画面

```sh
cd web
npm install
cp .env.example .env.local   # 値を書き換える
npm run dev                  # http://localhost:5173
```

| 環境変数（`web/.env.local`） | 意味 |
| --- | --- |
| `VITE_API_BASE_URL` | `app` の URL。ローカルのバックエンドなら `http://localhost:8080` |
| `VITE_AUTH0_DOMAIN` / `VITE_AUTH0_CLIENT_ID` / `VITE_AUTH0_AUDIENCE` | 上の「GitHub の Variables」と同じ値 |

## CI とデプロイ

| ワークフロー | いつ動くか | 何をするか |
| --- | --- | --- |
| [ci.yml](.github/workflows/ci.yml) | PR と main への push | `signage` と `web` の lint とビルド |
| [deploy-web.yml](.github/workflows/deploy-web.yml) | main への push で `web/` などが変わったとき。手動でも動かせる | 投稿画面をビルドし、Firebase Hosting（プロジェクト `fun-now-and-future-510007`）にデプロイする。`VITE_*` の値は GitHub の Variables から渡す |

サイネージは自動ではデプロイしない。Raspberry Pi で `git pull` して、ビルドするか `npm run dev` で動かす。

## フォルダの構成

```
signage/
  src/api/api.ts        バックエンドの呼び出し（デモデータとの切り替えもここ）
  src/api/demo.ts       デモデータ
  src/components/       Header, News, Bus, Dining, Weather, Congestion
  public/demo/          デモのニュースの画像
web/
  src/api/api.ts        /pr-assets の呼び出しと、入力の上限などの定数
  src/App.tsx           ログイン → 入力 → 確認 → 完了 の画面
  src/main.tsx          Auth0 の設定
firebase.json           Firebase Hosting の設定（web/dist を公開する）
```
