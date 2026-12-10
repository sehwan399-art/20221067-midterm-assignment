# 한국의 간판들 · Midterm Assignment

한글을 대략 읽을 수 있는 외국인을 위한 한국 간판 학습 앱입니다. 한국 방문을 준비하거나 여행하면서 마주치는 간판의 뜻과 쓰임을 사진, 발음, 상황 퀴즈로 익힙니다.

## 주요 기능

- **Learn**: 44개 간판을 무작위 순서로 학습합니다.
- **All**: 카테고리별로 간판을 살펴보고 원하는 키워드를 선택합니다.
- **Review**: 모르는 간판과 퀴즈 오답의 정답 간판을 자동으로 모읍니다. 오른쪽으로 넘기면 복습 목록에서 완료 처리합니다.
- **Quiz**: 생활 상황을 읽고 사진 3개 중 알맞은 간판을 고릅니다. 한 번에 무작위 5문항을 풀며, 틀린 문항만 재도전할 수 있습니다.
- **음성**: 설명을 열면 은경 음성으로 키워드를 읽어주고, Listen을 누르면 다시 재생합니다.
- **사용 편의**: 첫 실행 튜토리얼, 다크모드, 음소거, 글자 크기, 애니메이션 줄이기, 초기화 확인창을 제공합니다.

## 실행 방법

### 브라우저에서 실행

1. 이 저장소를 다운로드하거나 복제합니다.
2. `outputs/signswipe-prototype/index.html`을 Chrome 또는 Edge에서 엽니다.
3. `assets` 폴더와 CSS·JavaScript 파일을 HTML과 함께 보관합니다.

사진 44장과 미리 생성한 발음 음성이 포함되어 있어 기본 학습에는 API 키가 필요하지 않습니다. 기록과 설정은 기기의 브라우저에 저장되며, 파일로 직접 열 때 저장 기능은 브라우저 정책에 따라 달라질 수 있습니다.

로컬 HTTP 서버를 사용하려면 Node.js 설치 후 다음 명령을 실행합니다.

```sh
cd outputs/signswipe-prototype
npm ci
npm start
```

서버가 안내하는 로컬 주소로 접속합니다. 같은 폴더의 `package.json`과 `server.mjs`를 사용합니다.

### Android 프로젝트

`outputs/signswipe-prototype/android`는 Capacitor로 패키징한 Android 프로젝트입니다. HTML/CSS/JavaScript 기반 화면을 사용하는 앱이며 순수 네이티브 UI 구현은 아닙니다.

```sh
cd outputs/signswipe-prototype
npm ci
node package-android.mjs
npx cap sync android
npx cap open android
```

Android Studio, Android SDK 및 호환되는 JDK가 필요합니다. SDK 경로와 서명 키 등 로컬 환경 설정은 별도로 준비합니다.

## 구성

```text
outputs/signswipe-prototype/
  index.html              앱 화면과 기본 학습 동작
  quiz.js / quiz.css      상황 퀴즈
  options.js / options.css
  tutorial.js / tutorial.css
  accessibility.js / accessibility.css
  interactions.js / interactions.css
  assets/                 간판 사진과 발음 음성
  android/                Android 프로젝트
```

## 제출 버전과 보안

- 기존 프로젝트의 `9791afc`(찐찐최종본)를 기준으로 만든 공개 제출용 스냅샷입니다. 과거 개발 커밋 전체를 업로드한 것은 아닙니다.
- API 키, 실제 `.env`, 로컬 SDK 경로, 개인 서명 키, 설치된 의존성 및 빌드 결과물은 공개하지 않습니다.
- `.env.example`은 선택적 서버 설정을 위한 예시이며 실제 인증정보가 아닙니다.
- 간판 이미지는 학습용으로 제작한 자료를 포함하며 실제 가게의 현장 사진만으로 구성된 것은 아닙니다. 발음은 Typecast 은경 음성을 사용합니다.
- 기능 구현·점검을 마친 과제 결과물이며, 외국인 대상 학습 효과를 실험으로 검증한 결과는 아닙니다.
