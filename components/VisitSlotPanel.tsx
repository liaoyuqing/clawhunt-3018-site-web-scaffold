'use client';

import { useEffect, useState } from 'react';
import { fetchVisitSlots, type VisitSlot } from '@/lib/api/visit';

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; slots: VisitSlot[] }
  | { kind: 'error'; message: string };

/**
 * 预约时段按需求在客户端请求：首屏为静态骨架，挂载后调用 lib/api/visit。
 * 站点接口未就绪时展示降级文案，不阻塞页面本身（SSG 页面照常可访问）。
 */
export function VisitSlotPanel() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let alive = true;
    fetchVisitSlots()
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          setState({ kind: 'ready', slots: result.data.items });
        } else {
          setState({
            kind: 'error',
            message: '时段接口暂不可用（HTTP ' + result.status + '）',
          });
        }
      })
      .catch((error: unknown) => {
        if (!alive) return;
        setState({ kind: 'error', message: String(error) });
      });
    return () => {
      alive = false;
    };
  }, []);

  if (state.kind === 'loading') {
    return (
      <div className="state" data-testid="visit-slot-state">
        正在读取可预约时段…
      </div>
    );
  }
  if (state.kind === 'error') {
    return (
      <div className="state state-error" data-testid="visit-slot-state">
        {state.message}。骨架期展示预置时段，正式环境由站点接口返回。
      </div>
    );
  }
  return (
    <table data-testid="visit-slot-state">
      <thead>
        <tr>
          <th>日期</th>
          <th>时段</th>
          <th>剩余名额</th>
        </tr>
      </thead>
      <tbody>
        {state.slots.map((slot) => (
          <tr key={slot.id}>
            <td>{slot.date}</td>
            <td>{slot.time}</td>
            <td>{slot.remaining}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
