/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie que seuls les messages prévus sont acceptés
 */
import { describe, expect, it } from 'vitest';
import { parseMessage } from '../../src/link/messages';

describe('parseMessage', () => {
  it.each([
    { type: 'state', camera: 'user', mic: true, canFlip: false },
    { type: 'camera', to: 'environment' },
    { type: 'camera', to: 'off' },
    { type: 'stop' },
    { type: 'idle' },
    { type: 'viewer', mic: true, recordedMs: null, recordAsked: false },
    { type: 'viewer', mic: false, recordedMs: 1200, recordAsked: true },
    { type: 'record', on: true },
    { type: 'photo' },
    { type: 'mic', on: false },
    { type: 'picture', brightness: 1.2, contrast: 0.5, zoom: 4, version: 1 },
    { type: 'lens', zoom: 2 },
  ])('accepts $type', (message) => expect(parseMessage(message)).toEqual(message));

  it.each([
    null,
    'mic',
    {},
    { type: 'delete' },
    { type: 'mic', on: 'yes' },
    { type: 'camera', to: 'left' },
    { type: 'mic', on: true, extra: 1 },
    { type: 'picture', brightness: 9, contrast: 1, zoom: 1, version: 1 },
    { type: 'picture', brightness: 1, contrast: 1, zoom: 0, version: 1 },
    { type: 'lens', zoom: Number.NaN },
  ])('refuses %j', (data) => expect(parseMessage(data)).toBeNull());
});
