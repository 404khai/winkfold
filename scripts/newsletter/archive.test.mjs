import assert from 'node:assert/strict';
import test from 'node:test';
import { buildArchive, isReady, campaignName } from './archive.mjs';

const catalog = [{ id: 'planets/opal', pack: 'planets' }];
const source = {
  changelog: '## [2.8.0] - 2027-01-02\n- New feature.\n## [2.7.0] - 2026-12-26\n- Historical.',
  releases: [{ version: '2.8.0', catalog, previousCatalog: catalog }],
  curated: [],
};

test('one version, one issue even with editorial overrides and multiple triggers', () => {
  const [issue] = buildArchive(source);
  const override = { ...issue, slug: 'launch', newsletter: false };
  const result = buildArchive({ ...source, curated: [override] });
  assert.deepEqual(result, [override]);
  assert.equal(campaignName(issue), campaignName(override));
  assert.throws(() => buildArchive({ ...source, curated: [override, override] }));
});

test('site-only update does not require npm, but must be deployed with the right marker and a live CTA', async () => {
  const issue = { ...buildArchive(source)[0], version: undefined, slug: 'studio' };
  const production = (body, status = 200) => async url => {
    assert.ok(url.startsWith('https://winkfold.dev/'));
    return url.endsWith('/updates/studio') ? new Response(body) : new Response('', {status});
  };
  assert.equal(await isReady(issue, production('stale')), false);
  assert.equal(await isReady(issue, production('data-update="studio"', 404)), false);
  assert.equal(await isReady(issue, production('data-update="studio"')), true);
});

test('both npm and production must be ready, in either order', async () => {
  const [issue] = buildArchive(source);
  for (const published of [true, false]) for (const deployed of [true, false]) {
    const request = async url => url.startsWith('https://registry.npmjs.org/')
      ? Response.json({ version: published ? '2.8.0' : '2.7.0' })
      : new Response(deployed ? 'data-update="winkfold-2-8-0"' : '');
    assert.equal(await isReady(issue, request), published && deployed);
  }
});
