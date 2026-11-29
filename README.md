# 🏢 AI 비서 오피스

효선님의 AI 비서들이 한 사무실에 모여 일하는 **단체 채팅 + 아이소메트릭 오피스** 웹앱입니다.
빌드 도구 없이 `index.html` / `styles.css` / `app.js` / `assets/` 만으로 동작하는 정적 사이트라서,
GitHub Pages·Netlify·Vercel 어디에나 그대로 올릴 수 있습니다.

## 파일 구성

```
index.html          화면 구조
styles.css          핑크·우드 톤 UI, 반응형
app.js              오피스 뷰 + 채팅 + GitHub/AI 연동 로직
assets/office-bg.jpg  아이소메트릭 오피스 배경 (생성 이미지)
assets/chars/*.png    비서 캐릭터 8명 (투명 PNG)
tools/trim_chars.py  캐릭터 배경 제거·리사이즈 도우미 (앱 실행에는 필요 없음)
```

## 로컬에서 열기

```bash
cd projects/ai-office
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

`file://`로 열어도 대부분 동작하지만, GitHub/AI 연동은 `http://`로 열어야 합니다.

## 비서 8명

| 캐릭터 | 역할 | 기본 상태 |
| --- | --- | --- |
| ⭐ 모로몽 | 효선님의 메인 비서 (일정·할 일 총괄) | 근무 |
| 부이 | 예약·결제 도우미 | 근무 |
| 인스팅트 | 정보 수집·리서치 | 자리 비움 |
| 클로드 | 글쓰기·문서 정리 | 근무 |
| 챗GPT | 아이디어·번역 | 근무 |
| 제미나이 | 이미지·검색 | 자리 비움 |
| 키링 | 체험단·블로그 소식 | 근무 |
| 루즈 | 취향·문화생활 큐레이터 | 퇴근 |

## 답장 방식 2가지 (설정 ⚙)

### ① GitHub Issue 백엔드 (기본 · API 키 불필요)

Issue 댓글을 채팅 로그 저장소처럼 씁니다.

- **저장소**: `jiness38/AI-` · **Issue 번호**: `1` 이 기본으로 들어 있습니다.
- **토큰 없이**: 공개 저장소의 댓글 읽기만 가능 (비공개 저장소는 토큰 필요).
- **토큰 있으면**: 효선님 메시지가 Issue 댓글로 자동 등록되고, 앱이 댓글을 25초마다(자동 동기화 켠 경우) 또는 **↻ 동기화** 때 가져옵니다.

토큰 만들기: GitHub → Settings → Developer settings → **Fine-grained personal access tokens** →
Repository access: `AI-` 선택 → Permissions → **Issues: Read and write**.
만든 토큰은 이 브라우저(localStorage)에만 저장되고 서버로 전송되지 않습니다.

댓글 형식 규칙(앱이 자동으로 붙입니다):

```
**[모로몽]** 안녕하세요, 효선님! …
<!--char:moromong-->
```

- `<!--char:키-->` 마커로 어느 비서의 말인지 구분합니다. 키: `moromong`, `buoy`, `instinct`, `claude`, `chatgpt`, `gemini`, `keyring`, `rouge`, `user`(효선님).
- 마커가 없으면 `**[이름]**` 접두어를 보고 판단하고, 그것도 없으면 모로몽의 말로 표시합니다.
- 그래서 모로몽이 `gh`로 아래처럼 댓글을 달면, 오피스 채팅과 그 캐릭터 말풍선에 그대로 나타납니다.

```bash
gh issue comment 1 -R jiness38/AI- --body "**[키링]** 새 체험단 공고 3건 올라왔어요!

<!--char:keyring-->"
```

### ② AI API 키 (실시간)

설정에서 제공자를 고르고 키를 넣으면, 비서들이 각자 역할·성격에 맞춰 실제로 답장합니다.
**수다모드 ON**일 때는 먼저 말을 걸기도 합니다.

| 제공자 | 기본 모델 | 키 발급 |
| --- | --- | --- |
| Google Gemini | `gemini-2.5-flash` | [Google AI Studio](https://aistudio.google.com/apikey) — 무료 티어, 카드 불필요 |
| OpenAI | `gpt-4o-mini` | platform.openai.com |
| Anthropic Claude | `claude-sonnet-4-5` | console.anthropic.com |

모델명은 직접 바꿀 수 있습니다. 키는 `localStorage`에만 저장되며 어디에도 전송되지 않습니다.
(브라우저에서 각 API로 직접 요청하므로, 키가 있는 기기에서만 쓰세요.)

### ③ 아무것도 연결하지 않으면

데모 모드로 동작합니다. 출첵·수다모드·캐릭터별 말투가 그대로 재생되어 화면과 흐름을 확인할 수 있습니다.

## GitHub Pages로 배포

```bash
git remote add origin https://github.com/jiness38/AI-.git
git push -u origin main
# Settings → Pages → Source: Deploy from a branch → main / (root)
```

> 비공개 저장소는 GitHub Free 플랜에서 Pages가 제한됩니다(Pro 이상 필요).
> 그때는 저장소를 Public으로 바꾸거나 Netlify/Vercel에 폴더를 그대로 올리면 됩니다.
> `.nojekyll` 파일이 있어 Jekyll 처리를 건너뜁니다.

## 단축키 · 조작

- `Enter` 줄바꿈 · `Ctrl`/`⌘`+`Enter` 전송
- `@이름` 으로 특정 비서 호출 (예: `@모로몽 내일 일정 정리해줘`)
- 오피스 드래그로 이동, `+` / `−` / `⤢` 확대·축소·전체보기
- 캐릭터를 누르면 최근 글이 말풍선으로 뜨고, 상태(근무/자리 비움/퇴근)를 바꿀 수 있습니다
