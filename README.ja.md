<a name="top"></a>
<p align="right">
  <a href="./README.md">English</a> · <a href="./README.zh-CN.md">简体中文</a> · <strong>日本語</strong>
</p>

<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/hero.svg">
    <img src="./assets/readme/hero.gif" width="100%" alt="関数電卓。2、べき乗、8、等号の順に押すと 256 が表示されます。">
  </picture>
</h1>

**SC-01** はブラウザーでオフラインでも使える関数電卓です。キーボードや画面のキーで式を入力したり、履歴から結果を呼び出して計算を続けたりできます。長い小数は表示時に丸めますが、履歴には正確な分数が残ります。

<p align="center">
  <a href="#start">使い方</a> · <a href="#scientific">関数キー</a> · <a href="#history">履歴</a> · <a href="#engine">コードとテスト</a>
</p>

<p align="center">
  <img src="./assets/readme/ja/examples.svg" width="100%" alt="6 つの計算例。0.1 + 0.2 = 0.3、200 − 15% = 170、2⁸ = 256、sin(30°) = 0.5、5! = 120、2(3 + 4) = 14。">
</p>

<a name="start"></a>
<h2>
  <img src="./assets/readme/ja/section-start.svg" width="100%" alt="01 · オフラインで使う">
</h2>

1. リポジトリをクローンするか、GitHub の **Code → Download ZIP** からダウンロードして展開します。
2. フォルダー構成はそのままに、[index.html](./index.html) をブラウザーで開きます。インストールやサーバーの起動は不要です。
3. 次の式を貼り付けて <kbd>Enter</kbd> を押すと、**23** が表示されます。

```text
sqrt(81) + 2(3 + 4)
```

**入力を間違えたら。** `9 ÷ 0 =` を試してみてください。エラーが表示されたら <kbd>Backspace</kbd> を押し、続けて <kbd>3</kbd> と <kbd>Enter</kbd> を押します。`9 ÷` の部分はそのまま残り、答えは **3** になります。

<a name="scientific"></a>
<h2>
  <img src="./assets/readme/ja/section-scientific.svg" width="100%" alt="02 · 関数キー">
</h2>

<kbd>S</kbd> を押すか **Scientific** を選びます。下の例を試すには、表示をクリアし、角度の単位が **DEG** になっていることを確認してから、<kbd>sin</kbd> <kbd>3</kbd> <kbd>0</kbd> <kbd>=</kbd> の順に押します。

<p align="center">
  <img src="./assets/readme/scientific.webp" width="100%" alt="横向き表示では左側に関数キー、右側に数字キーが並びます。計算結果は sin(30°) = 0.5 です。">
</p>

- **累乗。** <kbd>AC</kbd> <kbd>2</kbd> <kbd>xʸ</kbd> <kbd>8</kbd> <kbd>=</kbd> の順に押すと、冒頭のアニメーションと同じ **256** が表示されます。
- **角度の単位。** **DEG** から **RAD** に切り替え、`sin(pi / 2)` を貼り付けて <kbd>Enter</kbd> を押すと結果は **1** です。
- **その他の関数。** <kbd>2nd</kbd> で逆三角関数、立方根、逆数、`eˣ`、`10ˣ` に切り替わります。もう一度押すと元に戻ります。

### キーボードショートカット

| 操作 | キー |
| --- | --- |
| 計算する | <kbd>Enter</kbd> または <kbd>=</kbd> |
| 直前の入力を削除 | <kbd>Backspace</kbd> |
| クリア | <kbd>Esc</kbd> または <kbd>Delete</kbd> |
| 符号を反転 | <kbd>F9</kbd> |
| 累乗、階乗、括弧 | `^` `!` `( )` |
| 関数キー、履歴、ヘルプ | <kbd>S</kbd> · <kbd>H</kbd> · <kbd>?</kbd> |
| コピーと貼り付け | <kbd>Ctrl+C</kbd> / <kbd>Ctrl+V</kbd> · <kbd>⌘C</kbd> / <kbd>⌘V</kbd> （macOS） |

<a name="history"></a>
<h2>
  <img src="./assets/readme/ja/section-history.svg" width="100%" alt="03 · 履歴とメモリー">
</h2>

**3 分の 1 で試してみましょう。** `1 ÷ 3 =` を計算し、表示された数字をコピーして貼り付け、3 を掛けます。次に **History** から最初の割り算を呼び出して、もう一度 3 を掛けてみてください。

<p align="center">
  <img src="./assets/readme/ja/precision.svg" width="100%" alt="表示された 0.333333333333333 を貼り付けて 3 を掛けると 0.999999999999999 になります。履歴から 1/3 を呼び出して 3 を掛けると、ちょうど 1 になります。">
</p>

**履歴** には結果の分子と分母が保存されます。コピーされるのは画面に表示された数字だけです。ブラウザーでローカルストレージが有効な場合、直近 50 件の結果、角度の単位、キー操作音の設定が残ります。**Clear history** で履歴を消去できます。

**メモリー** には、再読み込みするまで独立した累計値が残ります。<kbd>M+</kbd> と <kbd>M−</kbd> で加減算し、<kbd>MR</kbd> で呼び出し、<kbd>MC</kbd> で消去します。<kbd>AC</kbd> を押してもメモリーの値は残ります。画面の高さが足りない場合は Scientific を閉じるとメモリーキーが表示されます。

<a name="engine"></a>
<h2>
  <img src="./assets/readme/ja/section-engine.svg" width="100%" alt="04 · 計算の仕組み">
</h2>

[計算エンジン](./calculator.js) は式を数値、演算子、関数に分け、優先順位に従って計算します。下の例では、掛け算を先に行います。

<p align="center">
  <img src="./assets/readme/ja/workflow.svg" width="100%" alt="2 + 3 × 4 は 2 + (3 × 4) として計算され、2 + 12 を経て 14 になります。">
</p>

有理数の計算では、分子と分母を 2 つの `BigInt` 値で保持します。入力は数値ごとに 15 桁まで、表示は有効数字 15 桁までです。根号、対数、三角関数の計算には浮動小数点による近似値を使います。扱えるのは対応範囲内の実数です。

| ファイル | 役割 |
| --- | --- |
| [index.html](./index.html) | キー、ダイアログ、読み上げに対応した結果表示 |
| [styles.css](./styles.css) | キーの外観、画面幅に応じた配置、動きの軽減 |
| [app.js](./app.js) | 液晶表示、入力、履歴、クリップボード、操作音 |
| [calculator.js](./calculator.js) | 式の解析と計算 |
| [calculator.test.js](./calculator.test.js) | 回帰テスト |

### テストの実行

Node.js 22 以降を使い、プロジェクトのフォルダーで次のコマンドを実行します。

```sh
node --test calculator.test.js
```

**Node.js 24.20.0 で全 75 件のテストに合格しました。** 小数、演算の優先順位、百分率、関数、等号の連続入力、エラーの修正、式の貼り付け、履歴の精度を確認しています。

---

<p align="center">
  <a href="#top">↑ 先頭に戻る</a> · <a href="./assets/readme/hero.svg">静止画の表紙</a> · <a href="./assets/readme/hero-motion.json">アニメーション設定</a>
</p>
