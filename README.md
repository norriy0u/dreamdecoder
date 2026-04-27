# 🌙 Dream Decoder

A multi-page, surrealist web application that acts as your personal, offline Jungian dream analyst. 

## ✨ Features
- **WebGL Procedural Dreamscapes**: The background is powered by a custom GLSL fluid shader built directly on the HTML5 `<canvas>`. The shader mathematically simulates a morphing, fluid aura that changes color based on the "mood" you select.
- **Voice Dictation**: Built-in support for the `Web Speech API`. You can tap the glowing mic button and literally speak your dream out loud. It will automatically transcribe your speech into the text box.
- **Offline Jungian Analysis Engine**: The application features a 100% free, offline, local procedural engine. It scans your dream for symbolic motifs (like "water", "falling", "monsters") and maps them to Jungian archetypes (e.g., The Shadow, The Anima) to generate an instant psychological analysis without using any paid APIs.
- **Ambient Dream Audio**: Features a generative Web Audio API soundscape consisting of overlapping low-frequency sine oscillators (40Hz, 55Hz, 73Hz) modulated by a slow LFO to create a "breathing" effect, punctuated by random ethereal pings.
- **Shareable Dream Cards**: The final page automatically merges your WebGL dreamscape visual with your archetype and symbols onto a hidden HTML5 canvas, generating a beautiful, downloadable PNG card to share.

## 🚀 Getting Started
Open `index.html` in your browser, or serve locally:
```bash
python -m http.server 8080
```
*Note: To use the Voice Dictation feature, you must grant the browser permission to access your microphone.*

## 🛠️ Tech Stack
- **HTML5 & CSS3**: Multi-page routing via `sessionStorage`, glassmorphism, CSS 3D card flips.
- **Vanilla JavaScript**: DOM rendering, offline dictionary parsing, Canvas composition.
- **WebGL**: Raw GLSL vertex and fragment shaders.
- **Web APIs**: Web Speech API for transcription, Web Audio API for ambient soundscapes.

---
*Built as part of the VishwaNova Weboreel Hackathon.*
