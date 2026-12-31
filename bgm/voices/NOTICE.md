# Auto BGM wordless vocal data / 歌声素材

OddVoices vocal data by Nathan Ho — **CC0 1.0 Universal (Public Domain Dedication)**.

- Project: https://oddvoices.org/
- Repository: https://gitlab.com/oddvoices/oddvoices
- Pinned source revision: `33a248af8df88edf5166593bf36b7e24e7bc1f94`
- Upstream data notice: https://gitlab.com/oddvoices/oddvoices/-/blob/33a248af8df88edf5166593bf36b7e24e7bc1f94/voices/LICENSE
- CC0 terms: https://creativecommons.org/publicdomain/zero/1.0/

## 日本語

Air、Cicada、Quakeの単独のm/u/a発声から、先頭の余白除去、DC・低域補正、音量調整、24kHz monoへの変換を行った素材です。曲・歌詞・既存メロディーの録音は含みません。`bank.json` に各ファイルと元抜粋のSHA256、音程マーク、プリセット条件を記録しています。元声3種類から発声・音域・重ね方を変えた6候補であり、6人の別歌手の収録ではありません。

声データはCC0として提供され、商用利用、加工、音源の同梱・再配布にも利用できる条件です。原作者・録音者による本サービスへの参加や推奨を意味しません。実在の歌手の物まねや声の複製を目的としません。

OddVoicesのソフトウェア自体のライセンスはデータとは別です。本実装はその合成コードや学習済みモデルを使わず、CC0発声データを独自の小規模TD-PSOLA処理で利用しています。歌う音はAuto BGMがその曲のキーとコードから新しく作り、歌詞は付けません。

**このCC0表記は追加した声データに対するものです。** ナイロンギター等の伴奏素材、他のソースコード、楽曲全体の条件を一括してCC0へ変更するものではありません。既存の `/bgm/nylon/NOTICE.md`、GPL-2.0表示と提供物、AMYのMIT表記は引き継ぎます。生成結果の偶然の類似や第三者の権利非侵害を保証するものではありません。

## English

These files contain isolated m/u/a phonemes from the Air, Cicada and Quake data sets. They were trimmed, DC/high-pass corrected, level-balanced and converted to 24 kHz mono. They do not contain song recordings, lyrics or an existing musical phrase. `bank.json` records output/source-excerpt SHA256 hashes, pitch epochs and preset parameters. Three source voices provide six vocal styles/layerings; this is not a collection of six distinct singers.

The source vocal data is marked CC0, suitable for commercial use, modification, bundling and redistribution under the terms and limits of CC0. No endorsement or participation by the source authors or performers is implied. No named singer is imitated. The separate OddVoices synthesis software and trained models are not used; this implementation uses the CC0 data in an original small TD-PSOLA processor.

CC0 here applies to the added vocal data, not automatically to the guitar samples, all software, or an entire mixed recording. Keep the existing nylon guitar GPL-2.0 notices/source materials and AMY MIT notices. This notice is not a guarantee against accidental musical similarity or third-party claims.
