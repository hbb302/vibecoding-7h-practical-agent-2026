# START HERE

## 먼저 확인합니다

이 폴더는 아직 완성된 프로젝트가 아닙니다. 처음에는 네 개의 원본과 빈 작업·결과 폴더만 있습니다. 교안 M4부터 순서대로 파일을 만들어가세요.

```text
m4-m5-office-project/
├─ README_실습안내.md
├─ START_HERE.md
├─ 00_sources/        ← 원본 네 파일 + 읽기 대체자료
├─ 10_working/        ← 처음에는 비어 있음
├─ 20_outputs/        ← 처음에는 비어 있음
└─ 90_samples/        ← 자기점검과 M5 재합류 자료
```

## 프로젝트 열기

1. ZIP의 압축을 풉니다. ZIP 안에서 직접 작업하지 않습니다.
2. 로컬 AI 에이전트에서 압축을 푼 `m4-m5-office-project` 폴더를 작업공간으로 엽니다.
3. 다른 업무 폴더나 개인 폴더가 함께 선택되지 않았는지 확인합니다.
4. 교안 M4-A의 ‘첫 요청 프롬프트’부터 입력합니다.

## 실습 중 막힐 때

- 파일을 읽지 못하면 다른 파일의 내용으로 추측하게 두지 말고, 읽지 못한 파일명을 기록합니다.
- DOCX·XLSX·PDF를 읽지 못하면 `00_sources/읽기대체자료/README.md`에서 대응 파일을 확인합니다. 사용한 원본과 대체자료명을 함께 기록합니다.
- M4 또는 M5-A 산출물을 만들지 못했다면 `90_samples/M5_재합류_체크포인트.md`를 읽고 자신의 환경과 대조한 뒤 M5-B로 재합류합니다.
- 원본은 `00_sources/`에서 수정하거나 이동하지 않습니다.
- 다음 회차 Excel은 기존 파일을 덮어쓰지 않고 날짜가 붙은 새 이름으로 추가합니다.
- AI가 바로 보고서를 만들려고 하면 “지금은 조사 단계이며 파일을 만들지 마”라고 다시 범위를 좁힙니다.
- 각 단계가 끝날 때 교안의 ‘눈으로 확인할 결과’를 먼저 확인한 뒤 다음 단계로 이동합니다.

## 최종적으로 만들어질 파일

```text
├─ AGENTS.md
├─ PROJECT_MAP.md
├─ WORKLOG.md
├─ 10_working/
│  ├─ FILE_MAP.md
│  └─ approved-actions.md
└─ 20_outputs/
   ├─ weekly-operations-brief.html
   ├─ SOURCE_NOTES.md
   ├─ update_weekly_report.py   ← 선택 확장
   └─ RUN_GUIDE.md              ← 선택 확장
```

M5의 핵심 산출물은 주간보고 HTML과 SOURCE_NOTES입니다. Python 도구와 RUN_GUIDE는 실행 환경이 준비된 수강생의 선택 확장입니다. 재합류 자료는 정답지가 아니라 중단된 실습을 이어가기 위한 교육용 안전망입니다.
