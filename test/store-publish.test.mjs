import test from 'node:test';
import assert from 'node:assert/strict';
import { publish } from '../scripts/store-publish.mjs';

const itemId = 'a'.repeat(32);
const env = {
  CWS_PUBLISHER_ID: 'publisher', CWS_EXTENSION_ID: itemId, GITHUB_REF_NAME: 'v1.17.0',
  CWS_VISIBILITY: 'unlisted', CWS_CLIENT_ID: 'client', CWS_CLIENT_SECRET: 'secret', CWS_REFRESH_TOKEN: 'refresh',
};
const zip = Buffer.from('test');
const auth = { access_token: 'test' };
const released = { itemId, publishedItemRevisionStatus: { distributionChannels: [{ crxVersion: '1.16.9' }] } };
const uploaded = { itemId, crxVersion: '1.17.0', uploadState: 'SUCCEEDED' };
const submitted = { itemId, state: 'PENDING_REVIEW' };

function simulate(replies, config = env) {
  return publish(config, zip, async (url, options) => {
    assert.ok(replies.length, 'Unexpected request');
    if (url.endsWith(':publish')) {
      assert.deepEqual(JSON.parse(options.body), { publishType: 'DEFAULT_PUBLISH' });
    }
    if (url.endsWith(':upload')) {
      assert.equal(options.body, zip);
      assert.equal(url, 'https://chromewebstore.googleapis.com/upload/v2/publishers/publisher/items/' + itemId + ':upload');
    }
    const reply = replies.shift();
    return Response.json(reply);
  }, async () => {});
}
test('requires an explicit Unlisted configuration and OAuth credentials', async () => {
  await assert.rejects(simulate([], { ...env, CWS_VISIBILITY: 'public' }), /Unlisted/);
  await assert.rejects(simulate([], { ...env, CWS_REFRESH_TOKEN: '' }), /Missing/);
});
test('synchronous and asynchronous uploads submit for normal review', async () => {
  await simulate([auth, released, uploaded, submitted]);
  await simulate([auth, released, { itemId, uploadState: 'IN_PROGRESS' }, { lastAsyncUploadState: 'SUCCEEDED' }, submitted]);
});
test('blocks older versions and active reviews', async () => {
  await assert.rejects(simulate([auth, released], { ...env, GITHUB_REF_NAME: 'v1.16.8' }), /newer/);
  await assert.rejects(simulate([auth, { itemId, submittedItemRevisionStatus: submitted }]), /in progress/);
});
test('does not submit an unsuccessful or mismatched package', async () => {
  await assert.rejects(simulate([auth, released, { itemId, uploadState: 'FAILED' }]), /not confirmed/);
  await assert.rejects(simulate([auth, released, { ...uploaded, crxVersion: '2.0.0' }]), /Unexpected upload/);
});
