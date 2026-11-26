import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTaskQueue } from '../src/lib/task-queue.ts';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function harness(limit, outcome = () => 'keep') {
  const log = { opened: 0, closed: [], started: [], running: 0, peak: 0 };
  const gates = new Map();
  const queue = createTaskQueue({
    limit,
    open: () => ++log.opened,
    close: (resource) => log.closed.push(resource),
    run: (item, resource) => {
      log.started.push([item, resource]);
      log.running += 1;
      log.peak = Math.max(log.peak, log.running);
      return new Promise((resolve, reject) => gates.set(item, { resolve, reject })).finally(() => {
        log.running -= 1;
      }).then(() => outcome(item));
    },
  });
  const finish = async (item, fail = false) => {
    const gate = gates.get(item);
    if (fail) gate.reject(new Error('boom'));
    else gate.resolve();
    await tick();
  };
  return { queue, log, finish };
}

test('runs at most limit items at once, in queue order', async () => {
  const { queue, log, finish } = harness(2);
  queue.push('a', 'b', 'c', 'd');
  assert.deepEqual(log.started.map(([item]) => item), ['a', 'b']);
  await finish('a');
  await finish('b');
  assert.deepEqual(log.started.map(([item]) => item), ['a', 'b', 'c', 'd']);
  assert.equal(log.peak, 2);
});

test('reuses a resource and closes it when the queue drains', async () => {
  const { queue, log, finish } = harness(1);
  queue.push('a', 'b');
  await finish('a');
  await finish('b');
  assert.deepEqual(log.started, [['a', 1], ['b', 1]]);
  assert.deepEqual(log.closed, [1]);
});

test('a failed or discarded item gets a fresh resource for the next item', async () => {
  const { queue, log, finish } = harness(1, (item) => (item === 'b' ? 'discard' : 'keep'));
  queue.push('a', 'b', 'c');
  await finish('a', true);
  await finish('b');
  await finish('c');
  assert.deepEqual(log.started, [['a', 1], ['b', 2], ['c', 3]]);
  assert.deepEqual(log.closed, [1, 2, 3]);
});

test('a run that throws synchronously counts as discard and the queue goes on', async () => {
  const started = [];
  const closed = [];
  let opened = 0;
  const queue = createTaskQueue({
    limit: 1,
    open: () => ++opened,
    close: (resource) => closed.push(resource),
    run: (item, resource) => {
      started.push([item, resource]);
      if (item === 'a') throw new Error('boom');
      return Promise.resolve('keep');
    },
  });
  queue.push('a', 'b');
  await tick();
  assert.deepEqual(started, [['a', 1], ['b', 2]]);
  assert.deepEqual(closed, [1, 2]);
});

test('push after the queue drained starts a new runner', async () => {
  const { queue, log, finish } = harness(2);
  queue.push('a');
  await finish('a');
  queue.push('b');
  assert.deepEqual(log.started.at(-1), ['b', 2]);
});

test('stop closes open resources and drops pending items', async () => {
  const { queue, log, finish } = harness(1);
  queue.push('a', 'b');
  queue.stop();
  assert.deepEqual(log.closed, [1]);
  await finish('a');
  queue.push('c');
  assert.deepEqual(log.started.map(([item]) => item), ['a']);
});
