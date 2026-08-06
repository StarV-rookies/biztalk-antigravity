# AGENTS.md — Antigravity 개발 가이드라인 (Development Guidelines for AI Agent)

이 문서는 **Antigravity AI 개발 에이전트**가 본 프로젝트(`biztalk_antigravity`)의 코드를 작성, 리팩토링, 디버깅, 검증할 때 준수해야 하는 **개발 가이드라인 및 코드 작성 표준**입니다.

---

## 1. AI 에이전트 행동 지침 (Agent Execution Guidelines)

### 1-1. 개발 프로세스 (Plan → Research → Build → Verify)
1. **계획 수립 (Plan)**: 다중 파일 작성 또는 신규 모듈 구축 시, 구체적인 작업 범위와 생성/변경할 파일 목록을 사용자에게 선공개합니다.
2. **사전 조사 (Research First)**: 
   - 외부 라이브러리(`langchain-upstage`, `fastapi` 등) 연동 시 짐작으로 구현하지 않고 최신 API 규격 및 패키지 명세를 확인한 후 코드를 작성합니다.
3. **구현 (Build)**: 단일 책임 원칙(SRP)을 준수하며 모듈화된 코드를 작성합니다.
4. **실행 및 검증 (Verify)**:
   - 파일 수정만으로 완료로 판단하지 않으며, 서버 구동(`uvicorn`), API 테스트, 린트/타입 체크 등을 통해 동작 결과를 검증합니다.

### 1-2. 버그 수정 및 에러 대응 수칙 (Debugging Protocol)
- **Silent Fallback 금지**: API 오류나 예외 발생 시 빈 값 반환이나 무조건적인 `try-except pass` 등의 임시 처방을 절대 금지합니다.
- **원인 분석 우선**: 에러 로그 및 트레이스백을 정밀 분석하여 근본 원인(Root Cause)을 규명하고, 문제 해결에 필요한 정확한 코드 수정을 진행합니다.

### 1-3. 보안 및 자격 증명 관리 (Security Strict Rules)
- **`.env` 파일 절대로 읽기/출력/수정 금지**: `.env` 파일은 사용자 관리 영역이므로 내용을 터미널이나 응답에 출력하지 않습니다.
- **API Key 노출 방지**: 디버그 로그, 커밋 메시지, 스크린샷 등에 API 키가 포함되지 않도록 마스킹 처리합니다.
- **`.gitignore` 준수**: `.env`, `.venv`, `__pycache__` 등이 커밋 대상에 포함되지 않도록 상시 확인합니다.

---

## 2. 백엔드 개발 가이드라인 (Backend Guidelines)

### 2-1. 아키텍처 및 파일 분리 규약
FastAPI 애플리케이션은 역할에 따라 다음과 같이 엄격히 분리하여 구현합니다:

- `backend/main.py`: FastAPI 앱 생성, CORS 미들웨어 설정, 정적 파일(Static Files) 라우팅, 라우터 등록
- `backend/routers/convert.py`: `/api/convert` 및 `/health` 등 REST API 엔드포인트 전용 라우터
- `backend/services/tone_converter.py`: LangChain 및 Upstage LLM 연동 톤 변환 핵심 비즈니스 로직
- `backend/prompts/templates.py`: 수신 대상별 시스템 프롬프트 템플릿 격리 관리
- `backend/models/schemas.py`: Pydantic 기반 요청/응답 DTO(Data Transfer Object) 정의

### 2-2. Python & FastAPI 코딩 표준
- **Type Hinting**: 모든 함수 매개변수와 반환값에 Python 타입 힌트를 필수로 작성합니다.
- **Pydantic Validation**:
  - 요청 데이터(`ConvertRequest`)와 응답 데이터(`ConvertResponse`)는 Pydantic `BaseModel`을 상속받아 유효성을 검증합니다.
  - 허용되지 않은 수신 대상 코드 입력 시 `400 Bad Request` 에러를 반환하도록 검증 로직을 포함합니다.
- **예외 처리 (Exception Handling)**:
  - Upstage API 호출 실패 또는 네트워크 오류 발생 시 적절한 `HTTPException(status_code=500, detail=...)`을 발생시켜 클라이언트에 명확한 에러 사유를 전달합니다.

### 2-3. AI 연동 (Upstage Solar-Pro3 & LangChain) 개발 지침
- **LangChain 파이프라인 구조**:
  - `ChatUpstage` (또는 `Upstage`) 모델을 활용하고, `ChatPromptTemplate`과 `StrOutputParser`를 체인으로 연결(`prompt | llm | parser`)하여 비동기 또는 동기 실행합니다.
- **환경 변수 참조**: `os.getenv("UPSTAGE_API_KEY")` 또는 `langchain-upstage` 기본 이관 방식을 사용하며, 코드에 API 키를 하드코딩하지 않습니다.
- **프롬프트 격리**: 템플릿 문구는 `prompts/templates.py` 내 딕셔너리/클래스 형태로 일관되게 관리합니다.

---

## 3. 프론트엔드 개발 가이드라인 (Frontend Guidelines)

### 3-1. 기술 및 파일 구성 규약
- **Framework-less**: React, Vue 등 대형 프레임워크 없이 순수 Vanilla HTML5, CSS3, JavaScript (ES6+)를 사용합니다.
- **파일 구조**:
  - `frontend/index.html`: 시맨틱 태그 기반의 깔끔한 DOM 구조
  - `frontend/css/style.css`: Modern CSS (Variables, Flexbox/Grid, Responsive Style)
  - `frontend/js/app.js`: 이벤트 리스너, DOM 업데이트, API 비동기 통신 분리

### 3-2. JavaScript (ES6+) 작성 가이드라인
- **비동기 처리**: `fetch` API와 `async/await` 구문을 표준으로 사용합니다.
- **상태 및 UI 동기화**:
  - **로딩 상태 (Loading State)**: API 요청 시작 시 [변환하기] 버튼 비활성화 및 로딩 스피너/문구 표시, 완료 또는 에러 시 해제.
  - **에러 핸들링**: API 응답이 `ok`가 아닌 경우 사용자 친화적인 에러 메시지를 결과 창 또는 Toast로 안내.
- **클립보드 복사 (Clipboard API)**:
  - `navigator.clipboard.writeText()`를 사용하여 결과를 복사하며, 성공 시 "복사되었습니다!" 툴팁/안내를 제공합니다.
  - 비활성 브라우저 환경 대응 예외 처리를 포함합니다.

### 3-3. UI/UX 및 디자인 표준
- **디자인 시스템**: Modern UI 스타일 (깔끔한 카드 레이아웃, 직관적인 라디오/버튼 탭 선택, 가독성 높은 폰트 사용).
- **반응형 디자인**: Mobile-first 또는 Responsive Web Design을 적용하여 스마트폰 및 Desktop 화면 지원.

---

## 4. 통합 테스트 및 배포 검증 가이드라인 (Testing & Deployment)

### 4-1. 로컬 검증 절차
1. **서버 실행 검증**: `uvicorn backend.main:app --reload` 구동 확인
2. **Health Check**: `GET /health` 응답 확인 (`{"status": "ok"}`)
3. **API 동작 검증**: `POST /api/convert`로 테스트 JSON 전송 후 변환 텍스트 정상 수신 확인
4. **정적 파일 정적 라우팅**: FastAPI에서 `frontend/` 디렉터리가 index.html로 정상 서빙되는지 확인

### 4-2. 배포 가이드라인 (Vercel Integration)
- **Vercel 설정 (`vercel.json`)**:
  - FastAPI 백엔드 및 정적 프론트엔드가 단일 Vercel Serverless Function 환경에서 작동하도록 빌드/라우팅 커스텀 설정을 지원합니다.
- **CORS 헤더**: 배포 환경 도메인과 로컬 개발 환경(`localhost`)을 고려한 `CORSMiddleware` 설정을 검증합니다.

---

## 5. 단계별 개발 가이드 (Implementation Steps for AI)

새로 백엔드/프론트엔드 코드를 구축할 때 AI 에이전트는 다음 순서에 따라 단계별로 작업을 진행하고 검증합니다:

1. **[Step 1] 프로젝트 스케일톤 디렉터리 및 의존성 구성**
   - `backend/requirements.txt` 작성 및 필수 패키지 명시
   - `backend/` 및 `frontend/` 디렉터리 구조 생성

2. **[Step 2] 백엔드 데이터 모델 및 프롬프트 정의**
   - `backend/models/schemas.py` (Request/Response DTO)
   - `backend/prompts/templates.py` (프롬프트 템플릿)

3. **[Step 3] AI 서비스 및 API 라우터 구현**
   - `backend/services/tone_converter.py` (LangChain + Upstage 연동)
   - `backend/routers/convert.py` (POST /api/convert 구현)
   - `backend/main.py` (FastAPI 앱 구성 및 정적 파일 연동)

4. **[Step 4] 프론트엔드 UI 및 비동기 스크립트 작성**
   - `frontend/index.html`, `style.css`, `app.js` 작성

5. **[Step 5] 전체 서버 실행 및 End-to-End 동작 검증**
   - `uvicorn` 실행 후 브라우저/API 테스트를 통한 통합 작동 검증

---

### 6. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.
