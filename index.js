document.addEventListener('DOMContentLoaded', () => {
  const btnMic = document.getElementById('btnMic');
  const input = document.getElementById('dreamInput');
  const moodPills = document.querySelectorAll('.mood-pill');
  const btnDecode = document.getElementById('btnDecode');
  const svgEye = document.getElementById('svgEye');
  const pageTransition = document.getElementById('pageTransition');
  
  let currentMood = "Magical";
  
  // Mood Selection
  moodPills.forEach(pill => {
    pill.addEventListener('click', () => {
      moodPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentMood = pill.getAttribute('data-mood');
      
      // Change eye color and shader color roughly based on mood
      let hue = 0;
      if (currentMood === 'Peaceful') { hue = 200; setMoodColor(0.1, 0.6, 0.8); }
      if (currentMood === 'Terrifying') { hue = 320; setMoodColor(0.8, 0.1, 0.1); }
      if (currentMood === 'Strange') { hue = 80; setMoodColor(0.5, 0.8, 0.1); }
      if (currentMood === 'Confusing') { hue = 280; setMoodColor(0.4, 0.4, 0.4); }
      if (currentMood === 'Magical') { hue = 0; setMoodColor(0.5, 0.1, 0.8); }
      
      svgEye.style.filter = `hue-rotate(${hue}deg)`;
    });
  });

  // Web Speech API
  let recognition = null;
  if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    
    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
      }
      if (finalTranscript) {
        input.value += (input.value ? ' ' : '') + finalTranscript;
      }
    };
    
    recognition.onend = () => {
      btnMic.classList.remove('recording');
      btnMic.textContent = "🎤 Speak Your Dream";
    };
  } else {
    btnMic.style.display = 'none'; // Not supported
  }

  let isRecording = false;
  btnMic.addEventListener('click', () => {
    if (!recognition) return;
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
      btnMic.classList.add('recording');
      btnMic.textContent = "🛑 Stop Listening";
    }
    isRecording = !isRecording;
  });

  // Submit
  btnDecode.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text || text.length < 10) {
      alert("Please describe your dream in a bit more detail.");
      return;
    }
    
    sessionStorage.setItem('dream_text', text);
    sessionStorage.setItem('dream_mood', currentMood);
    
    pageTransition.classList.add('active');
    setTimeout(() => {
      window.location.href = 'decode.html';
    }, 400);
  });
});
