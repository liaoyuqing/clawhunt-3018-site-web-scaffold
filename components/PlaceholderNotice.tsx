/**
 * 骨架页统一提示条：明确标注「本页为骨架占位，业务实现不在本单范围」，
 * 避免验收时把占位文案当成成品内容。
 */
export function PlaceholderNotice({ route }: { route: string }) {
  return (
    <div className="state" role="note" data-testid="placeholder-notice">
      <strong>骨架占位页</strong> · 路由 <code>{route}</code> 已按约定建立，页面结构与版式已就绪；
      数据接入与业务交互在后续工单实现，本单只交付脚手架与占位页。
    </div>
  );
}
