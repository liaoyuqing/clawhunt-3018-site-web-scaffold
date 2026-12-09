'use client';

import { useEffect, useState } from 'react';
import { fetchEvents, type SiteEvent } from '@/lib/api/events';

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; events: SiteEvent[] }
  | { kind: 'error'; message: string };

/** 活动日历按需求在客户端拉取；失败时降级为提示条，页面仍可静态访问。 */
export function EventCalendarClient() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let alive = true;
    fetchEvents()
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          setState({ kind: 'ready', events: result.data.items });
        } else {
          setState({ kind: 'error', message: '活动接口暂不可用（HTTP ' + result.status + '）' });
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
      <div className="state" data-testid="event-calendar-state">
        正在读取活动日历…
      </div>
    );
  }
  if (state.kind === 'error') {
    return (
      <div className="state state-error" data-testid="event-calendar-state">
        {state.message}。骨架期以预置活动列表展示，正式环境由站点接口返回。
      </div>
    );
  }
  return (
    <ul data-testid="event-calendar-state">
      {state.events.map((event) => (
        <li key={event.id}>
          {event.date} {event.time} · {event.title}（{event.place}）
        </li>
      ))}
    </ul>
  );
}
