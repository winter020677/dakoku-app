"use client";
import { useState } from "react";

type Template = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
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

  function applyBulk() {
    const next = { ...chosen };
    for (const d of checked) {
      next[d] = bulkId;
    }
    setChosen(next);
    setChecked([]);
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
        {dates.map((d) => (
          <li key={d}>
            <input type="checkbox" checked={checked.includes(d)} onChange={() => toggle(d)} />
            {d.slice(5)}（{"日月火水木金土"[new Date(d).getUTCDay()]}）
            <select
              value={chosen[d] ?? 0}
              onChange={(e) => setChosen({ ...chosen, [d]: Number(e.target.value) })}
            >
              <option value={0}>休み</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}（{t.startTime.slice(0, 5)}〜{t.endTime.slice(0, 5)}）
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </>
  );
}
