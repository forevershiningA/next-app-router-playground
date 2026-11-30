export type CreatorDesignEventKind = 'view' | 'configurator_use';

export function trackCreatorDesignEvent(
  designId: string,
  kind: CreatorDesignEventKind,
) {
  const id = window.crypto?.randomUUID?.();
  if (!id) return;

  void fetch('/api/designs/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, designId, kind }),
    keepalive: true,
  }).catch(() => {
    // Activity reporting should never interrupt the designer.
  });
}
