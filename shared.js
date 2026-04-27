/* ── WEB AUDIO ENGINE ── */
let audioCtx = null;
let audioEnabled = false;

document.querySelectorAll('.audio-toggle').forEach(btn => {
  btn.addEventListener('click', toggleAudio);
});

function toggleAudio() {
  if (!audioCtx) initAudio();
  if (audioEnabled) {
    audioCtx.suspend();
    document.querySelectorAll('.audio-toggle').forEach(b => b.style.opacity = '0.5');
  } else {
    audioCtx.resume();
    document.querySelectorAll('.audio-toggle').forEach(b => b.style.opacity = '1');
  }
  audioEnabled = !audioEnabled;
}

function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  
  // Drone oscillators
  const freqs = [40, 55, 73]; // Low frequency sines
  freqs.forEach(f => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = f;
    
    // Slow LFO for breathing effect (0.05Hz)
    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.05 + (Math.random() * 0.02);
    
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.01; // modulation depth
    
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    
    gain.gain.value = 0.02; // base volume very low
    
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
  });
  
  // Random Pings
  schedulePing();
}

function schedulePing() {
  const delay = Math.random() * 15000 + 10000; // 10-25s
  setTimeout(() => {
    if (audioEnabled && audioCtx.state === 'running') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      
      osc.type = 'sine';
      osc.frequency.value = Math.random() * 400 + 800; // 800-1200Hz
      
      filter.type = 'bandpass';
      filter.frequency.value = osc.frequency.value;
      
      const t = audioCtx.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.1); // fast attack
      gain.gain.exponentialRampToValueAtTime(0.001, t + 3); // 3s decay
      
      osc.connect(filter).connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 3);
    }
    schedulePing();
  }, delay);
}

/* ── WebGL SHADER ENGINE ── */
const canvas = document.getElementById('glCanvas');
let gl = null;
let programInfo = null;
let startTime = Date.now();
// Default aura color: Purple/Indigo
let currentMoodColor = [0.5, 0.1, 0.8]; 

const vsSource = `
  attribute vec4 aVertexPosition;
  void main() {
    gl_Position = aVertexPosition;
  }
`;

// Simplex noise fluid shader
const fsSource = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_moodColor;
  
  // Basic 2D noise function (Simplex approximation)
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    st.x *= u_resolution.x / u_resolution.y;

    // Fluid distortion
    vec2 pos = vec2(st * 3.0);
    float n = snoise(pos + u_time * 0.1);
    
    vec2 q = vec2(0.);
    q.x = snoise( pos + vec2(1.0) );
    q.y = snoise( pos + vec2(1.0) );

    vec2 r = vec2(0.);
    r.x = snoise( pos + 1.0*q + vec2(1.7,9.2)+ 0.15*u_time );
    r.y = snoise( pos + 1.0*q + vec2(8.3,2.8)+ 0.126*u_time );

    float f = snoise(pos + r);
    
    // Color mixing based on mood
    vec3 color = mix(
      u_moodColor * 0.2, // Dark base
      u_moodColor,       // Mid tone
      clamp((f*f)*4.0,0.0,1.0)
    );
    
    // Add some organic highlights
    color = mix(color, vec3(0.9, 0.8, 1.0), clamp(length(q),0.0,1.0) * 0.1);
    color = mix(color, vec3(0.1, 0.0, 0.2), clamp(length(r.x),0.0,1.0) * 0.5);

    gl_FragColor = vec4((f*f*f+.6*f*f+.5*f)*color, 1.0);
  }
`;

function initGL() {
  if (!canvas) return;
  gl = canvas.getContext('webgl');
  if (!gl) { console.warn("WebGL not supported"); return; }
  
  const shaderProgram = initShaderProgram(gl, vsSource, fsSource);
  
  programInfo = {
    program: shaderProgram,
    attribLocations: {
      vertexPosition: gl.getAttribLocation(shaderProgram, 'aVertexPosition'),
    },
    uniformLocations: {
      resolution: gl.getUniformLocation(shaderProgram, 'u_resolution'),
      time: gl.getUniformLocation(shaderProgram, 'u_time'),
      moodColor: gl.getUniformLocation(shaderProgram, 'u_moodColor'),
    },
  };
  
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1.0, -1.0, 1.0, -1.0, -1.0, 1.0, 1.0, 1.0]), gl.STATIC_DRAW);
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  requestAnimationFrame(renderGL);
}

function renderGL() {
  if (!gl) return;
  
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  
  gl.useProgram(programInfo.program);
  
  gl.enableVertexAttribArray(programInfo.attribLocations.vertexPosition);
  gl.vertexAttribPointer(programInfo.attribLocations.vertexPosition, 2, gl.FLOAT, false, 0, 0);
  
  gl.uniform2f(programInfo.uniformLocations.resolution, gl.canvas.width, gl.canvas.height);
  gl.uniform1f(programInfo.uniformLocations.time, (Date.now() - startTime) / 1000.0);
  gl.uniform3fv(programInfo.uniformLocations.moodColor, currentMoodColor);
  
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  
  requestAnimationFrame(renderGL);
}

function resizeCanvas() {
  if (!canvas) return;
  // Account for split layout in decode.html
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
}

function loadShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader error: ' + gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function initShaderProgram(gl, vsSource, fsSource) {
  const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
  const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, vertexShader);
  gl.attachShader(shaderProgram, fragmentShader);
  gl.linkProgram(shaderProgram);
  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
    console.error('Program error: ' + gl.getProgramInfoLog(shaderProgram));
    return null;
  }
  return shaderProgram;
}

// Global exposure
window.setMoodColor = function(r, g, b) { currentMoodColor = [r, g, b]; };

// Init automatically on load if canvas exists
if (document.getElementById('glCanvas')) initGL();
