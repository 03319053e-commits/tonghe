# 生成脚本

网页本身不需要这些，只有想改画面、地图或音乐时才用得上。

- **室内画面**：`cd tools/art && node build.mjs`（Node 22 以上），写出 `assets/scene.bin`。`wall.mjs` 是窗墙，`cons.mjs` 是控制台，`ops.mjs` 是吊灯、气球、翻牌屏和栏杆。配色在 `js/scene/materials.js`。
- **人物和猫**：`node tools/art/people.mjs`，写出 `assets/folk-0.bin` 到 `folk-3.bin`（四档气温的衣服），两个核约三分半钟；只重画其中几套就写 `node tools/art/people.mjs 1,2`。按二维手绘的办法上色：`folk.mjs`、`cat.mjs` 用简单形状定下每个姿势的轮廓和前后，`chibi.mjs` 落成像素格，每块平涂一个底色、一层影子，影子边上抖一格，再勾线，不算光照；眼睛、眉毛、嘴、手、杯子、铅笔是一格一格点的小图（`folk.mjs` 里的 `EYES`、`BROW`、`HANDS`、`MUG` 等），扣子、绶带、滚边在 `TEX` 里按部件坐标点上去。改发型、衣服、颜色都在 `folk.mjs`；名册近照在 `portrait.mjs`；加动作先在 `moves.mjs` 里登记，再到 `js/scene/folk.js` 里用。
- **窗外景物**：直接改 `js/view`，不用生成。想先看样子就运行 `node tools/view/preview.mjs 输出.png japan,jiangnan 0,1,2,3 day`，参数是地区、第几季、光线（day、cloudy、dusk、night、clear），变种写成 `huabei:ne`。
- **梦里的景**：需要 gcc、numpy、Pillow。`cd tools/dream && python3 expo.py 3`，写出 `assets/dream/expo-*.webp` 和 `expo.json`；末尾的数字是采样，1 看个样子，3 出成品，慢的要十来分钟。每处两个文件：`.c` 用距离函数搭景，`rm.h` 是光线步进，给出每一格的材质、明暗和远近；`.py` 定配色、加雾、抖网点，存成无损 WebP。猫的夜行、教堂、火车、双翼（和 `first`）整张画只有一个镜头、一个灭点，人站在离镜头十一米七的地方，脚下是第 474 行：横坐标 = 620 × 左右 ÷ 远近，纵坐标 = 292 + (3.435 − 高) × 620 ÷ 远近，搭景和让东西动都照这个算；挡在人前面的那部分单出一层 `front`。`first.py` 要写招牌上的字，得先把缝合像素字体十二、十、八格三种的全本（改名 `fp12-full.ttf` 等）放进 `tools/fonts/src/`，或者用环境变量 `FP_DIR` 指过去。`bits.py` 是几样共用的小东西（重画过 `biplane` 就要再跑一遍），`radio.py` 是屋里那台收音机，`view.py` 把图层拼起来看，`thumbs.py` 给收音机的小窗拍小图。放大的样片在 `/tmp/dream/pic`。
- **起居层的屋子**：需要 gcc、numpy、Pillow，字体同上（招牌、名牌、海报上的字）。`cd tools/home && FP_DIR=字体目录 python3 home.py 3 lounge,pool`，写出 `assets/home/lounge.bin` 等；1 看样子，3 出成品，走廊最慢，要二十来分钟。一间屋一个 `.c`：`hm.h` 是屋子的壳、窗和灯，`kit.h` 是桌椅床柜这些家具，都用距离函数搭，镜头和梦里的景是同一个。每组灯单独打一遍光，存成单独一层，网页里才能一盏一盏开关。站位在 `js/home/places.js`，挪了家具要跟着改。
- **下了班的人**：`node tools/art/home.mjs`，写出 `assets/home/f-*.bin`（便服、睡衣、浴袍）和 `d-0.bin` 到 `d-3.bin`（四套制服）；只重画一两份就写 `node tools/art/home.mjs lin,d2`。衣服在 `casual.mjs`，姿势在 `home.mjs` 和 `folk.mjs`。
- **梦里的人**：`node tools/art/dream.mjs`，写出 `assets/folk-d.bin`，画法和上面的人物一样。后面加 `train` 写 `folk-t.bin`（火车露台上按远近画成三种大小），加 `young` 写 `folk-y.bin`，加 `guard` 写 `folk-q.bin`（四套衣服）。
- **头像**：需要 numpy、Pillow、skia-python。`PYTHONHASHSEED=0 python3 tools/say/bake.py`，写出 `assets/say/cast.png`。`kit.py`、`px.py` 是画线、分色和落格的工具，`head.py`、`face.py` 定头和五官的比例（正面到十五度），`mat.py` 是呢子、皮子、毛线、金属、头发各自的笔触，其余一人一个文件，`young.py` 是年轻的那两位，`guest.py` 是坐直升机来的那位。只想看一个人：`python3 tools/say/view.py shen`，图在 `/tmp/v.png`。
- **音乐**：需要 gcc、ffmpeg、numpy。`cd tools/music && python3 tracks.py 1 5 9` 重做第 1、5、9 首，写进 `assets/audio`。前十首在 `tracks.py`，后九首在 `more.py`，梦里的十六首和 `first`、`tram`、`waltz` 在 `dreams.py`（`python3 dreams.py cats train`）；`inst.py` 是乐器和混音台，`dsp.c` 是底层合成，第一次运行会自动编译。
- **地图与机场表**：把 Natural Earth 的 `ne_50m_land`、`ne_50m_coastline`、`ne_50m_lakes`、`ne_50m_admin_0_boundary_lines_land`、`ne_50m_populated_places`（GeoJSON，见 https://github.com/nvkelso/natural-earth-vector/tree/master/geojson ）和 NOAA 航空天气中心的 `stations.cache.json.gz`（改名 `st.gz`）放进 `tools/src/`，再运行 `python3 tools/geo.py`。
- **字体**：`tools/fonts/mkfont.py`，开头写了需要的文件。
