import { expect, test } from 'vitest';
import { questions as pool, sceneIds } from '../../src/data/questions';
import { drawDrive, emptyLog, joined, logged, mastered, otherOf, packDrive, perDrive, unpackDrive } from '../../src/lib/drive';

const scenesOf = (drive: typeof pool) => drive.map((q) => q.scene);
const played = (log = emptyLog, right = true) => {
  const drive = drawDrive(pool, log);
  return { drive, log: drive.reduce((l, q) => logged(l, drive, q, right), log) };
};

test('the first drive meets the first five scenes, in order', () => {
  expect(scenesOf(played().drive)).toEqual(sceneIds.slice(0, perDrive));
});

test('each later drive starts fresh, brings what the last one left out, and asks no question twice', () => {
  for (let run = 0; run < 200; run++) {
    let { drive: before, log } = played();
    for (let n = 0; n < 6; n++) {
      const now = played(log);
      const shared = now.drive.filter((q) => scenesOf(before).includes(q.scene));
      expect(now.drive).toHaveLength(perDrive);
      expect(new Set(scenesOf(now.drive)).size).toBe(perDrive);
      expect(shared).toHaveLength(2 * perDrive - sceneIds.length);
      expect(scenesOf(before)).not.toContain(now.drive[0]!.scene);
      for (const q of now.drive) expect(before).not.toContain(q);
      expect([2, 3]).toContain(now.drive.filter((q) => q.answer).length);
      ({ drive: before, log } = now);
    }
  }
});

test('everyone is met after two drives, and all 16 questions come within eight', () => {
  for (let run = 0; run < 200; run++) {
    let { log } = played();
    ({ log } = played(log));
    expect(log.met).toHaveLength(sceneIds.length);
    for (let n = 0; n < 6; n++) ({ log } = played(log));
    expect(mastered(pool, log)).toHaveLength(sceneIds.length);
  }
});

test('a wrong answer meets someone, but masters nothing', () => {
  const { log } = played(emptyLog, false);
  expect(log.met).toHaveLength(perDrive);
  expect(log.right).toEqual([]);
  expect(mastered(pool, log)).toEqual([]);
});

test('a drive survives packing, and nothing else is taken for one', () => {
  for (let run = 0; run < 50; run++) {
    const { drive } = played(played().log);
    expect(unpackDrive(pool, packDrive(pool, drive))).toEqual(drive);
  }
  for (const text of ['', '0123', '01234', '0246', '0246zz', '02468a', '0246!']) expect(unpackDrive(pool, text), text).toBeNull();
});

test('the other question of a scene has the other answer', () => {
  for (const q of pool) {
    expect(otherOf(pool, q).scene).toBe(q.scene);
    expect(otherOf(pool, q).answer).toBe(!q.answer);
    expect(otherOf(pool, otherOf(pool, q))).toBe(q);
  }
});

test('two logs join into everyone met and everything right, with the last drive of the first', () => {
  const [one, two] = [played(), played(played().log)];
  const log = joined(one.log, two.log);
  expect(log.last).toEqual(one.log.last);
  expect(new Set(log.met)).toEqual(new Set([...one.log.met, ...two.log.met]));
  expect(new Set(log.right)).toEqual(new Set([...one.log.right, ...two.log.right]));
  expect(log.right).toHaveLength(new Set(log.right).size);
  expect(joined(one.log, emptyLog)).toEqual(one.log);
});
