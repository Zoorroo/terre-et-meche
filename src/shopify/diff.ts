import { attribute } from "@/domain/cart";
import type { SlimLine } from "@/domain/types";

export type RemoteLine = {
  id: string;
  merchandiseId: string;
  quantity: number;
  parent: string | null;
};

export type CartDiff = {
  add: SlimLine[];
  update: { id: string; quantity: number }[];
  remove: string[];
};

function key(merchandiseId: string, parent: string | null): string {
  return `${merchandiseId}::${parent ?? ""}`;
}

export function diffCartLines(remote: readonly RemoteLine[], desired: readonly SlimLine[]): CartDiff {
  const desiredKeys = new Map(desired.map((line) => [key(line.merchandiseId, attribute(line, "parent")), line]));
  const remoteKeys = new Map(remote.map((line) => [key(line.merchandiseId, line.parent), line]));
  const add: SlimLine[] = [];
  const update: { id: string; quantity: number }[] = [];
  const remove: string[] = [];

  for (const [lineKey, line] of desiredKeys) {
    const existing = remoteKeys.get(lineKey);
    if (!existing) add.push(line);
    else if (existing.quantity !== line.quantity) update.push({ id: existing.id, quantity: line.quantity });
  }
  for (const [lineKey, line] of remoteKeys) {
    if (!desiredKeys.has(lineKey)) remove.push(line.id);
  }
  return { add, update, remove };
}
