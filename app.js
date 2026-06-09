// DOM 요소
const sprite = document.getElementById('campfire-preview');
const btnPlay = document.getElementById('btn-play');
const sliderFps = document.getElementById('slider-fps');
const labelFps = document.getElementById('label-fps');
const btnSound = document.getElementById('btn-sound');
const sliderVolume = document.getElementById('slider-volume');
const labelVolume = document.getElementById('label-volume');
const selectTheme = document.getElementById('select-theme');

// 애니메이션 상태 값
let isPlaying = true;
let fps = 12;
let frame = 0;
const totalFrames = 10;
const cols = 5;

// 시간 누적값 (Delta Time 계산용)
let lastTime = 0;
let timeAccumulator = 0;

// 애니메이션 루프
function updateAnimation(timestamp) {
  if (!lastTime) lastTime = timestamp;
  let deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  if (isPlaying) {
    timeAccumulator += deltaTime;
    const frameDuration = 1000 / fps; // 1프레임당 지속시간 (ms)

    while (timeAccumulator >= frameDuration) {
      timeAccumulator -= frameDuration;
      
      // 다음 프레임 계산
      frame = (frame + 1) % totalFrames;
      renderFrame(frame);
    }
  }

  requestAnimationFrame(updateAnimation);
}

// 픽셀 정밀 오프셋 반영 렌더링 함수
function renderFrame(frameIndex) {
  const col = frameIndex % cols;
  const row = Math.floor(frameIndex / cols);

  // 폭 = 204.8px, 높이 = 512px 원본 기준
  const posX = -(col * 204.8 + 2.4);
  const posY = -(row === 0 ? 302 : 512);

  sprite.style.backgroundPosition = `${posX}px ${posY}px`;
}

// 재생/일시정지 토글
function togglePlay() {
  isPlaying = !isPlaying;
  if (isPlaying) {
    btnPlay.innerText = '⏸ 일시정지';
    sprite.classList.remove('paused');
    // 오디오 처리 호출 추가
    resumeAudio();
  } else {
    btnPlay.innerText = '▶ 재생';
    sprite.classList.add('paused');
    // 오디오 처리 호출 추가
    pauseAudio();
  }
}

// FPS 조절
sliderFps.addEventListener('input', (e) => {
  fps = parseInt(e.target.value, 10);
  labelFps.innerText = fps;
});

// 테마 변경 이벤트 연결
selectTheme.addEventListener('change', (e) => {
  const theme = e.target.value;
  if (theme === 'forest') {
    document.body.className = 'theme-forest';
  } else {
    document.body.className = 'theme-cabin';
  }
});

btnPlay.addEventListener('click', togglePlay);

// Web Audio API 장작 소리 신디사이저
class CampfireAudio {
  constructor() {
    this.ctx = null;
    this.mainGain = null;
    this.isPlaying = false;
    this.noiseNode = null;
    this.crackleInterval = null;
  }

  init() {
    // AudioContext 초기화
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();
    this.mainGain = this.ctx.createGain();
    this.mainGain.gain.value = audioVolume;
    this.mainGain.connect(this.ctx.destination);
    
    this.startCrackling();
    this.startHissing();
    this.isPlaying = true;
  }

  // 바람/열기 화이트 노이즈 합성
  startHissing() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // 단순 무작위 노이즈
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    // 모닥불 부드러운 바람 소리를 만들기 위해 저주파 필터 통과
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400; // 낮은 대역만 남겨 부드럽게 만듦

    // 바람 세기 변화를 주는 볼륨 제어 노드 (LFO 효과)
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.08; 

    // 연결
    noiseSource.connect(filter);
    filter.connect(lfoGain);
    lfoGain.connect(this.mainGain);
    noiseSource.start();

    this.noiseNode = noiseSource;

    // LFO 가상 효과: 주기적으로 Gain 값을 미세하게 변동시킴
    setInterval(() => {
      if (this.isPlaying && this.ctx.state === 'running') {
        const time = this.ctx.currentTime;
        // 3초 주기로 볼륨이 부드럽게 넘실거리도록 설정
        const targetGain = 0.06 + Math.sin(time * 2) * 0.03;
        lfoGain.gain.setTargetAtTime(targetGain, time, 0.5);
      }
    }, 100);
  }

  // 타닥타닥 소리 (Crackles) 펄스 합성
  startCrackling() {
    const triggerCrackle = () => {
      if (!this.isPlaying || this.ctx.state !== 'running') return;

      // 펄스 버퍼 생성 (Sample Rate / 100) -> 매우 짧은 순간의 소리
      const size = Math.floor(this.ctx.sampleRate * 0.02);
      const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // 날카로운 폭발음 형태의 파형
      for (let i = 0; i < size; i++) {
        const t = i / size;
        // 지수 감소 곡선으로 짧고 뾰족하게
        data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15);
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      // 필터를 통과하여 고역과 저역의 주파수를 섞어 진짜 나뭇가지 소리처럼 보정
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800 + Math.random() * 1200; // 800Hz ~ 2000Hz 변동
      filter.Q.value = 2.0;

      const gainNode = this.ctx.createGain();
      gainNode.gain.value = 0.35 + Math.random() * 0.5; // 무작위 볼륨 조절

      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.mainGain);
      source.start();
    };

    // 무작위적인 주기로 크랙음 발생시키는 스케줄러 루프
    const scheduleNext = () => {
      const delay = 80 + Math.random() * 450; // 80ms ~ 530ms 사이의 무작위 간격
      this.crackleInterval = setTimeout(() => {
        triggerCrackle();
        scheduleNext();
      }, delay);
    };

    scheduleNext();
  }

  setVolume(vol) {
    audioVolume = vol;
    if (this.mainGain) {
      this.mainGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
    }
  }

  resume() {
    this.isPlaying = true;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  pause() {
    this.isPlaying = false;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend();
    }
  }
}

// 오디오 인스턴스 전역 연동
let audioSynth = null;
let audioVolume = 0.5;
let soundEnabled = false;

function initAudio() {
  if (!audioSynth) {
    audioSynth = new CampfireAudio();
    audioSynth.init();
    soundEnabled = true;
    btnSound.innerText = '🔊 소리 끄기';
  }
}

function resumeAudio() {
  if (soundEnabled && audioSynth) {
    audioSynth.resume();
  }
}

function pauseAudio() {
  if (audioSynth) {
    audioSynth.pause();
  }
}

// 소리 ON/OFF 버튼 핸들러
btnSound.addEventListener('click', () => {
  if (!audioSynth) {
    // 최초 클릭 시 브라우저 보안 정책(User Gesture) 대응하여 오디오 생성 기동
    initAudio();
    return;
  }

  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    audioSynth.resume();
    btnSound.innerText = '🔊 소리 끄기';
  } else {
    audioSynth.pause();
    btnSound.innerText = '🔇 소리 켜기';
  }
});

// 볼륨 슬라이더
sliderVolume.addEventListener('input', (e) => {
  const vol = parseInt(e.target.value, 10);
  labelVolume.innerText = vol;
  
  if (audioSynth) {
    audioSynth.setVolume(vol / 100);
  } else {
    audioVolume = vol / 100;
  }
});

// index.html 로드 시 사용자 터치나 버튼을 유도하기 위해 소리는 꺼진 상태로 초기화
// 첫 액션 시 initAudio가 실행되도록 기동
btnSound.innerText = '🔇 소리 켜기';
soundEnabled = false;


// 첫 프레임 강제 렌더링 및 루프 기동
renderFrame(0);
requestAnimationFrame(updateAnimation);
