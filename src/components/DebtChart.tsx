'use client';

import * as React from 'react';

export default function DebtChart({
  pending,
  paid,
  labelPending,
  labelPaid,
}: {
  pending: number;
  paid: number;
  labelPending: string;
  labelPaid: string;
}){
  const total = Math.max(pending + paid, 0.0001); 
  const r = 50;
  const c = 2 * Math.PI * r;

  const paidPct = (paid / total) * 100;
  const pendingPct = 100 - paidPct;

  const paidLen = (paidPct / 100) * c;
  const pendingLen = c - paidLen;

  return (
    <div className="card neo chart-card">
      <svg viewBox="0 0 140 140" className="donut">
        <circle className="donut-ring" cx="70" cy="70" r={r} />
        <circle
          className="donut-seg pending"
          cx="70" cy="70" r={r}
          strokeDasharray={`${pendingLen} ${c}`}
          strokeDashoffset={0}
        />
        <circle
          className="donut-seg paid"
          cx="70" cy="70" r={r}
          strokeDasharray={`${paidLen} ${c}`}
          strokeDashoffset={-pendingLen}
        />
        <text x="70" y="70" textAnchor="middle" dominantBaseline="central" className="donut-text">
          {Math.round(paidPct)}%
        </text>
      </svg>
      <div className="legend">
        <div className="legend-item">
          <span className="dot pending"></span>
          <span>{labelPending}</span>
        </div>
        <div className="legend-item">
          <span className="dot paid"></span>
          <span>{labelPaid}</span>
        </div>
      </div>
    </div>
  );
}
