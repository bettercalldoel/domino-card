"use client";

import React, { useMemo, useState } from "react";

type Domino = [number, number];


const DEFAULT_DATA: Domino[] = [
  [0, 0],[0, 1],[0, 2],[0, 3],[0, 4],[0, 5],[0, 6],
  [1, 1],[1, 2],[1, 3],[1, 4],[1, 5],[1, 6],
  [2, 2],[2, 3],[2, 4],[2, 5],[2, 6],
  [3, 3],[3, 4],[3, 5],[3, 6],
  [4, 4],[4, 5],[4, 6],
  [5, 5],[5, 6],
  [6, 6],
];

function sum([a, b]: Domino) {
  return a + b;
}

function normalize([a, b]: Domino): Domino {
  return a <= b ? [a, b] : [b, a];
}

function keyOfNormalized(d: Domino) {
  const [a, b] = normalize(d);
  return `${a}-${b}`;
}

function sortDominoes(data: Domino[], dir: "asc" | "desc") {
  const sign = dir === "asc" ? 1 : -1;

  return [...data].sort((d1, d2) => {
    const s1 = sum(d1);
    const s2 = sum(d2);
    if (s1 !== s2) return (s1 - s2) * sign;

    const [a1, b1] = normalize(d1);
    const [a2, b2] = normalize(d2);

    if (a1 !== a2) return (a1 - a2) * sign;
    if (b1 !== b2) return (b1 - b2) * sign;
    return 0;
  });
}

// Remove dup sesuai contoh: duplikat (termasuk [2,1] vs [1,2]) dibuang semua
function removeDuplicatesAll(data: Domino[]) {
  const counts = new Map<string, number>();
  for (const d of data) {
    const k = keyOfNormalized(d);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return data.filter((d) => (counts.get(keyOfNormalized(d)) ?? 0) === 1);
}

function flipAll(data: Domino[]) {
  return data.map(([a, b]) => [b, a] as Domino);
}

function countDoubles(data: Domino[]) {
  return data.reduce((acc, [a, b]) => acc + (a === b ? 1 : 0), 0);
}

/** UI */
function Btn({
  children,
  kind = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "ghost" }) {
  const base =
    "h-10 rounded-lg px-3 text-sm font-semibold transition shadow-sm active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-blue-200";
  const style =
    kind === "primary"
      ? "bg-blue-500 text-white hover:bg-blue-600"
      : "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50";
  return (
    <button {...props} className={`${base} ${style} ${props.className ?? ""}`}>
      {children}
    </button>
  );
}

function DominoMini({ d }: { d: Domino }) {
  const [a, b] = d;
  return (
    <div className="w-12 h-20 shrink-0 rounded-md border-2 border-neutral-800 bg-white flex flex-col items-center justify-between py-1.5">
      <div className="text-lg font-semibold">{a}</div>
      <div className="text-lg font-semibold leading-none">-</div>
      <div className="text-lg font-semibold">{b}</div>
    </div>
  );
}

export default function Page() {
  const [data, setData] = useState<Domino[]>(DEFAULT_DATA);
  const [removeTotal, setRemoveTotal] = useState("");

  const doubles = useMemo(() => countDoubles(data), [data]);

  const sourceText = useMemo(() => {
    return `[${data.map(([a, b]) => `[${a},${b}]`).join(",")}]`;
  }, [data]);

  const onRemoveByTotal = () => {
    const n = Number(removeTotal);
    if (!Number.isFinite(n)) return;
    setData((prev) => prev.filter((d) => sum(d) !== n));
  };

  return (
    <main className="min-h-screen bg-neutral-100">
     
      <div className="mx-auto flex min-h-screen max-w-5xl items-start justify-center px-4 py-10">
        <div className="w-full max-w-4xl rounded-2xl border border-neutral-200 bg-white shadow-lg">
          
          <div className="flex flex-col gap-2 border-b border-neutral-200 p-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-neutral-800">Dominoes</h1>
              <p className="text-sm text-neutral-500">
                Compact layout with internal scroll (won’t extend page height).
              </p>
            </div>
            <div className="text-sm text-neutral-600">
              Cards: <span className="font-bold text-neutral-800">{data.length}</span> · Doubles:{" "}
              <span className="font-bold text-neutral-800">{doubles}</span>
            </div>
          </div>

          
          <div className="p-5">
            
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="text-sm font-bold text-neutral-800">Source</div>
                <div className="mt-2 text-xs leading-relaxed text-neutral-700 wrap-break-word">
                  {sourceText}
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="text-sm font-bold text-neutral-800">Remove by Total</div>
                <div className="mt-3 flex gap-2">
                  <input
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="Input number (e.g. 4)"
                    value={removeTotal}
                    onChange={(e) => setRemoveTotal(e.target.value)}
                    inputMode="numeric"
                  />
                  <Btn onClick={onRemoveByTotal}>Remove</Btn>
                </div>
                <div className="mt-2 text-xs text-neutral-500">
                  Removes cards where (a+b) equals that number.
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              <Btn onClick={() => setData((p) => sortDominoes(p, "asc"))}>Sort ASC</Btn>
              <Btn onClick={() => setData((p) => sortDominoes(p, "desc"))}>Sort DESC</Btn>
              <Btn onClick={() => setData((p) => flipAll(p))}>Flip</Btn>
              <Btn onClick={() => setData((p) => removeDuplicatesAll(p))}>Remove Dup</Btn>
              <Btn kind="ghost" onClick={() => setData(DEFAULT_DATA)}>Reset</Btn>
            </div>

            
            <div className="mt-4 rounded-xl border border-neutral-200 bg-white">
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2">
                <div className="text-sm font-bold text-neutral-800">Domino Cards</div>
                <div className="text-xs text-neutral-500">
                  Scroll inside box
                </div>
              </div>

              
              <div className="h-44 overflow-auto p-4">
                <div className="flex flex-wrap gap-3">
                  {data.map((d, i) => (
                    <DominoMini key={`${i}-${d[0]}-${d[1]}`} d={d} />
                  ))}
                </div>
              </div>
            </div>

            
            <div className="mt-4 text-xs text-neutral-500">
            
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
