import type { ReactNode } from 'react';
import type { Competition } from '../../../api/competition';

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <tr className="table-tr"><th className="table-th">{name}</th><td className="table-td">{children}</td></tr>
);

/** 대회 등록과 수정이 함께 쓰는 입력 칸 */
export function CompetitionFields({ competition, today }: { competition?: Competition; today: string }) {
  return (
    <>
      <Row name="대회명"><input className="input" name="name" type="text" maxLength={30} aria-label="대회명" defaultValue={competition?.name} required /></Row>
      <Row name="대회일정">
        <div className="td-wrap display-flex justify-content-left align-items-center flex-gap">
          <div className="picker"><input type="date" name="startDate" className="input-date start" aria-label="대회 시작일" defaultValue={competition?.startDate ?? today} required /></div>
          ~
          <div className="picker"><input type="date" name="endDate" className="input-date end" aria-label="대회 종료일" defaultValue={competition?.endDate ?? today} required /></div>
        </div>
      </Row>
      <Row name="일정 표기 색상">
        <div className="display-flex justify-content-left"><input type="color" name="bgColor" aria-label="일정 표기 색상" defaultValue={competition?.bgColor ?? '#000000'} /></div>
      </Row>
      <Row name="엔트리"><input className="input" type="number" name="roasterSize" min="0" aria-label="엔트리" defaultValue={competition?.roasterSize ?? 0} /></Row>
      <Row name="디스코드 경로"><input className="input" type="url" name="discordUrl" placeholder="ex) https://discord.com" aria-label="디스코드 경로" defaultValue={competition?.discordUrl} /></Row>
      <Row name="룰북 경로"><input className="input" type="url" name="ruleBookUrl" placeholder="ex) https://rule-book.com" aria-label="룰북 경로" defaultValue={competition?.ruleBookUrl} /></Row>
      <Row name="밴"><input className="input" type="text" name="restrictions" aria-label="밴" defaultValue={competition?.restrictions} /></Row>
      <Row name="메모"><input className="input" type="text" name="remarks" aria-label="메모" defaultValue={competition?.remarks} /></Row>
    </>
  );
}
