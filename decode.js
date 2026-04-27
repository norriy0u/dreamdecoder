document.addEventListener('DOMContentLoaded', () => {
  const dreamText = sessionStorage.getItem('dream_text') || "I was walking through an empty city...";
  const dreamMood = sessionStorage.getItem('dream_mood') || "Strange";
  
  // Set initial shader color based on mood
  if (dreamMood === 'Peaceful') setMoodColor(0.1, 0.6, 0.8);
  else if (dreamMood === 'Terrifying') setMoodColor(0.8, 0.1, 0.1);
  else if (dreamMood === 'Strange') setMoodColor(0.5, 0.8, 0.1);
  else if (dreamMood === 'Confusing') setMoodColor(0.4, 0.4, 0.4);
  else setMoodColor(0.5, 0.1, 0.8); // Magical
  
  // Simulate API delay
  setTimeout(() => {
    generateAnalysis(dreamText, dreamMood);
  }, 3500);

  document.getElementById('btnCreateCard').addEventListener('click', () => {
    // Capture WebGL Canvas as dataURL to pass to the card page
    const glC = document.getElementById('glCanvas');
    const bgData = glC.toDataURL('image/png');
    sessionStorage.setItem('dream_bg', bgData);
    
    document.getElementById('pageTransition').classList.add('active');
    setTimeout(() => { window.location.href = 'card.html'; }, 400);
  });
});

/* ── OFFLINE JUNGIAN PROCEDURAL ENGINE ── */
function generateAnalysis(text, mood) {
  const t = text.toLowerCase();
  
  // 1. Keyword mapping
  const motifs = {
    water: { sym: "Water", icon: "🌊", meaning: "The unconscious mind, emotions, and cleansing." },
    fall: { sym: "Falling", icon: "☄️", meaning: "A loss of control or fear of failure in waking life." },
    teeth: { sym: "Teeth", icon: "🦷", meaning: "Anxieties about appearance or powerlessness." },
    fly: { sym: "Flying", icon: "🕊️", meaning: "Liberation, freedom, or escaping physical constraints." },
    monster: { sym: "The Monster", icon: "👹", meaning: "An unintegrated aspect of the Shadow self." },
    house: { sym: "The House", icon: "🏚️", meaning: "The architecture of your own psyche." },
    dark: { sym: "Darkness", icon: "🌑", meaning: "The unknown, the void, or hidden potential." },
    chase: { sym: "Being Chased", icon: "🏃", meaning: "Avoidance of a pressing issue or emotion." }
  };
  
  let foundSymbols = [];
  for (const [key, val] of Object.entries(motifs)) {
    if (t.includes(key)) foundSymbols.push(val);
  }
  
  // Fill with generic if not enough
  const generics = [
    { sym: "The Threshold", icon: "🚪", meaning: "A transition phase in your personal growth." },
    { sym: "The Mirror", icon: "🪞", meaning: "Self-reflection and confronting the ego." },
    { sym: "The Labyrinth", icon: "🌀", meaning: "The confusing journey toward the core self." },
    { sym: "The Animal", icon: "🐺", meaning: "Raw instincts and untamed intuition." }
  ];
  while (foundSymbols.length < 4) {
    foundSymbols.push(generics.splice(Math.floor(Math.random()*generics.length), 1)[0]);
  }
  foundSymbols = foundSymbols.slice(0, 4);
  
  // 2. Archetype
  const archetypes = ["THE SHADOW", "THE ANIMA", "THE TRICKSTER", "THE HERO", "THE WISE OLD MAN"];
  let archetype = "THE SHADOW";
  if (t.includes("woman") || t.includes("girl") || mood === "Peaceful") archetype = "THE ANIMA";
  if (t.includes("laugh") || t.includes("joke") || mood === "Confusing") archetype = "THE TRICKSTER";
  if (t.includes("fight") || t.includes("save") || t.includes("run")) archetype = "THE HERO";
  if (t.includes("voice") || t.includes("guide") || mood === "Magical") archetype = "THE WISE OLD MAN";
  
  // 3. Shadow Message
  const messages = [
    "You are running from a truth you already know.",
    "Your fear of losing control is exactly what is trapping you.",
    "The part of yourself you reject is the part that holds your power.",
    "Stop looking for external salvation. The labyrinth is yours to walk."
  ];
  
  // 4. Playlist
  const playlists = {
    Peaceful: [ {song:"Weightless - Marconi Union", why:"To maintain the calm alpha wave state."}, {song:"Gymnopédie No.1 - Erik Satie", why:"For grounding."} ],
    Terrifying: [ {song:"Angel - Massive Attack", why:"To embrace the heavy, dark energy."}, {song:"Climbing Up The Walls - Radiohead", why:"For processing the fear."} ],
    Magical: [ {song:"Cornfield Chase - Hans Zimmer", why:"To elevate the transcendent state."}, {song:"Avril 14th - Aphex Twin", why:"For quiet wonder."} ],
    default: [ {song:"Midnight City - M83", why:"Synthwave matches the surreal energy."}, {song:"Teardrop - Massive Attack", why:"Rhythmic and hypnotic."} ]
  };
  const plist = playlists[mood] || playlists.default;
  
  // 5. Title
  const adjectives = ["The Endless", "A Forgotten", "The Shattered", "The Silent", "An Obsidian"];
  const nouns = ["Staircase", "Ocean", "Echo", "Labyrinth", "Horizon"];
  const title = `${adjectives[Math.floor(Math.random()*adjectives.length)]} ${nouns[Math.floor(Math.random()*nouns.length)]}`;
  
  const result = {
    title: title,
    archetype: archetype,
    shadowMessage: messages[Math.floor(Math.random()*messages.length)],
    symbols: foundSymbols,
    playlist: plist,
    lucidTip: "Next time, look at your hands. If they have too many fingers, you are dreaming."
  };
  
  // Save to session for Card export
  sessionStorage.setItem('dream_result', JSON.stringify(result));
  
  renderAnalysis(result);
}

function renderAnalysis(data) {
  // Hide loading
  document.getElementById('loadingOverlay').classList.remove('active');
  document.getElementById('analysisContent').style.display = 'block';
  
  // Populate text
  document.getElementById('resTitle').textContent = data.title;
  document.getElementById('resArchetype').textContent = data.archetype;
  document.getElementById('resShadow').textContent = `"${data.shadowMessage}"`;
  document.getElementById('resLucid').textContent = data.lucidTip;
  
  // Symbols
  const symHtml = data.symbols.map(s => `
    <div class="symbol-card">
      <div class="symbol-inner">
        <div class="symbol-front">
          <div class="sym-icon">${s.icon}</div>
          <div class="sym-name">${s.sym}</div>
        </div>
        <div class="symbol-back">
          <div class="sym-meaning">${s.meaning}</div>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('symbolsContainer').innerHTML = symHtml;
  
  // Playlist
  const plHtml = data.playlist.map(p => `
    <div class="song-card">
      <div class="song-title">🎵 ${p.song}</div>
      <div class="song-why">${p.why}</div>
    </div>
  `).join('');
  document.getElementById('playlistContainer').innerHTML = plHtml;
  
  // Stagger reveal animations
  const items = document.querySelectorAll('.reveal-item');
  items.forEach((item, index) => {
    setTimeout(() => {
      item.classList.add('show');
    }, 100 * index);
  });
}
