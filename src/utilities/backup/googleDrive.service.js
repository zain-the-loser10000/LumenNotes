/**
 * @file googleDrive.service.js
 * @module utilities/backup/googleDrive
 * @description Google sign-in and JSON files in the app's hidden folder of the
 * user's Drive. That folder survives an uninstall and is private to this app.
 */

import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const TIMEOUT_MS = 30000;
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

GoogleSignin.configure({ scopes: [SCOPE] });

const toAccount = ({ email, name, photo }) => ({ email, name, photo });

/** The signed-in profile without any prompt, or null. */
export const getProfile = async () => {
  const { type, data } = await GoogleSignin.signInSilently();
  return type === 'success' ? toAccount(data.user) : null;
};

/** @returns {Promise<{email, name, photo}|null>} Null if cancelled. */
export const signIn = async () => {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const { type, data } = await GoogleSignin.signIn();
  if (type !== 'success') {
    return null;
  }
  // Google lets the user sign in while leaving the Drive permission unticked
  if (!data.scopes.includes(SCOPE)) {
    const added = await GoogleSignin.addScopes({ scopes: [SCOPE] });
    if (added?.type !== 'success') {
      throw new Error('Allow Google Drive access to back up your notes.');
    }
  }
  return toAccount(data.user);
};

export const signOut = () => GoogleSignin.signOut();

/** A message the user can act on. */
export const describeError = error => {
  // 10 is Google's DEVELOPER_ERROR: no OAuth client for this app and key
  if (String(error?.code) === '10' || /DEVELOPER_ERROR/.test(error?.message)) {
    return 'Google sign-in is not set up for this build yet.';
  }
  if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    return 'Google Play services are not available on this phone.';
  }
  if (/Network request failed|Aborted/i.test(error?.message)) {
    return 'No internet connection.';
  }
  return error?.message || 'Something went wrong.';
};

let tokenRequest = null;

const fetchToken = async () => {
  if (!GoogleSignin.getCurrentUser()) {
    await GoogleSignin.signInSilently();
  }
  const { accessToken } = await GoogleSignin.getTokens();
  return accessToken;
};

// The native module rejects overlapping calls, so parallel requests share one
const getAccessToken = () => {
  tokenRequest ??= fetchToken().finally(() => {
    tokenRequest = null;
  });
  return tokenRequest;
};

/** Google names the cause of a refusal in the response body. */
const refusal = async response => {
  const body = await response.json().catch(() => null);
  const reason = body?.error?.errors?.[0]?.reason;
  if (reason === 'accessNotConfigured') {
    return 'Turn on the Google Drive API in Google Cloud Console, then retry.';
  }
  if (reason === 'insufficientPermissions') {
    return 'Drive permission is missing. Disconnect, connect again and allow it.';
  }
  return body?.error?.message ?? 'Google Drive access was refused.';
};

const request = async (url, options = {}, isRetry = false) => {
  const accessToken = await getAccessToken();
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...options,
      signal: abort.signal,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (response.status === 401 && !isRetry) {
      await GoogleSignin.clearCachedAccessToken(accessToken);
      return request(url, options, true);
    }
    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? await refusal(response)
          : `Google Drive error ${response.status}.`,
      );
    }
    // Read here so the timeout also covers the body
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
};

const findId = async name => {
  const query = encodeURIComponent(`name='${name}'`);
  const text = await request(
    `${API}/files?spaces=appDataFolder&fields=files(id)&q=${query}`,
  );
  return JSON.parse(text).files[0]?.id;
};

const createFile = async name => {
  const text = await request(`${API}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parents: ['appDataFolder'] }),
  });
  return JSON.parse(text).id;
};

/** @returns {Promise<object|null>} Null if the file does not exist yet. */
export const readFile = async name => {
  const id = await findId(name);
  if (!id) {
    return null;
  }
  const text = await request(`${API}/files/${id}?alt=media`);
  return text ? JSON.parse(text) : null;
};

export const writeFile = async (name, data) => {
  const id = (await findId(name)) ?? (await createFile(name));
  await request(`${UPLOAD}/files/${id}?uploadType=media`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
};
