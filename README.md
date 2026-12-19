# ClipCode

AI code generation, but with a **video-editor interface**. Break your project into clips — one per feature — and point the AI at exactly one clip at a time. It only touches what you tell it to.

Built this because every AI coding tool I tried would go rogue and modify five files when I asked it to change one button.

---

![Workspace](docs/screenshot-workspace.png)

---

### How it works

You lay out your project on a **timeline** (like a video editor). Each clip is a focused task — Header, Task List, Auth Flow, whatever. When you ask AI to generate code, it only touches the files inside that clip.

![Setup](docs/screenshot-setup-filled.png)
![Clip selected](docs/screenshot-clip-selected.png)

---

### Stack

React · Vite · Node/Express · Google Gemini · Monaco Editor

---

### Run it locally

```bash
git clone https://github.com/Gaurika-G/ClipCode.git
cd ClipCode
npm install
cp .env.example .env   # add your Gemini API key
npm run dev            # opens at localhost:5173
```

Get a free Gemini key at [aistudio.google.com](https://aistudio.google.com/app/apikey).
