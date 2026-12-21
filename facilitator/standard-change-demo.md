---
description: 진행자가 행사용 플러그인 버전을 올리고 참가자 앱에 반영되는 과정을 시연합니다.
---

# 표준 변경 시연 (별도 진행자 자료)

이번 Lab 00–06의 참가자 실습에는 포함하지 않습니다.
목표: "표준은 version이 있는 package"를 참가자가 화면으로 확인하게 합니다.
Facilitator가 1.1.0을 release하고, 참가자는 plugin update와 `--sync`로 받습니다.

## 사전 준비 (행사 전날)

공개 원본(`daeungo1/msft-ghcp-ignite-lab`)의 `main`은 항상 1.0.0으로 둡니다. 다른 행사와
겹치지 않게 **행사용 marketplace를 fork로** 운영합니다.

1. 원본을 조직 또는 개인 계정으로 fork합니다. 예: `contoso-events/msft-ghcp-ignite-lab`
2. Lab 02에서 참가자에게 fork 주소를 marketplace로 안내합니다.

   ```bash
   copilot plugin marketplace add contoso-events/msft-ghcp-ignite-lab
   copilot plugin install team-web-standards@ghcp-ignite-lab
   ```

3. 리허설에서 아래 release 절차를 fork의 별도 branch로 한 번 실행해 봅니다.

## 시연 절차 (행사 중)

Facilitator 노트북에서 fork를 clone한 상태로 실행합니다.

```bash
node scripts/release-standard.mjs 1.1.0 --brand teal
node --test plugins/team-web-standards/tests/plugin.test.mjs scripts/tests/lab.test.mjs
python scripts/validate-marketplace.py
git commit -am "release: team-web-standards 1.1.0 (teal brand)"
git push
```

`release-standard.mjs`는 version이 들어 있는 모든 곳(plugin.json, marketplace, Team Profile,
preset, skill metadata, starter, reference)을 함께 올리고, `--brand teal`이면 design token의
brand 색 3개를 바꿉니다.

## 참가자 안내 (화면에 띄울 순서)

1. Plugin update

   ```bash
   copilot plugin marketplace update ghcp-ignite-lab
   copilot plugin update team-web-standards@ghcp-ignite-lab
   ```

   VS Code에서는 **Chat: Update Plugins** 후 새 Chat을 엽니다.

2. Chat에서 `/team-check` → 09번이 `team-web-standards 1.1.0 배포본과 다름`으로 FAIL
3. Chat에서 `/team-check 결과대로 팀 표준 1.1.0을 반영해줘`
   * Copilot이 `tokens.css`를 직접 고치려 하면 hook이 막고, `scaffold.mjs --sync`로 갱신합니다.
4. 브라우저 새로 고침 → 상단 브랜드 마크가 teal로, footer가 `team-web-standards 1.1.0`으로 바뀜

## 시간이 부족하면

Facilitator 화면에서 2–4번만 시연합니다. 메시지는 하나입니다.

> 표준은 문서가 아니라 version이 있는 package입니다. 중앙에서 바꾸면 모두가 같이 바뀌고,
> 누가 안 바꿨는지는 Team Check가 알려 줍니다.

## 행사 후

fork의 `main`을 1.0.0으로 되돌리거나 다음 행사용으로 새 fork를 만듭니다.

```bash
git revert --no-edit HEAD && git push
```
