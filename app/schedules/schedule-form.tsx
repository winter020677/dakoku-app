"use client";
import { useState } from "react";

type Template = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
};

type Edit = {
  startTime?: string;
  endTime?: string;
  breakMinutes?: number;
};

export default function ScheduleForm({
  dates,
  templates,
}: {
  dates: string[];
  templates: Template[];
}) {
  // 日付ごとに選んだテンプレートの id（0 は休み）
  const [chosen, setChosen] = useState<Record<string, number>>({});
  // 日付ごとの「その日だけの変更」
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  // チェックを入れた日付の一覧
  const [checked, setChecked] = useState<string[]>([]);
  // まとめて当てはめるテンプレートの id
  const [bulkId, setBulkId] = useState(0);

  function toggle(d: string) {
    if (checked.includes(d)) {
      setChecked(checked.filter((x) => x !== d));
    } else {
      setChecked([...checked, d]);
    }
  }

  // テンプレートを当てはめる（その日の変更は消して、テンプレートどおりに戻す）
  function choose(days: string[], id: number) {
    const nextChosen = { ...chosen };
    const nextEdits = { ...edits };
    for (const d of days) {
      nextChosen[d] = id;
      delete nextEdits[d];
    }
    setChosen(nextChosen);
    setEdits(nextEdits);
  }

  function applyBulk() {
    choose(checked, bulkId);
    setChecked([]);
  }

  // その日の予定（テンプレート＋その日の変更）。休みなら null
  function planOf(d: string) {
    const t = templates.find((x) => x.id === chosen[d]);
    if (!t) return null;
    const e = edits[d] ?? {};
    return {
      startTime: e.startTime ?? t.startTime.slice(0, 5),
      endTime: e.endTime ?? t.endTime.slice(0, 5),
      breakMinutes: e.breakMinutes ?? t.breakMinutes,
    };
  }

  // その日の1項目だけ変える
  function edit(d: string, key: keyof Edit, value: string | number) {
    setEdits({ ...edits, [d]: { ...edits[d], [key]: value } });
  }

  return (
    <>
      <p>
        チェックした日に
        <select value={bulkId} onChange={(e) => setBulkId(Number(e.target.value))}>
          <option value={0}>休み</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        を
        <button type="button" onClick={applyBulk}>
          まとめて当てはめる
        </button>
      </p>
      <ul>
        {dates.map((d) => {
          const plan = planOf(d);
          return (
            <li key={d}>
              <input type="checkbox" checked={checked.includes(d)} onChange={() => toggle(d)} />
              {d.slice(5)}（{"日月火水木金土"[new Date(d).getUTCDay()]}）
              <select value={chosen[d] ?? 0} onChange={(e) => choose([d], Number(e.target.value))}>
                <option value={0}>休み</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              {plan && (
                <>
                  <input
                    type="time"
                    value={plan.startTime}
                    onChange={(e) => edit(d, "startTime", e.target.value)}
                  />
                  〜
                  <input
                    type="time"
                    value={plan.endTime}
                    onChange={(e) => edit(d, "endTime", e.target.value)}
                  />
                  休憩
                  <input
                    type="number"
                    min={0}
                    value={plan.breakMinutes}
                    onChange={(e) => edit(d, "breakMinutes", Number(e.target.value))}
                  />
                  分
                  {plan.endTime <= plan.startTime && (
                    <span style={{ color: "red" }}>退勤は出勤より後にしてね</span>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
