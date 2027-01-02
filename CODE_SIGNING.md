# 代码签名说明 · Code signing policy

**现状：** PC Glance 目前的安装包还没有数字签名，所以 Windows 会弹出提示。我们准备向 [SignPath Foundation](https://signpath.org/) 申请给开源软件的免费签名，还没有获批。获批之前，这里列的是我们发布时遵守的规矩。

**Status:** PC Glance releases are **not signed yet**, which is why Windows shows a warning. We are preparing to apply to the [SignPath Foundation](https://signpath.org/), which signs open source programs for free. Nothing has been approved so far. This page says how a release is made, and how it will be signed if we are accepted.

## How a release is made

- Only this repository's source code goes into the program, plus the open source components listed in [Credits and license](README.md#来源和协议--credits-and-license).
- From the next version on, `PC-Glance.msi` is built by GitHub's own Windows from a tagged commit: [the workflow](.github/workflows/windows.yml) and [the build script](packaging/pc-glance/build_windows.py). The same run installs it, opens it and uninstalls it.
- Version 1.3.0 and earlier were put together on our own PC, as described in [packaging/pc-glance](packaging/pc-glance/README.md).
- The name, the version and the original author's copyright are in the details of `PC-Glance.exe`.
- Each release will list the SHA-256 of its MSI.
- Every signature will be approved by hand, one release at a time. Only PC Glance's own files are signed, never someone else's.

## Who does what

| Role | Who |
|---|---|
| Authors, who may change the code | [AlanZChina](https://github.com/AlanZChina) (EZTECH) |
| Reviewers, who check changes sent by others | [AlanZChina](https://github.com/AlanZChina) |
| Approvers, who approve a signature | [AlanZChina](https://github.com/AlanZChina) |

PC Glance is a modified version of [StellarHub](https://github.com/estebanarosemena/StellarHub) 4.3.0 by Esteban Arosemena, who has no part in our releases.

## Privacy

What PC Glance connects to, when and why: [privacy policy](PRIVACY.md).

## What it changes on your PC

Installing asks for administrator permission once. It adds the program, its shortcuts, and a scheduled task that opens it as administrator without asking again; *Always open as administrator* in Settings turns that off. To remove everything: Windows Settings, Apps, PC Glance, Uninstall.

## Something wrong?

If a file claims to be PC Glance and did not come from our [releases page](https://github.com/AlanZChina/pc-glance/releases) or [our website](https://www.eztechid.com/support/pc-glance), do not open it. Please tell us in [Issues](https://github.com/AlanZChina/pc-glance/issues).
