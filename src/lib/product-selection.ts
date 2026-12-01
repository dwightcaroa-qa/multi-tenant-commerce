export function visibleSelectedIds(selected: ReadonlySet<string>, visibleIds: readonly string[]): string[] {
  return visibleIds.filter((id) => selected.has(id));
}

export function toggleSelectedId(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function toggleAllVisibleIds(selected: ReadonlySet<string>, visibleIds: readonly string[]): Set<string> {
  const next = new Set(selected);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));
  for (const id of visibleIds) {
    if (allSelected) next.delete(id);
    else next.add(id);
  }
  return next;
}

export function pruneSelectedIds(selected: ReadonlySet<string>, removedIds: readonly string[]): Set<string> {
  if (removedIds.length === 0 || selected.size === 0) return new Set(selected);
  const removed = new Set(removedIds);
  const next = new Set<string>();
  for (const id of selected) {
    if (!removed.has(id)) next.add(id);
  }
  return next;
}