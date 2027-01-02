<div align="center">

<img src="docs/pc-glance/icon.png" width="96" alt="">

# PC Glance · 电脑一眼看

**一眼看清电脑在忙什么：处理器、显卡、内存、显存、温度、风扇、耗电。**
**See what your PC is doing at a glance: CPU, GPU, memory, VRAM, temperatures, fans and power.**

免费 · 开源 · 没有广告 · 不收集任何数据
Free · Open source · No ads · No telemetry

**[下载 / Download: PC-Glance.msi (Windows 11, 64-bit)](https://github.com/AlanZChina/pc-glance/releases/latest/download/PC-Glance.msi)**

**[苹果电脑试用版 / Mac trial: PC-Glance.dmg (Apple chip, macOS 13+)](https://github.com/AlanZChina/pc-glance/releases/download/v1.2.3-mac/PC-Glance.dmg)** · [说明 / Notes](https://github.com/AlanZChina/pc-glance/releases/tag/v1.2.3-mac)

**[官网 / Website](https://www.eztechid.com/support/pc-glance)**

[中文](#中文) · [English](#english) · [Bahasa Indonesia](#bahasa-indonesia)

</div>

![3D 零件，型号直接印在上面 / Parts in 3D, with their real names on them](docs/pc-glance/parts-3d.png)

![主页 / Home](docs/pc-glance/home-zh.png)

## 中文

### 它能做什么

- **打开就看到自己的电脑。** 处理器、显卡、内存、硬盘、风扇，自动认出型号，做成 3D 的样子一个个飞进来，正面朝着你摆好；鼠标移上去会跟着转。风扇跟着真实转速变快变慢，转数写在正中间。认不出的牌子只写型号，不乱猜。
- **桌面小组件，24 种款式。** 四款 3D 的：双风扇、展台、小主机、芯片。还有双引擎、赛车仪表、水池、奶茶杯、水墨、三渲二、西部、巴迪克……大小随便拉，位置可以锁住，背景是真的透明。
- **点一下就知道谁在占用。** 点小组件上的处理器、显卡、内存或显存，马上列出占用最多的十个程序。
- **一页看完所有数据。** 每个核心、大小核频率、功耗、风扇转速、硬盘种类、剩余和温度、网速、延迟、今天和最近七天用了多少度电，都在一页里，不用往下滚。谁在占用，用大方块画出来，块越大占得越多。
- **9 套界面风格**，默认是 3D 的“立体”，也有简约、水墨、像素、巴迪克这些。
- **推荐软件。** 53 款挑过的免费软件，一个按钮装好（用 Windows 自带的 winget）。
- **清理和更新。** 清垃圾文件，看哪些软件该更新了。

![四款 3D 小组件 / Four 3D widgets](docs/pc-glance/widgets-3d.png)

![另外 20 款 / The other 20](docs/pc-glance/widgets.png)

### 怎么安装

1. 到[官网](https://www.eztechid.com/support/pc-glance)或[下载页](https://github.com/AlanZChina/pc-glance/releases/latest)下载 `PC-Glance.msi`。
2. 双击它就开始安装。
3. 如果 Windows 弹出蓝色提示，点“更多信息”，再点“仍要运行”。这是因为软件没有买签名证书；源代码都在这里，可以自己看。
4. 安装时 Windows 会问一次要不要授权，点“是”。以后每次打开都直接是管理员模式，不再问，这样才读得到处理器温度和主板风扇。不想要的话，在设置里关掉“始终以管理员身份打开”。

卸载：Windows 设置 → 应用 → 找到 “PC Glance” → 卸载。

### 先说清楚

- 目前在 Windows 11 上测过；Windows 10 应该能用，但还没实测。
- 温度和风扇要看硬件支不支持，读不到的会显示一条横杠。
- 读处理器温度可能需要一个叫 PawnIO 的免费驱动，软件会先问你，不会自己装。
- 界面有 18 种语言，包括中文、英文和印尼语。
- 3D 画面要用到显卡。开着主页时整个软件约占 500 MB 内存，和不用 3D 差不多；读不了 3D 的电脑会自动换成平面的画法。
- 图里的数字是样例数据。
- 有问题或建议，请到 [Issues](https://github.com/AlanZChina/pc-glance/issues) 留言。

## English

- **See your own PC first**: the processor, graphics card, memory, disks and fans are recognised and drawn in 3D, and fly in one by one when the program opens. They face you straight on and turn gently after your mouse. The fans speed up and slow down with the real ones, with the rpm in the middle. A brand it does not know is shown by its model name only.
- **A desktop widget in 24 styles**: four in 3D (twin fans, the stand, a small tower, the chips), and twin engines, race gauges, water tanks, bubble tea, ink wash, cel shaded, Old West, batik and more. Resize it, lock it in place; its background is really transparent.
- **Click to see who is using it**: click CPU, GPU, memory or VRAM on the widget for the ten programs that use it most.
- **Everything on one page**: every core, big and small core clocks, power, fan speeds, disk types, space and temperatures, network, latency, and the electricity used today and in the last seven days. Programs are blocks: the larger the block, the more it takes.
- **9 interface styles**: 3D is the first one, and there are simple, ink wash, pixel, batik and more.
- **Recommended software**: 53 free programs picked by hand, installed with one button through Windows' own winget.
- **Cleanup and updates**: clear junk files and see which programs have updates.

![Home](docs/pc-glance/home-en.png)

**Install.** Download `PC-Glance.msi` from [our website](https://www.eztechid.com/support/pc-glance) or the [releases page](https://github.com/AlanZChina/pc-glance/releases/latest) and double-click it. If Windows shows a blue warning, choose *More info*, then *Run anyway*: the program has no paid signing certificate. Windows asks for permission once, during installation. From then on it opens as administrator without asking, which reading the CPU temperature and the motherboard fans needs; *Always open as administrator* in Settings turns that off.

**Good to know.** Tested on Windows 11; Windows 10 should work but has not been tested. Temperatures and fans depend on your hardware, and a dash means it could not be read. Reading the CPU temperature may need PawnIO, a free driver; the program asks before installing it. With the home page open the whole program takes about 500 MB of memory, 3D or not; without WebGL it draws flat parts instead. The figures in the pictures are sample data. The interface comes in 18 languages.

## Bahasa Indonesia

Aplikasi gratis dan open source untuk melihat kondisi komputer dalam sekali pandang: CPU, GPU, RAM, VRAM, suhu, kecepatan kipas, dan pemakaian listrik. Komponen PC Anda dikenali otomatis dan tampil dalam bentuk 3D. Ada 24 gaya widget desktop, termasuk empat gaya 3D dan batik.

**Cara pasang.** Unduh `PC-Glance.msi` dari [situs kami](https://www.eztechid.com/support/pc-glance) atau [halaman rilis](https://github.com/AlanZChina/pc-glance/releases/latest), lalu klik dua kali. Saat pemasangan, Windows meminta izin satu kali. Pilih *Yes*. Jika muncul peringatan biru dari Windows, pilih *More info*, lalu *Run anyway*, karena program ini belum memakai sertifikat berbayar. Aplikasi tersedia dalam 18 bahasa, termasuk bahasa Indonesia.

![界面风格 / Interface styles](docs/pc-glance/styles.jpg)

## 来源和协议 · Credits and license

PC Glance 是在 **[StellarHub](https://github.com/estebanarosemena/StellarHub) 4.3.0**（作者 **Esteban Arosemena**）的基础上改的，感谢原作者。它不是 StellarHub 的官方版本，有问题请找我们，不要去打扰原作者。

PC Glance is a modified version of **[StellarHub](https://github.com/estebanarosemena/StellarHub) 4.3.0** by **Esteban Arosemena**. It is not an official StellarHub release; please report problems here, not there.

**EZTECH 在 2026 年 12 月做的改动 / Changed by EZTECH in December 2026:** the desktop widget and its 24 styles, the 9 interface styles, a one-page home with the hardware in 3D, new readings (core types, clocks, motherboard fans, disk temperatures), the recommended software list, a shorter menu, its own name, icon and data folder. Automatic updates are off.

- License: [GNU GPL v3.0](LICENSE), the same as the original. You may use, change and share it under the same license.
- Hardware readings: [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) (MPL 2.0) with PawnIO modules (LGPL 2.1).
- 3D drawing: [three.js](https://github.com/mrdoob/three.js) r160 (MIT), already part of StellarHub.
- Notification sound: “UI Utility Pack Vol 1” by JC Sounds on OpenGameArt (CC BY 4.0), trimmed. Hover sound based on “UI hover” by unfa on Freesound (CC0).
- Brand and model names belong to their owners. They are shown only to tell you which part is in your PC; none of these companies made or endorsed this program. 品牌名和型号归各自公司所有，只用来说明你电脑里装的是什么。
- The original's own documents: [README](docs/stellarhub/README.md), [privacy](docs/stellarhub/PRIVACY.md).

## 代码签名 · Code signing policy

安装包目前还没有数字签名。怎么打包、谁来批准、联网做什么，都写在[代码签名说明](CODE_SIGNING.md)和[隐私说明](PRIVACY.md)里。

Releases are not signed yet. How they are made and who approves them: [code signing policy](CODE_SIGNING.md). What the program connects to: [privacy policy](PRIVACY.md).

## 从源码构建 · Build

See [packaging/pc-glance](packaging/pc-glance/README.md).
