# 砼核雷达站

一座粗野主义混凝土雷达站的像素风控制室。大玻璃窗外是雪原、松林和雾里的巨型建筑，室内的仪器都能点开，查看实时气象资料。

网页：https://03319053e-commits.github.io/tonghe/

- 窗外的光线、云、降水、风向、能见度、日月位置和极光跟着值守地点的实况走，也可以在「窗景」里手动布景。建筑和雪原是虚构的，一年四季都是冬天。
- 站里有六个人和一只猫：值班长秦守一、雷达员林小满、预报员沈砚、报务员薇拉、机务埃诺、实习生陆一鸣，猫叫百帕。他们会按值守地点的天气、钟点、节令和正在放的曲子聊天，点人也能聊两句；名册在「仪器」目录最后一项。人物都是虚构的。
- 十五台仪器：综合实况、气象雷达、逐小时曲线、天气图、电传天气报、预警、空气质量、全球站网、数据链路、配乐、历史同日、日月钟、高空探测、空间天气、观景窗。
- 仪器面板可以拖边框改大小（手机上拖标题栏），字号用标题栏的「字-」「字+」调，选择记在本机。按 F 或点工具条进入全屏。
- 十九首原创配乐和一套现场合成的环境声，音量在「磁带机」里分轨调。

## 资料来源

全部由访问者的浏览器直接读取，没有自建服务器，也没有密钥。取不到时显示上次存下的资料并注明时刻。Open-Meteo 的免费额度按访问者的网络地址计算，每天一万次；网页整天开着大约用三千次，万一用完，实况和预报自动换用 MET Norway。

| 内容 | 来源 | 许可 |
| --- | --- | --- |
| 实况分析、预报、高空、气压场、三十年同日（ERA5） | [Open-Meteo](https://open-meteo.com/) | CC BY 4.0，非商业用途免费 |
| 核对用预报，主来源不可用时顶上 | [MET Norway](https://api.met.no/) | CC BY 4.0 / NLOD |
| 机场实测报文 | [IEM](https://mesonet.agron.iastate.edu/)、[VATSIM](https://metar.vatsim.net/) 转发的 METAR | 公开数据 |
| 芬兰自动站 | [芬兰气象研究所](https://en.ilmatieteenlaitos.fi/open-data) | CC BY 4.0 |
| 雷达拼图 | [RainViewer](https://www.rainviewer.com/) | 个人与教育用途免费，须署名 |
| 空气质量 | 哥白尼大气监测服务（经 Open-Meteo） | CC BY 4.0 |
| 空间天气、极光 | [NOAA SWPC](https://www.swpc.noaa.gov/) | 公开数据 |
| 官方预警 | 美国 NWS、德国 DWD（经 Bright Sky）、挪威 MET Norway | 各自的公开许可 |
| 地名、定位取名 | GeoNames（经 Open-Meteo）、© OpenStreetMap 贡献者 | CC BY 4.0、ODbL |
| 海岸线、国界、城市 | [Natural Earth](https://www.naturalearthdata.com/) | 公有领域 |

太阳和月亮的位置在本机计算，没有请求任何接口。

## 文件

没有依赖和构建步骤，`index.html` 放到任何静态服务器上就能用（直接双击打开不行，浏览器不许 `file://` 读模块）。

- `js/data`　接口、解码、天文计算；`js/scene`　场景与光照；`js/crew`　人物、台词、气泡和头像；`js/ui`　仪器面板；`js/audio`　播放与环境声
- `assets/scene.bin`　全部像素图层。存的是材质和明暗编号，颜色在网页里按天光现算，所以昼夜雾雪共用一套图
- `tools`　画面、地图、字体和音乐的生成脚本，说明见 `tools/README.md`

字体是[缝合像素字体](https://github.com/TakWolf/fusion-pixel-font)的子集，SIL OFL 1.1，许可全文在 `assets/fonts/OFL.txt`。
