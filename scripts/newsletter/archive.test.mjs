import assert from 'node:assert/strict';
import test from 'node:test';
import { buildArchive, isReady, campaignName, readArchive } from './archive.mjs';

test('after a patch is tagged, new work in the checkout cannot change its catalog', () => {
  const files = {
    'content/updates.json': '[]',
    'CHANGELOG.md': '## [2.7.1] - 2027-01-02\n- Fixed sizing.',
    'packages/avatars/package.json': '{"version":"2.7.1"}',
    'packages/avatars/catalog.json': JSON.stringify([...catalog, { id: 'ocean/wave', pack: 'ocean' }]),
  };
  const git = command => command === 'tag' ? 'avatars-v2.7.0\navatars-v2.7.1' : JSON.stringify(catalog);
  assert.deepEqual(readArchive(path => files[path], git), []);
});

test('same slug with changed copy cannot use an earlier deployment', async () => {
  const [original] = buildArchive(source);
  const [edited] = buildArchive({ ...source, changelog: source.changelog.replace('New feature', 'Updated copy') });
  assert.notEqual(original.revision, edited.revision);
  assert.equal(await isReady(edited, async () => new Response(`data-update="${original.revision}"`)), false);
});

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
  assert.equal(result.length, 1);
  assert.equal(result[0].slug, 'launch');
  assert.equal(result[0].newsletter, false);
  assert.equal(campaignName(issue), campaignName(override));
  assert.throws(() => buildArchive({ ...source, curated: [override, override] }));
});

test('rejects trailing-slash editorial hrefs that would 308 under redirect:error', () => {
  const [issue] = buildArchive(source);
  assert.throws(
    () => buildArchive({ ...source, curated: [{ ...issue, href: '/library/' }] }),
    /Invalid issue/,
  );
  assert.equal(buildArchive({ ...source, curated: [{ ...issue, href: '/library' }] })[0].href, '/library');
  assert.equal(buildArchive({ ...source, curated: [{ ...issue, href: '/' }] })[0].href, '/');
});

test('site-only update does not require npm, but must be deployed with the right marker and a live CTA', async () => {
  const issue = { ...buildArchive(source)[0], version: undefined, slug: 'studio' };
  const production = (body, status = 200) => async url => {
    assert.ok(url.startsWith('https://winkfold.dev/'));
    return url.endsWith('/updates/studio') ? new Response(body) : new Response('', {status});
  };
  assert.equal(await isReady(issue, production('stale')), false);
  assert.equal(await isReady(issue, production(`data-update="${issue.revision}"`, 404)), false);
  assert.equal(await isReady(issue, production(`data-update="${issue.revision}"`)), true);
});

test('both npm and production must be ready, in either order', async () => {
  const [issue] = buildArchive(source);
  for (const published of [true, false]) for (const deployed of [true, false]) {
    const request = async url => url.startsWith('https://registry.npmjs.org/')
      ? Response.json({ version: published ? '2.8.0' : '2.7.0' })
      : new Response(deployed ? `data-update="${issue.revision}"` : '');
    assert.equal(await isReady(issue, request), published && deployed);
  }
});
