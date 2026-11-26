export type TaskQueue<T> = { push: (...items: T[]) => void; stop: () => void };

type Options<T, R> = {
  limit: number;
  open: () => R;
  close: (resource: R) => void;
  /** Resolves 'discard' when the resource is no longer safe to reuse. */
  run: (item: T, resource: R) => Promise<'keep' | 'discard'>;
};

/** Runs items on up to `limit` runners; each runner opens one resource and closes it when the queue is empty. */
export function createTaskQueue<T, R>({ limit, open, close, run }: Options<T, R>): TaskQueue<T> {
  const pending: T[] = [];
  const resources = new Set<R>();
  let active = 0;
  let stopped = false;

  const release = (resource: R) => {
    if (resources.delete(resource)) close(resource);
  };

  const runner = async () => {
    active += 1;
    let resource: R | null = null;
    try {
      for (let item = pending.shift(); item !== undefined && !stopped; item = pending.shift()) {
        if (resource === null) {
          resource = open();
          resources.add(resource);
        }
        let outcome: 'keep' | 'discard';
        try {
          outcome = await run(item, resource);
        } catch {
          outcome = 'discard';
        }
        if (outcome === 'discard') {
          release(resource);
          resource = null;
        }
      }
    } finally {
      if (resource !== null) release(resource);
      active -= 1;
    }
  };

  return {
    push(...items) {
      if (stopped) return;
      pending.push(...items);
      while (active < limit && pending.length > 0) void runner();
    },
    stop() {
      stopped = true;
      pending.length = 0;
      resources.forEach(close);
      resources.clear();
    },
  };
}
