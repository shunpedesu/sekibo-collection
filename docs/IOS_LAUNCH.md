# 石棒コレクション iOS ローンチ手順

## 現在地

ローカルのHTMLと画像をアプリに同梱するCapacitor構成、CodemagicのTestFlightビルド設定、1024pxアイコンを用意済み。GitHubリポジトリ `shunpedesu/sekibo-collection` とCodemagicアプリを接続済み。Bundle IDは `jp.yorimichi.sekibocollection` を設定している。

2026-12-02の初回ビルドは、CodemagicがこのBundle ID用のApp Store配布プロファイルを見つけられず、ビルド開始前に停止した。Apple Developer側のApp IDとCodemagicの署名プロファイル設定が次の作業。

2026-12-07: v1.5.2のWeb素材を `npm run ios:sync` でiOSプロジェクトへ同期済み。Windows環境にはXcodeとCocoaPodsがないため、IPAの作成は未実施。Codemagicの署名プロファイル設定後、Macビルドで確認する。

## 既存3アプリと同じ流れ

1. このフォルダをGitHubの新しいリポジトリに登録し、Codemagicへ接続。
2. Apple Developer / App Store Connectで上記Bundle IDのApp IDとアプリを作成。日本語を主言語に設定。
3. Codemagicで既存の `codemagic` App Store Connect連携を選択。署名証明書とApp Store配布用プロファイルを設定。
4. `ios-testflight` を実行。IPAとTestFlightへのアップロードを確認。
5. iPhone実機で9作品のポップアップ、外部ゲーム遷移、戻り操作、音、画面サイズを確認。
6. `docs/APP_STORE_LISTING.md` をもとに掲載情報、プライバシーURL、スクリーンショット、年齢レーティングを登録。
7. 審査メモに、9本のゲームを選べるコレクション体験と外部サイトへの遷移を明記し、審査に提出。

## 公開前の確認項目

- PLiCyの3作品が作者一覧からの遷移になっている。作品個別URLを確定する。
- 9作品の制作意図を記した「作者のひとこと」は仮の文章。本人確認後に公開する。
- 所要時間は推定。実際にプレイして確定する。
- 夜の当番は9ゲームを含むサイトのため、タイトル上の「9作品」と収録範囲を確認する。
- App Store審査ではリンク集扱いのリスクがある。ゲームを選ぶ体験、収録内容、実際のプレイ導線を実機で説明できるようにする。
- 外部ゲーム内での戻り方を確認し、必要ならアプリ内ブラウザを導入する。

## ビルド番号

画面表示と `package.json`、`scripts/patch-ios.sh` の公開版番号をそろえる。Codemagicの `BUILD_NUMBER` をiOSビルド番号に使う。

2026-12-12: v1.9.0 のWeb素材を `npm run ios:sync` で同期。CocoaPodsとXcodeがないため、IPA作成とiPhone実機確認は未実施。
