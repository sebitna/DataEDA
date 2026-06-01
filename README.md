# DataEDA — CSV 자동 EDA 분석 앱

CSV 파일을 업로드하면 자동으로 **탐색적 데이터 분석(EDA)** 을 수행하고, **Gemini API**로 초보자도 이해하기 쉬운 **한국어 분석 보고서**를 생성하는 웹 애플리케이션입니다.

> **핵심 원칙:** 계산은 코드가 정확하게 수행하고, 해석과 설명은 AI(Gemini)가 담당합니다.

🔗 **Repository:** [github.com/sebitna/DataEDA](https://github.com/sebitna/DataEDA)

---

## 프로젝트 개요

바이브코딩·데이터 분석 입문자를 위해, CSV 업로드만으로 아래를 자동으로 확인할 수 있도록 만든 실습용 EDA 자동화 앱입니다.

| 대상 사용자 | 활용 상황 |
|------------|----------|
| 바이브코딩 입문자 | CSV EDA 실습, 포트폴리오 제작 |
| 데이터 분석 초보자 | 고객 명단, 매출, 설문 데이터 빠른 파악 |
| 강사·교육생 | 수업용 예시 데이터 분석 데모 |

참고 EDA 흐름: [Kaggle — Simple Exploration Notebook Mercedes](https://www.kaggle.com/code/sudalairajkumar/simple-exploration-notebook-mercedes)

---

## 주요 기능

### 데이터 입력
- CSV 드래그 앤 드롭 / 파일 선택 업로드
- UTF-8 · CP949 인코딩 자동 감지
- 파일 크기 제한 10MB
- Mercedes-Benz 예시 데이터(`benz-train-s.csv`) 원클릭 로드

### 자동 EDA
- 행/열 개수, 컬럼명, 데이터 타입, 고유값, 결측값, 중복 행 분석
- 컬럼 자동 분류: `numeric` · `categorical` · `datetime` · `text` · `id`
- 숫자형 기초 통계 (평균, 중앙값, 사분위수, 왜도, 첨도)
- IQR 방식 이상값 탐지
- Pearson 상관계수 및 히트맵

### 시각화 (Recharts)
- 결측률 막대그래프
- 숫자형 히스토그램 · 박스플롯
- 범주형 상위 10개 빈도 막대그래프
- 상관관계 히트맵

### AI 분석 보고서 (Gemini)
- EDA 요약 결과만 서버로 전송 (원본 CSV 미전송)
- 민감 컬럼명 마스킹 후 API 호출
- 한국어 Markdown 보고서 생성
- `.md` 파일 다운로드
- API 키 미설정 시 기본 보고서 자동 생성

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | React 19, Vite 8, TypeScript |
| Styling | Tailwind CSS 4 |
| CSV 파싱 | Papa Parse |
| 차트 | Recharts |
| 상태 관리 | Zustand |
| 라우팅 | React Router |
| 보고서 렌더링 | react-markdown |
| AI API | Google Gemini (`gemini-2.0-flash`) |
| 배포 | Vercel Serverless Functions |

---

## 아키텍처

```
[브라우저]
  CSV 업로드 → Papa Parse 파싱
            → EDA 통계·이상값·상관관계 계산
            → Recharts 시각화

[Vercel / Vite Dev Server]
  /api/generate-report
            → EDA 요약 JSON + 프롬프트
            → Gemini API 호출
            → Markdown 보고서 반환
```

### 보안 원칙
- `GEMINI_API_KEY`는 서버 환경 변수로만 사용 (`VITE_` 접두사 **사용 금지**)
- 업로드 CSV는 서버에 저장하지 않음 (브라우저 메모리에서만 처리)
- GPT/Gemini에는 원본 데이터가 아닌 **요약 통계만** 전송

---

## 프로젝트 구조

```
eda-report-app/
├── api/
│   ├── generate-report.ts       # Vercel Serverless 진입점
│   └── lib/generateReport.ts    # Gemini API 호출 로직
├── public/sample-data/
│   └── benz-train-s.csv         # Mercedes-Benz 예시 데이터
├── src/
│   ├── components/              # UI 컴포넌트
│   ├── hooks/useEdaAnalysis.ts  # EDA 실행 훅
│   ├── pages/                   # Home · Preview · Result
│   ├── store/useAppStore.ts     # Zustand 전역 상태
│   ├── types/eda.ts             # 타입 정의
│   └── utils/                   # EDA 계산 유틸리티
├── .env.example                 # 환경 변수 템플릿
├── vite.config.ts               # Vite + Tailwind + 로컬 API 미들웨어
└── vercel.json
```

---

## 시작하기

### 1. 의존성 설치

```bash
git clone https://github.com/sebitna/DataEDA.git
cd DataEDA
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env.local
```

`.env.local` 파일을 열고 Gemini API 키를 입력합니다.

```env
GEMINI_API_KEY=your-gemini-api-key-here
```

API 키 발급: [Google AI Studio](https://aistudio.google.com/apikey)

> `.env.local`은 Git에 포함되지 않습니다 (`*.local` gitignore 적용).

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:5173 접속

### 4. 사용 흐름

1. 홈 → CSV 업로드 또는 **「예시 데이터로 분석해보기」**
2. 미리보기 → **「EDA 시작하기」**
3. 결과 대시보드 7개 탭 확인 (Overview · Missing · Statistics · Outliers · Correlation · Charts · AI Report)
4. AI Report 탭 → **「AI 보고서 생성」** → Markdown 다운로드

---

## Vercel 배포

1. GitHub 저장소 연결
2. Framework: **Vite** / Build: `npm run build` / Output: `dist`
3. Environment Variable 추가: `GEMINI_API_KEY`

---

## 개발·변경 이력

### v1.0 — MVP 구현
- 기술명세서 기반 CSV Auto EDA 웹앱 전체 구현
- React + Vite + TypeScript + Tailwind CSS 스택 적용
- Papa Parse CSV 파싱, Recharts 차트, Zustand 상태 관리
- 7탭 EDA 대시보드 (Overview / Missing / Statistics / Outliers / Correlation / Charts / AI Report)
- Vercel Serverless Function 기반 AI 보고서 API
- Mercedes-Benz Kaggle 예시 데이터(`benz-train-s.csv`) 포함

### v1.1 — Gemini API 전환
- OpenAI GPT API → **Google Gemini API** (`gemini-2.0-flash`) 로 변경
- 환경 변수 `OPENAI_API_KEY` → `GEMINI_API_KEY` 로 변경
- Gemini `generateContent` REST API 연동 (`x-goog-api-key` 헤더 방식)

### v1.1 — 로컬 개발 환경 개선
- `.env.example` / `.env.local` 템플릿 추가
- `vite.config.ts`에서 `loadEnv`로 `GEMINI_API_KEY` 로드
- Vite dev server 미들웨어로 `/api/generate-report` 로컬 API 에뮬레이션 (별도 `vercel dev` 없이 테스트 가능)

---

## 오류 수정 사항

| 문제 | 원인 | 해결 |
|------|------|------|
| React 리스트 렌더링 경고 | `CorrelationHeatmap` 히트맵 행에 key 없는 Fragment 사용 | `Fragment`에 `key` prop 추가 |
| 홈 화면 미리보기 버튼 미표시 | Zustand 전체 store 구독 없이 `getState()`만 사용 | selector 기반 `useAppStore` 구독으로 변경 |
| 업로드 후 수동 이동 필요 | 파일 로드 후 페이지 전환 없음 | 업로드·예시 데이터 로드 후 `/preview` 자동 이동 |
| AI API 키 없을 때 앱 중단 | API 실패 시 에러만 표시 | `buildFallbackReport()` 기본 Markdown 보고서 fallback 처리 |
| Windows 터미널 프로젝트 생성 실패 | PowerShell에서 `&&` 연산자 미지원 | `Set-Location` + 세미콜론 방식으로 명령 분리 |
| 로컬에서 AI API 호출 불가 | Vercel Function은 `vite dev`만으로 동작 안 함 | `vite.config.ts` dev API 플러그인 추가 |
| API 키 브라우저 노출 위험 | `VITE_` 접두사 사용 시 클라이언트 번들 포함 | 서버 전용 `GEMINI_API_KEY`만 사용, `.gitignore`에 `*.local` 등록 |

---

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 실행 (http://localhost:5173) |
| `npm run build` | TypeScript 검사 + 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 검사 |

---

## 참고 자료

- [Kaggle — Simple Exploration Notebook Mercedes](https://www.kaggle.com/code/sudalairajkumar/simple-exploration-notebook-mercedes)
- [Google AI Studio — API Key](https://aistudio.google.com/apikey)
- [Gemini API 문서](https://ai.google.dev/gemini-api/docs)

---

## 라이선스

교육·실습용 프로젝트입니다.
