# ClipCode

> **AI-powered code generation with a video-editor interface**

ClipCode reimagines how you build software with AI. Instead of dumping one giant prompt and hoping for the best, you break your project into **clips** — small, focused units of work — and arrange them on a **timeline** like tracks in a video editor. Each clip is an isolated AI task. You stay in control.

---

## Screenshots

**1. Create your project — name it and add tracks**

![Setup screen](docs/screenshot-setup.png)

**2. Add tracks for each area of your project**

![Setup filled](docs/screenshot-setup-filled.png)

**3. Your clips appear on the multi-track timeline**

![Workspace with clips](docs/screenshot-workspace.png)

**4. Select a clip — the AI panel targets only that clip's files**

![Clip selected with AI panel](docs/screenshot-clip-selected.png)

---

## The Idea

Traditional AI coding tools give you a black box: you write a prompt, the AI touches everything, and you lose track of what changed and why.

ClipCode borrows from video editing:

| Video Editing | ClipCode |
|---|---|
| Timeline with tracks | Timeline with feature tracks |
| Clip = a segment of footage | Clip = a focused coding task |
| Arrange clips on tracks | Organise clips by feature area |
| Render a clip | Generate code for a clip |
| Edit a clip without touching others | Modify one feature without breaking others |

You describe what each clip should do. The AI generates code for that clip only. You review, accept, or modify — then move to the next clip.

---

## Features

- **Multi-track timeline** — organise clips into tracks (e.g. UI, Backend, Auth)
- **Per-clip AI generation** — each clip gets its own focused AI prompt
- **Monaco code editor** — full syntax highlighting, inline editing
- **Accept / Reject workflow** — AI suggests, you decide
- **Virtual file system** — each clip maps to real files in your project
- **Clip inspector** — click any clip to view its files and prompt
- **Persistent sessions** — project state saved to localStorage
- **AI panel** — right-side panel to prompt the AI for the selected clip

---

## Tech Stack

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **AI:** Google Gemini API
- **Editor:** Monaco Editor (`@monaco-editor/react`)

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/Gaurika-G/ClipCode.git
cd ClipCode
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add your Gemini API key

```bash
cp .env.example .env
```

Open `.env` and paste your key:

```
GEMINI_API_KEY=your_key_here
```

Get a free key at [aistudio.google.com](https://aistudio.google.com/app/apikey).

### 4. Run the app

```bash
npm run dev
```

This starts both the backend (port 3001) and the frontend (port 5173) together. Open **http://localhost:5173** in your browser.

---

## Usage

### Building a To-Do App with ClipCode

Here's a quick walkthrough of the typical flow:

**1. Create a project**
- Give it a name (e.g. "To-Do App")
- Add tracks — think of these like feature areas: `UI`, `Logic`, `Styling`

**2. Add clips to the timeline**
- Click `+` on a track to add a clip
- Name it something specific: `Header component`, `Task list`, `Filter bar`
- Each clip represents one focused unit of work

**3. Generate code for a clip**
- Select a clip in the timeline
- In the AI panel (right side), describe what you want: *"Build a header with the app title and a task count badge"*
- Click Generate — the AI writes code only for that clip

**4. Review and accept**
- The AI suggestion appears in the code panel (highlighted)
- Read through it, edit if needed, then hit **Accept**
- The code is committed to that clip

**5. Move to the next clip**
- Repeat for each clip on the timeline
- Because each clip is isolated, the AI won't accidentally break other clips

**6. Export**
- When all clips are done, export the assembled file tree

---

## Project Structure

```
ClipCode/
├── server.js          # Express backend + Gemini API proxy
├── src/
│   ├── App.jsx                    # Root — project state + layout
│   ├── components/
│   │   ├── SetupScreen.jsx        # New project wizard
│   │   ├── WelcomePanel.jsx       # Empty-state clip creator
│   │   ├── Header.jsx             # Top bar
│   │   ├── MultiTrackTimeline.jsx # Bottom timeline (tracks + clips)
│   │   ├── FileList.jsx           # Left sidebar — files per clip
│   │   ├── CodePanel.jsx          # Centre — Monaco editor
│   │   ├── AIPanel.jsx            # Right — AI prompt + generate
│   │   ├── ClipCard.jsx           # Clip inspector popup
│   │   └── AddClipModal.jsx       # Add-clip dialog
│   └── index.css
├── .env.example       # API key template
└── package.json
```

---

## Contributing

This is a personal project — feel free to fork and experiment. Issues and ideas welcome.

---

## License

MIT
