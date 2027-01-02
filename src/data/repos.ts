export interface ReleaseAsset { name: string; size: number; url: string; }
export interface RepoRelease { tagName: string; url: string; publishedAt: string; assets: ReleaseAsset[]; }
export type RepoCategory = 'All' | 'Desktop & Mobile' | 'AI & Research' | 'Healthcare & ML' | 'Web & Apps';
export type RepoStatus = 'Shipped' | 'Live' | 'Active' | 'Archived' | 'Idea';
export interface RepoItem {
  id: string; name: string; owner: string; description: string;
  isPrivate: boolean; isFork: boolean; isArchived: boolean; language: string;
  topics: string[]; category: Exclude<RepoCategory, 'All'>; status: RepoStatus;
  defaultBranch: string; url: string; homepageUrl: string;
  pushedAt: string; createdAt: string; release: RepoRelease | null;
}

export const INITIAL_REPOS: RepoItem[] = [
  {
    "id": "OpenBeats",
    "name": "OpenBeats",
    "owner": "30012005hari",
    "description": "OpenBeats v1.13.1 — Music player for Android Phone, TV & Wear OS with exact-sized dynamic aesthetic widgets, synced lyrics card, volume pill, 30-min shuffle cooldown & Cloudflare Listen Together (GPL-3.0)",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "Kotlin",
    "topics": [
      "android",
      "android-tv",
      "cloudflare-workers",
      "compose",
      "kotlin",
      "listen-together",
      "music-player",
      "openbeats",
      "wear-os"
    ],
    "category": "Desktop & Mobile",
    "status": "Shipped",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/OpenBeats",
    "homepageUrl": "https://openbeats-listen-together.openbeats.workers.dev",
    "pushedAt": "2027-01-02T12:35:00Z",
    "createdAt": "2026-12-30T08:49:38Z",
    "release": {
      "tagName": "v1.13.1",
      "url": "https://github.com/30012005hari/OpenBeats/releases/tag/v1.13.1",
      "publishedAt": "2027-01-02T12:36:00Z",
      "assets": [
        {
          "name": "OpenBeats-v1.13.1_arm64-v8a.apk",
          "size": 46372036,
          "url": "https://github.com/30012005hari/OpenBeats/releases/download/v1.13.1/OpenBeats-v1.13.1_arm64-v8a.apk"
        },
        {
          "name": "OpenBeats-v1.13.1.apk",
          "size": 83703099,
          "url": "https://github.com/30012005hari/OpenBeats/releases/download/v1.13.1/OpenBeats-v1.13.1.apk"
        },
        {
          "name": "OpenBeats-v1.13.1_armeabi-v7a.apk",
          "size": 40458122,
          "url": "https://github.com/30012005hari/OpenBeats/releases/download/v1.13.1/OpenBeats-v1.13.1_armeabi-v7a.apk"
        },
        {
          "name": "OpenBeats-v1.13.1_x86_64.apk",
          "size": 48869319,
          "url": "https://github.com/30012005hari/OpenBeats/releases/download/v1.13.1/OpenBeats-v1.13.1_x86_64.apk"
        }
      ]
    }
  },
  {
    "id": "OpenBeats-PC",
    "name": "OpenBeats-PC",
    "owner": "30012005hari",
    "description": "OpenBeats-PC v1.15.0 — Desktop music player for Windows, macOS & Linux with live update speed/ETA readout, smart artist-spread shuffle, audio-only default & frosted-glass blur fix (GPL-3.0)",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "TypeScript",
    "topics": [
      "desktop",
      "electron",
      "listen-together",
      "music-player",
      "openbeats",
      "react",
      "typescript",
      "windows-exe"
    ],
    "category": "Desktop & Mobile",
    "status": "Shipped",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/OpenBeats-PC",
    "homepageUrl": "https://openbeats-listen-together.openbeats.workers.dev",
    "pushedAt": "2027-01-02T11:44:00Z",
    "createdAt": "2026-12-30T09:22:28Z",
    "release": {
      "tagName": "v1.15.0",
      "url": "https://github.com/30012005hari/OpenBeats-PC/releases/tag/v1.15.0",
      "publishedAt": "2027-01-02T11:44:12Z",
      "assets": [
        {
          "name": "OpenBeats-1.15.0-win-x64.exe",
          "size": 148125286,
          "url": "https://github.com/30012005hari/OpenBeats-PC/releases/download/v1.15.0/OpenBeats-1.15.0-win-x64.exe"
        }
      ]
    }
  },
  {
    "id": "opensound-sony",
    "name": "opensound-sony",
    "owner": "30012005hari",
    "description": "OpenSound v1.5.0 — Unofficial Sony WH-CH720N & universal headphone companion (Android APK + Windows EXE)",
    "isPrivate": true,
    "isFork": false,
    "isArchived": false,
    "language": "Kotlin",
    "topics": [
      "android",
      "bluetooth",
      "compose",
      "dsp",
      "headphones",
      "kotlin",
      "sony",
      "windows-exe"
    ],
    "category": "Desktop & Mobile",
    "status": "Shipped",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/opensound-sony",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:39:37Z",
    "createdAt": "2026-12-28T12:29:40Z",
    "release": {
      "tagName": "v1.5.0",
      "url": "https://github.com/30012005hari/opensound-sony/releases/tag/v1.5.0",
      "publishedAt": "2026-12-28T12:30:26Z",
      "assets": [
        {
          "name": "OpenSound-v1.5.0.apk",
          "size": 6530807,
          "url": "https://github.com/30012005hari/opensound-sony/releases/download/v1.5.0/OpenSound-v1.5.0.apk"
        },
        {
          "name": "OpenSound.exe",
          "size": 35836636,
          "url": "https://github.com/30012005hari/opensound-sony/releases/download/v1.5.0/OpenSound.exe"
        }
      ]
    }
  },
  {
    "id": "real-time-sign-language-interpreter",
    "name": "real-time-sign-language-interpreter",
    "owner": "30012005hari",
    "description": "Real-time sign language gesture interpreter using YOLO computer vision in Python",
    "isPrivate": true,
    "isFork": false,
    "isArchived": false,
    "language": "Python",
    "topics": [
      "computer-vision",
      "deep-learning",
      "python",
      "sign-language",
      "yolo"
    ],
    "category": "Healthcare & ML",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/real-time-sign-language-interpreter",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:36:06Z",
    "createdAt": "2025-09-18T16:13:34Z",
    "release": null
  },
  {
    "id": "aether-weather-app",
    "name": "aether-weather-app",
    "owner": "30012005hari",
    "description": "Aether Weather — modern TypeScript + Vite weather web app",
    "isPrivate": true,
    "isFork": false,
    "isArchived": false,
    "language": "TypeScript",
    "topics": [
      "react",
      "typescript",
      "vite",
      "weather"
    ],
    "category": "Web & Apps",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/aether-weather-app",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:36:03Z",
    "createdAt": "2025-12-24T10:55:39Z",
    "release": null
  },
  {
    "id": "heart-risk-app",
    "name": "heart-risk-app",
    "owner": "30012005hari",
    "description": "Full-stack Heart Risk assessment web app (TypeScript frontend + backend)",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "TypeScript",
    "topics": [
      "fullstack",
      "healthcare",
      "machine-learning",
      "typescript"
    ],
    "category": "Healthcare & ML",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/heart-risk-app",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:36:00Z",
    "createdAt": "2026-02-13T04:30:20Z",
    "release": null
  },
  {
    "id": "MultiproviderChatbot",
    "name": "MultiproviderChatbot",
    "owner": "30012005hari",
    "description": "Multi-provider LLM chatbot written in Python with modular labs and provider utilities",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "Python",
    "topics": [
      "chatbot",
      "llm",
      "multi-provider",
      "python"
    ],
    "category": "AI & Research",
    "status": "Active",
    "defaultBranch": "master",
    "url": "https://github.com/30012005hari/MultiproviderChatbot",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:35:57Z",
    "createdAt": "2026-02-17T06:20:12Z",
    "release": null
  },
  {
    "id": "CAWT",
    "name": "CAWT",
    "owner": "30012005hari",
    "description": "ECG arrhythmia classification using Continuous Wavelet Transform (CAWT) with deep learning & web classifier",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "Jupyter Notebook",
    "topics": [
      "deep-learning",
      "ecg",
      "jupyter-notebook",
      "medical-ai",
      "pytorch",
      "wavelet-transform"
    ],
    "category": "Healthcare & ML",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/CAWT",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:35:51Z",
    "createdAt": "2026-05-01T04:55:22Z",
    "release": null
  },
  {
    "id": "TATA-STEEL",
    "name": "TATA-STEEL",
    "owner": "30012005hari",
    "description": "Tata Steel data analysis notebook, Python scripts & multi-agent coordination tooling",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "Python",
    "topics": [
      "data-analysis",
      "jupyter-notebook",
      "python",
      "steel"
    ],
    "category": "AI & Research",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/TATA-STEEL",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:35:48Z",
    "createdAt": "2026-05-23T02:05:00Z",
    "release": null
  },
  {
    "id": "PNT",
    "name": "PNT",
    "owner": "30012005hari",
    "description": "Native Jarvis desktop assistant (Python + PowerShell Outlook sync) with final reports & IEEE paper",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "TeX",
    "topics": [
      "desktop-assistant",
      "latex",
      "outlook",
      "powershell",
      "python"
    ],
    "category": "Desktop & Mobile",
    "status": "Active",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/PNT",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:35:45Z",
    "createdAt": "2026-06-07T14:46:06Z",
    "release": null
  },
  {
    "id": "nam-arms",
    "name": "nam-arms",
    "owner": "30012005hari",
    "description": "Local, privacy-first AR companion app for NAM-ARMS (Windows .exe launcher + 61 KB offline Android APK)",
    "isPrivate": true,
    "isFork": false,
    "isArchived": false,
    "language": "HTML",
    "topics": [
      "accounts-receivable",
      "android-webview",
      "finance",
      "google-sheets",
      "local-storage",
      "offline-first",
      "windows-launcher",
      "exe"
    ],
    "category": "Desktop & Mobile",
    "status": "Shipped",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/nam-arms",
    "homepageUrl": "",
    "pushedAt": "2026-12-28T12:35:10Z",
    "createdAt": "2026-12-28T11:24:05Z",
    "release": {
      "tagName": "v1.0.0",
      "url": "https://github.com/30012005hari/nam-arms/releases/tag/v1.0.0",
      "publishedAt": "2026-12-28T11:24:54Z",
      "assets": [
        {
          "name": "NAM-ARMS-Windows.zip",
          "size": 48290,
          "url": "https://github.com/30012005hari/nam-arms/releases/download/v1.0.0/NAM-ARMS-Windows.zip"
        },
        {
          "name": "NAM-ARMS.apk",
          "size": 62470,
          "url": "https://github.com/30012005hari/nam-arms/releases/download/v1.0.0/NAM-ARMS.apk"
        },
        {
          "name": "NAM-ARMS.exe",
          "size": 156160,
          "url": "https://github.com/30012005hari/nam-arms/releases/download/v1.0.0/NAM-ARMS.exe"
        }
      ]
    }
  },
  {
    "id": "Paperli-exe",
    "name": "Paperli-exe",
    "owner": "30012005hari",
    "description": "Paperli — Offline Streamlit research paper explainer powered by Ollama (prebuilt Windows EXE v1.0.0, FastAPI backend, APK wrapper & paperli-ide)",
    "isPrivate": false,
    "isFork": false,
    "isArchived": false,
    "language": "Python",
    "topics": [
      "android",
      "docker",
      "nlp",
      "pyinstaller",
      "python",
      "research-papers",
      "ai-research",
      "deepseek",
      "fastapi",
      "ollama",
      "pdf-parser",
      "streamlit",
      "windows-exe"
    ],
    "category": "AI & Research",
    "status": "Shipped",
    "defaultBranch": "main",
    "url": "https://github.com/30012005hari/Paperli-exe",
    "homepageUrl": "https://30012005hari.github.io/PAPERLI/",
    "pushedAt": "2026-12-28T12:18:17Z",
    "createdAt": "2026-03-02T09:15:46Z",
    "release": {
      "tagName": "v1.0.0",
      "url": "https://github.com/30012005hari/Paperli-exe/releases/tag/v1.0.0",
      "publishedAt": "2026-12-28T12:10:24Z",
      "assets": [
        {
          "name": "ResearchPaperExplainer-Windows.zip",
          "size": 172707740,
          "url": "https://github.com/30012005hari/Paperli-exe/releases/download/v1.0.0/ResearchPaperExplainer-Windows.zip"
        }
      ]
    }
  }
];

export const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3b82f6', TypeScript: '#38bdf8', HTML: '#10b981',
  'Jupyter Notebook': '#f59e0b', TeX: '#a78bfa', Kotlin: '#c084fc', Other: '#94a3b8',
};

export const CATEGORIES: RepoCategory[] = ['All', 'Desktop & Mobile', 'AI & Research', 'Healthcare & ML', 'Web & Apps'];
