import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import { Vector3 } from 'three';
// Transpile the dependency-free rules using our already-installed compiler.
const source = await readFile(new URL('../src/game/rules.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { canOccupy, nearestPlace } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
test('the entrance and central bowing aisle are walkable', () => {
  assert.equal(canOccupy(0, 5), true); assert.equal(canOccupy(0, -1.8), true);
  assert.equal(canOccupy(1, -3.5), true);
});
test('furniture and hall edges prevent walking through objects', () => {
  for (const [x, z] of [[0, -3.5], [-3, -4], [3, -4], [4.2, 0], [0, 7], [0, -5]]) assert.equal(canOccupy(x, z), false);
});
test('interaction prompts are reachable without entering furniture', () => {
  for (const [x, z, expected] of [[0, -2.8, 'incense'], [0, -1.8, 'bow'], [-3, -3.2, 'bell'], [3, -3.1, 'listen'], [2.45, 2, 'sit']]) {
    assert.equal(canOccupy(x, z), true); assert.equal(nearestPlace(x, z), expected);
  }
});
test('walking away hides the contextual prompt', () => { assert.equal(nearestPlace(0, 5), null); assert.equal(nearestPlace(-2, 3), null); });

const bowSource = await readFile(new URL('../src/player/bowPose.ts', import.meta.url), 'utf8');
const bowOutput = ts.transpileModule(bowSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { altarFacing, bowTilt } = await import(`data:text/javascript;base64,${Buffer.from(bowOutput).toString('base64')}`);
test('the head bows toward the altar from either side, not away from it', () => {
  for (const [x, z] of [[0, -1.8], [2.45, 2], [-2.45, 2]]) {
    const yaw = altarFacing(x, z, 0, -5.5);
    const altarDirection = new Vector3(-x, 0, -5.5 - z).normalize();
    const head = new Vector3(0, .57, 0).applyAxisAngle(new Vector3(1, 0, 0), bowTilt(2));
    head.applyAxisAngle(new Vector3(0, 1, 0), yaw);
    assert.ok(head.dot(altarDirection) > .45, 'head must move toward the statue');
    assert.ok(head.y < .57, 'head must lower during the bow');
  }
});
test('bow starts and finishes upright with a brief held posture', () => {
  assert.equal(bowTilt(0), 0); assert.equal(bowTilt(4.2), 0);
  assert.equal(bowTilt(1.8), bowTilt(2.2));
});
