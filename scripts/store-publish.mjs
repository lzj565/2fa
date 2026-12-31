// Chrome Web Store API v2. Visibility belongs to the existing dashboard item.
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

export async function publish(env, zip, request = fetch, wait = sleep) {
  const { CWS_PUBLISHER_ID: publisher, CWS_EXTENSION_ID: id, GITHUB_REF_NAME: tag } = env;
  if (env.CWS_VISIBILITY !== 'unlisted') throw Error('Confirm Unlisted in the dashboard and set CWS_VISIBILITY=unlisted');
  if (!/^[a-zA-Z0-9_-]+$/.test(publisher ?? '') || !/^[a-p]{32}$/.test(id ?? '')) throw Error('Invalid publisher or extension ID');
  if (!/^v\d+\.\d+\.\d+$/.test(tag ?? '')) throw Error('Expected a version tag');
  const version = tag.slice(1);
  for (const key of ['CWS_CLIENT_ID', 'CWS_CLIENT_SECRET', 'CWS_REFRESH_TOKEN']) {
    if (!env[key]) throw Error('Missing ' + key);
  }
  async function send(url, options, step) {
    const response = await request(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(90000) });
    if (!response.ok) throw Error(step + ' failed (HTTP ' + response.status + '). Check credentials and the Web Store dashboard.');
    return response.json();
  }
  const auth = await send('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env.CWS_CLIENT_ID, client_secret: env.CWS_CLIENT_SECRET,
      refresh_token: env.CWS_REFRESH_TOKEN, grant_type: 'refresh_token',
    }),
  }, 'OAuth');
  if (!auth.access_token) throw Error('OAuth did not return an access token');
  const origin = 'https://chromewebstore.googleapis.com';
  const path = '/v2/publishers/' + publisher + '/items/' + id;
  const headers = { Authorization: 'Bearer ' + auth.access_token };
  const status = () => send(origin + path + ':fetchStatus', { headers }, 'Status');
  const before = await status();
  if (before.itemId !== id) throw Error('Unexpected store item');
  const submission = before.submittedItemRevisionStatus;
  if (['PENDING_REVIEW', 'STAGED'].includes(submission?.state) || before.lastAsyncUploadState === 'IN_PROGRESS') {
    throw Error('A submission or upload is already in progress');
  }
  const channels = before.publishedItemRevisionStatus?.distributionChannels ?? [];
  const rank = v => v.split('.').concat('0','0','0').slice(0,4).reduce((n, part) => n * 65536n + BigInt(part), 0n);
  if (channels.some(channel => rank(channel.crxVersion) >= rank(version))) throw Error('Choose a newer release tag');
  const uploaded = await send(origin + '/upload' + path + ':upload', {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/zip' }, body: zip,
  }, 'Upload');
  if (uploaded.itemId !== id || (uploaded.crxVersion && uploaded.crxVersion !== version)) throw Error('Unexpected upload response');
  let state = uploaded.uploadState;
  for (let n = 0; state === 'IN_PROGRESS' && n < 30; n++) {
    await wait(10000);
    state = (await status()).lastAsyncUploadState;
  }
  if (state !== 'SUCCEEDED') throw Error('Upload not confirmed. Check the dashboard before retrying.');
  const result = await send(origin + path + ':publish', {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ publishType: 'DEFAULT_PUBLISH' }),
  }, 'Submit');
  if (result.itemId !== id || !['PENDING_REVIEW', 'PUBLISHED'].includes(result.state)) throw Error('Check submission status in the dashboard');
  console.log(version + ' ' + result.state);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await publish(process.env, readFileSync(process.argv[2]));
}
