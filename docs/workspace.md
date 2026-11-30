# 题源与维护 / Sources and maintenance

题源为赵凯华、陈熙谋《电磁学》（第四版，高等教育出版社）。题面以教材对应印刷页为准。本站整理独立推导、校对结果并自绘示意图。图形中的归一化示例注明所取条件。

| 作业 | 教材节 | 印刷页 |
| --- | --- | --- |
| 一 | §1.2 | 25–26 |
| 二 | §1.3 | 39–40 |
| 三 | §1.4 | 53–55 |
| 四 | §2.1 | 84、88 |
| 五 | §2.3 | 115–117 |
| 六 | §3.2、§3.3、§3.4 | 作业六配套材料；原题所在印刷页未标注 |

作业六包含 3.2-2、3.3-21、3.3-22、3.4-1 至 3.4-4，共 7 题。按接收的 HTML 与 Markdown 材料整理；电路 SVG 按原题图重绘。3.4-1 原图两个电源的长极板均在上方，因此节点方程使用两个正电源电势，中央电阻向下电流为 $17/530\,\mathrm A$（约 $32.1\,\mathrm{mA}$）。本机原件及 SHA-256 接收清单位于 `.local/materials/hw06/`。

1.4-16 引用 P39 的习题 1.3-3（两个同心球面）。1.2-11 在解答中分别定义距正线的坐标和相对中垂面的坐标。2.1-4 与 2.1-7 按 P84 思考题题意整理。

1. 更新 [题面、检查项与题源](../sources/questions.json) 和对应的 [逐题解答](../sources/solutions/)。
2. 使用 `npm run figures` 生成静电示意图及曲线。作业六的高清电路图是逐张按教材原图核对的矢量文件，可直接在 [图像目录](../public/figures/) 编辑 `circuit-*.svg`。
3. 运行 `npm run bank` 更新应用题库，再执行 `npm run lint`、`npm test` 和 `npm run build`。
4. [Pages 工作流](../.github/workflows/pages.yml) 检查生成文件一致性，再部署静态构建结果。

For English-speaking contributors: edit the bank source and the matching Markdown solution, regenerate figures if needed, rebuild the bank, then lint, test and build. Original textbook materials are kept in a local study archive. The exercise prompts are paraphrased and the illustrations are redrawn.

应用与学习流程以 [MechanicsDrill 的 e2d446c 提交](https://github.com/yuxuan6426/MechanicsDrill/tree/0f70012ae46b26b93cebc6cb4ea82fcef64ece64) 为基线，保留上游许可署名。
