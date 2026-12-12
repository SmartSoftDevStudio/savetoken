# SaveToken — Universal AI Token Optimizer & Workspace Guardian for Developers

[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20Ubuntu-00e5ff.svg)](https://github.com/SmartSoftDevStudio/savetoken)
[![License](https://img.shields.io/badge/License-Proprietary%20%2F%20Free-a6e3a1.svg)](https://smartsoftdevstudio.github.io/savetoken/key.html)
[![Release](https://img.shields.io/badge/Release-Latest-cba6f7.svg)](https://github.com/SmartSoftDevStudio/savetoken/releases/latest)

> **Save up to 80% on LLM API tokens with intelligent context compression, structural code maps, and local proxy routing.**  
> Compatible with **Cline Desktop, Cline Extension, Antigravity, Visual Studio Code, OpenCode, and dozens of other compatible IDEs & extensions**

---

## 🎯 The Problem: The "Token Snowball Effect"

AI coding assistants typically read entire source files blindly when asked a question. On a codebase with 15–30 files, reading 5 full files dumps **60,000 to 100,000 tokens** into the transcript in Turn 1.

Because LLM chat history is re-sent on every prompt:
* **Turn 1**: 85,000 tokens
* **Turn 2**: 92,000 tokens
* **Turn 5**: 135,000 tokens
* **Session Total**: **Over 500,000 tokens (€2.50+)** for a 10-minute task.

Furthermore, context flooding leads to **attention dilution ("Lost in the Middle")**, causing syntax errors, hallucinated variables, and destructive overwrites.

---

## 🛡️ The Solution: The 4 Pillars of SaveToken

SaveToken runs as a lightweight, 100% offline companion in your system tray:
SaveToken is modular: it automatically activates every optimization layer supported by your editor (context compression, real-time project map, terminal output filter, and safety guardrails). Most savings happen upstream across all supported IDEs, while the local proxy compresses traffic on OpenAI-compatible (/v1) clients.

1. **Local Proxy & Lossless Compression (Port 8786)**:
   * Standard OpenAI-compatible (`/v1`) transparent proxy (`http://127.0.0.1:8786/v1`).
   * For editors supporting custom OpenAI-compatible endpoints (e.g. **Cline Desktop, Cline Extension, Visual Studio Code, OpenCode**, and other compatible clients).
   * Lossless context compression engine that shrinks prompts before reaching remote LLM endpoints.
2. **Terminal Output Filter**:
   * Intercepts bash and PowerShell executions, automatically truncating bloated build and test log dumps before they pollute the context transcript.
3. **Active AI Direction & Workspace Guardian**:
   * Directs the AI along strict execution rails upstream, forbidding blind full-file dumps and enforcing surgical line-range reads before tokens ever enter the chat transcript.
   * Anti-loop detector stops repetitive broken tool calls.
   * Anti-destructive safeguards block unauthorized full-file wipes.
   * Workspace perimeter locks the AI strictly to the active project folder.
4. **Real-Time Structural Code Map**:
   * Indexes code symbols, classes, functions, and cross-references directly for the AI.
   * The AI reads **only the exact lines around the target symbol** instead of reading entire files blindly.

---

## 🚀 Quick Start in 3 Steps

### Step 1: Download and Run
* **Windows**: Download [`SaveToken.exe`](https://github.com/SmartSoftDevStudio/savetoken/releases/latest/download/SaveToken.exe) and double-click to launch.
* **Linux (Ubuntu x64)**: *(Coming soon)*
The dashboard will open and minimize into your system tray.

### Step 2: Select Your Project Folder
Click **[Select Project Folder]** in the SaveToken dashboard. SaveToken will instantly build the project code map and configure editor integrations and local guardrails.

### Step 3: Configure Your IDE Extension
In editors that support a custom OpenAI-compatible Base URL (e.g. **Cline Desktop, Cline Extension, Visual Studio Code, OpenCode...**), configure the API Base URL:
```text
http://127.0.0.1:8786/v1
```
*(Enter any text, e.g. `savetoken` — real provider keys are stored in SaveToken AI Providers).*

---

## 💡 Notes for First Launch

### Windows SmartScreen
Because SaveToken is an independent utility without a multi-thousand-dollar corporate EV code signing certificate:
* Windows may display a blue dialog: *"Windows protected your PC"*.
* Click **"More info"** ➔ **"Run anyway"** (or in Italian: *"Ulteriori informazioni"* ➔ *"Esegui comunque"*).
* SaveToken is 100% offline, contains zero telemetry, and performs no external network calls.

### Linux Ubuntu Dependencies
If running on a minimal headless or server Ubuntu installation:
```bash
sudo apt update && sudo apt install -y python3-tk libglib2.0-bin pulseaudio-utils
```

---

## 🧹 Clean Uninstallation

SaveToken respects your filesystem and leaves zero persistent traces when removed:
* Open the **[Settings]** tab in SaveToken and click **[Uninstall SaveToken]** (or deconfigure your editors from Settings) before removing the binary.
* All editor settings and integrations are restored to their original pristine state.

---

## 🔑 Free Download & Activation

* **7-Day Trial**: 100% full features out-of-the-box, zero registration needed.
* **Free license keys**: after the trial, request a free key by email (valid for the period encoded in the key, with no automatic renewals).
  * Valid for **up to 2 computers** (e.g. Dual Boot Windows + Ubuntu, or Desktop + Laptop).
  * Offline cryptographic key activation.
  * Request at: [https://smartsoftdevstudio.github.io/savetoken/key.html](https://smartsoftdevstudio.github.io/savetoken/key.html)

---

## 📬 Support & Project

* **Project**: SmartSoft Dev Studio (Independent Software Project)
* **Email**: [smartsoft.dev.studio@gmail.com](mailto:smartsoft.dev.studio@gmail.com)
* **Official Website**: [https://smartsoftdevstudio.github.io/savetoken/](https://smartsoftdevstudio.github.io/savetoken/)
* **GitHub Repository**: [https://github.com/SmartSoftDevStudio/savetoken](https://github.com/SmartSoftDevStudio/savetoken)
