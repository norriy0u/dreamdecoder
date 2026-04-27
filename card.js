document.addEventListener('DOMContentLoaded', () => {
  const bgData = sessionStorage.getItem('dream_bg');
  const resultJson = sessionStorage.getItem('dream_result');
  
  if (!bgData || !resultJson) {
    window.location.href = 'index.html';
    return;
  }
  
  const data = JSON.parse(resultJson);
  renderCanvasCard(bgData, data);
});

function renderCanvasCard(bgDataUrl, data) {
  const canvas = document.getElementById('exportCanvas');
  const ctx = canvas.getContext('2d');
  
  const bgImg = new Image();
  bgImg.onload = () => {
    // 1. Draw Background
    ctx.drawImage(bgImg, 0, 0, 800, 600);
    
    // 2. Draw Dark Overlay for readability
    ctx.fillStyle = 'rgba(7, 5, 15, 0.6)';
    ctx.fillRect(0, 0, 800, 600);
    
    // 3. Draw Title
    ctx.fillStyle = '#fde047'; // gold
    ctx.font = '50px "Fraunces", serif';
    ctx.textAlign = 'center';
    ctx.fillText(data.title, 400, 150);
    
    // 4. Draw Archetype
    ctx.fillStyle = '#d8b4fe'; // light purple
    ctx.font = '20px "DM Mono", monospace';
    ctx.fillText(`Archetype: ${data.archetype}`, 400, 200);
    
    // 5. Draw Symbols Grid
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px "Fraunces", serif';
    ctx.fillText("KEY SYMBOLS", 400, 300);
    
    ctx.font = '18px "DM Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    
    // Max 2 symbols for the card to keep it clean
    const s1 = data.symbols[0];
    const s2 = data.symbols[1];
    
    ctx.fillText(`${s1.icon} ${s1.sym}`, 250, 360);
    ctx.fillText(`${s2.icon} ${s2.sym}`, 550, 360);
    
    // 6. Watermark
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '14px "DM Mono", monospace';
    ctx.fillText("Decoded by Dream Decoder 🌙", 400, 560);
    
    // Set preview image
    const finalDataUrl = canvas.toDataURL('image/png');
    document.getElementById('resultImg').src = finalDataUrl;
    
    // Setup Download button
    const btn = document.getElementById('btnDownload');
    btn.onclick = () => {
      const link = document.createElement('a');
      link.download = `DreamCard_${Date.now()}.png`;
      link.href = finalDataUrl;
      link.click();
    };
  };
  bgImg.src = bgDataUrl;
}
