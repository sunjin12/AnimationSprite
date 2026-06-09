# 🪵 Cozy Campfire (아늑한 모닥불)

> 마음을 차분하게 해주는 타닥타닥 모닥불 소리와 부드러운 픽셀 애니메이션을 감상할 수 있는 감성 웹 애플리케이션입니다.

![Cozy Campfire Demo](assets/campfire_demo.webp)

---

## ✨ 주요 기능 (Key Features)

1. **정교한 스프라이트 애니메이션**:
   - 2행 5열의 모닥불 스프라이트 시트(10 프레임)에서 각 프레임을 물리적인 픽셀 오차 없이 정밀 추출하여 렌더링합니다.
   - 프레임 전환 시 위아래로 흔들리거나(Jumping), 경계선이 뚫리거나(Boundary crossing), 화면이 깜빡이는 현상을 완전 교정했습니다.
2. **Web Audio API 실시간 ASMR 장작 사운드 합성**:
   - 외부 오디오 파일 다운로드 없이 브라우저 자체 오디오 엔진만으로 화이트 노이즈(바람 소리)와 무작위 펄스 클릭음(장작 탁탁 튀는 소리)을 믹싱하여 완벽한 모닥불 소리를 실시간으로 합성합니다.
3. **감성 테마 시스템**:
   - **별이 빛나는 밤 숲속 테마**: 반짝이는 별빛 효과와 함께 밤의 숲속 분위기 연출.
   - **아늑한 통나무집 벽난로 테마**: 붉고 따뜻한 조명과 나무 벽돌 질감의 실내 연출.
4. **동적 제어 패널**:
   - 불길의 타오르는 속도(1 FPS ~ 30 FPS) 조절 슬라이더.
   - 실시간 오디오 볼륨(0% ~ 100%) 제어 및 원터치 음소거 버튼.

---

## 🚀 시작하기 (How to Run)

본 프로젝트는 외부 라이브러리나 종속성이 없는 **순수 정적 웹 애플리케이션**입니다.

1. 본 저장소를 복사(Clone)합니다.
   ```bash
   git clone https://github.com/사용자이름/AnimationSprite.git
   ```
2. 폴더 내의 `index.html` 파일을 더블 클릭하여 웹 브라우저에서 실행합니다.
3. 화면 우측 하단의 **"소리 켜기"** 버튼을 클릭하여 ASMR 사운드와 함께 모닥불을 감상하세요!

---

## 🛠️ 기술 스택 (Tech Stack)
- **Markup**: HTML5 (Semantic Tags)
- **Styling**: Vanilla CSS3 (CSS Grid, Flexbox, Radial-Gradients, Keyframe Animations)
- **Logic**: Vanilla JavaScript (ES6+, requestAnimationFrame, Delta Time calculation)
- **Audio**: Web Audio API (AudioContext, GainNode, AudioBuffer, BiquadFilterNode)
- **Assets**: procedural generated 16-bit pixel art campfire spritesheet
