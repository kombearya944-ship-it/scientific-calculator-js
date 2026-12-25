<a name="top"></a>
<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="./README.ja.md">日本語</a>
</p>

<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/hero.svg">
    <img src="./assets/readme/hero.gif" width="100%" alt="科学计算器。依次按 2、乘方、8、等号，得到 256。">
  </picture>
</h1>

**SC-01** 是一款可在浏览器中离线使用的科学计算器。你可以用键盘输入算式，点击按键，或从历史记录中调出结果继续计算。屏幕会对较长的小数进行舍入，历史记录则保留精确的分数。

<p align="center">
  <a href="#start">快速上手</a> · <a href="#scientific">科学计算</a> · <a href="#history">历史记录</a> · <a href="#engine">代码与测试</a>
</p>

<p align="center">
  <img src="./assets/readme/zh-CN/examples.svg" width="100%" alt="六个示例。0.1 + 0.2 = 0.3，200 − 15% = 170，2⁸ = 256，sin(30°) = 0.5，5! = 120，2(3 + 4) = 14。">
</p>

<a name="start"></a>
<h2>
  <img src="./assets/readme/zh-CN/section-start.svg" width="100%" alt="01 · 离线运行">
</h2>

1. 克隆仓库，或在 GitHub 上选择 **Code → Download ZIP** 并解压。
2. 保持文件目录结构不变，用现代浏览器打开 [index.html](./index.html)。无需安装依赖或启动服务器。
3. 粘贴下面的算式，按 <kbd>Enter</kbd>。结果应为 **23**。

```text
sqrt(81) + 2(3 + 4)
```

**输错了也不用重来。** 试试 `9 ÷ 0 =`。出现错误后按 <kbd>Backspace</kbd>，再按 <kbd>3</kbd> 和 <kbd>Enter</kbd>。计算器会保留 `9 ÷`，结果为 **3**。

<a name="scientific"></a>
<h2>
  <img src="./assets/readme/zh-CN/section-scientific.svg" width="100%" alt="02 · 科学计算">
</h2>

按 <kbd>S</kbd> 或点击 **Scientific**。要试试图中的算式，先清空屏幕，确认角度单位为 **DEG**，再依次按 <kbd>sin</kbd> <kbd>3</kbd> <kbd>0</kbd> <kbd>=</kbd>。

<p align="center">
  <img src="./assets/readme/scientific.webp" width="100%" alt="横屏模式下，左侧为科学计算功能，右侧为数字键。屏幕显示 sin(30°) = 0.5。">
</p>

- **乘方。** 按 <kbd>AC</kbd> <kbd>2</kbd> <kbd>xʸ</kbd> <kbd>8</kbd> <kbd>=</kbd> 即可重现页首动画中的计算，结果为 **256**。
- **角度单位。** 从 **DEG** 切换到 **RAD**，粘贴 `sin(pi / 2)` 并按 <kbd>Enter</kbd>，得到 **1**。
- **更多函数。** 按 <kbd>2nd</kbd> 可使用反三角函数、立方根、倒数、`eˣ` 和 `10ˣ`。再按一次即可切回。

### 键盘快捷键

| 操作 | 按键 |
| --- | --- |
| 计算结果 | <kbd>Enter</kbd> 或 <kbd>=</kbd> |
| 删除最后一次输入 | <kbd>Backspace</kbd> |
| 清空 | <kbd>Esc</kbd> 或 <kbd>Delete</kbd> |
| 切换正负号 | <kbd>F9</kbd> |
| 乘方、阶乘、括号 | `^` `!` `( )` |
| 科学计算、历史记录、帮助 | <kbd>S</kbd> · <kbd>H</kbd> · <kbd>?</kbd> |
| 复制或粘贴 | <kbd>Ctrl+C</kbd> / <kbd>Ctrl+V</kbd> · <kbd>⌘C</kbd> / <kbd>⌘V</kbd> （macOS） |

<a name="history"></a>
<h2>
  <img src="./assets/readme/zh-CN/section-history.svg" width="100%" alt="03 · 历史记录与存储">
</h2>

**用三分之一做个实验。** 先计算 `1 ÷ 3 =`，复制屏幕上显示的数字，粘贴回来并乘以 3。再打开 **History**，选择最初那条除法记录，再乘一次 3。

<p align="center">
  <img src="./assets/readme/zh-CN/precision.svg" width="100%" alt="粘贴 0.333333333333333 后乘以 3，结果为 0.999999999999999。从历史记录调出分数 1/3 再乘以 3，结果恰好为 1。">
</p>

**历史记录** 保存结果的分子和分母，而复制按钮只会复制屏幕上的数字。浏览器允许本地存储时，最近 50 条结果、角度单位和按键音设置会保留。点击 **Clear history** 可清除历史记录。

**存储器** 单独保存一个累计值，刷新页面时重置。用 <kbd>M+</kbd> 和 <kbd>M−</kbd> 累加或累减，用 <kbd>MR</kbd> 调用，用 <kbd>MC</kbd> 清除。<kbd>AC</kbd> 不影响存储值。屏幕高度不足时，关闭 Scientific 即可看到存储键。

<a name="engine"></a>
<h2>
  <img src="./assets/readme/zh-CN/section-engine.svg" width="100%" alt="04 · 计算原理">
</h2>

[计算引擎](./calculator.js) 将算式拆分为数字、运算符和函数，再按优先级计算。下面的算式会先做乘法。

<p align="center">
  <img src="./assets/readme/zh-CN/workflow.svg" width="100%" alt="2 + 3 × 4 按 2 + (3 × 4) 计算，得到 2 + 12，最终结果为 14。">
</p>

有理数运算使用两个 `BigInt` 值表示分子和分母。每个数最多可输入 15 位数字，结果最多显示 15 位有效数字。开方、对数和三角函数采用浮点近似值。结果仅限支持范围内的实数。

| 项目文件 | 用途 |
| --- | --- |
| [index.html](./index.html) | 按键、对话框和无障碍结果输出 |
| [styles.css](./styles.css) | 按键样式、响应式布局与减少动态效果 |
| [app.js](./app.js) | 液晶屏显示、输入、历史记录、剪贴板和按键音 |
| [calculator.js](./calculator.js) | 表达式解析与计算 |
| [calculator.test.js](./calculator.test.js) | 回归测试 |

### 运行测试

使用 Node.js 22 或更高版本，在项目目录下运行以下命令。

```sh
node --test calculator.test.js
```

**在 Node.js 24.20.0 上，75 项测试全部通过。** 测试涵盖小数、运算优先级、百分比、科学函数、连续按等号、错误修正、粘贴算式和历史记录的精确还原。

---

<p align="center">
  <a href="#top">↑ 返回顶部</a> · <a href="./assets/readme/hero.svg">静态封面</a> · <a href="./assets/readme/hero-motion.json">动画时间设置</a>
</p>
