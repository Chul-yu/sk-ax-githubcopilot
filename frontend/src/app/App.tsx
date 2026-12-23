import { AppShell, Card, PageHeader } from '../shared/ui';

export function App() {
  return (
    <AppShell appName={"Agent Control Tower"} description="Contoso golden path로 생성한 앱입니다.">
      <PageHeader
        kicker="00 · GOLDEN PATH"
        title="시작하기"
        summary="기능은 src/features/<feature>/ 아래에 만들고 이 화면에서 조립합니다."
      />
      <Card title="다음 단계">
        <p>team-design skill에 따라 화면을 구성합니다. 입력과 목록은 workspace anatomy, 지표 화면은 dashboard 규칙 D1–D8, 운영 화면은 control tower 규칙 T1–T8을 씁니다.</p>
      </Card>
    </AppShell>
  );
}
