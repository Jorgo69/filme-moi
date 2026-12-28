/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie la création et la lecture du lien d'invitation
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 18:41
 */
import { describe, expect, it } from 'vitest';
import { createInvite, inviteUrl, linkKind, readInvite } from '../../src/link/invite';

const page = 'https://localhost:5443/';
const lan = 'https://192.168.1.10:5443';

describe('invite', () => {
  it('survives the trip through the link', () => {
    const invite = createInvite();
    expect(readInvite(new URL(inviteUrl(invite, page, lan)).hash)).toEqual(invite);
  });

  it('never repeats a room or a secret', () => {
    const all = Array.from({ length: 200 }, createInvite);
    expect(new Set(all.flatMap(({ room, secret }) => [room, secret])).size).toBe(400);
  });

  it('keeps the secret after the #, which browsers never send', () => {
    const invite = createInvite();
    const url = new URL(inviteUrl(invite, page, lan));
    expect(url.pathname + url.search).not.toContain(invite.secret);
  });

  it('replaces localhost by the address of the computer', () => {
    expect(inviteUrl(createInvite(), page, lan)).toMatch(/^https:\/\/192\.168\.1\.10:5443\/#/);
  });

  it('keeps the address and the folder of a published site', () => {
    const url = inviteUrl(createInvite(), 'https://jorgo69.github.io/filme-moi/', null);
    expect(url).toMatch(/^https:\/\/jorgo69\.github\.io\/filme-moi\/#\/t\//);
  });

  it.each(['', '#', '#/other', '#/t/', '#/t/short.secret', `#/t/${'a'.repeat(16)}`, `#/t/${'a'.repeat(16)}.${'b'.repeat(32)}.more`, `#/t/${'<'.repeat(16)}.${'b'.repeat(32)}`])(
    'refuses a damaged link: %s',
    (hash) => expect(readInvite(hash)).toBeNull(),
  );

  it('recognises an invite even when damaged', () => {
    expect(['#/t/broken', '#/o/broken', ''].map(linkKind)).toEqual(['film', 'obs', null]);
  });

  it('never takes an OBS link for a link to film', () => {
    const invite = createInvite();
    const { hash } = new URL(inviteUrl(invite, page, null, 'obs'));
    expect([readInvite(hash, 'obs'), readInvite(hash)]).toEqual([invite, null]);
  });
});
