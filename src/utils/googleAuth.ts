import firebaseConfig from '@/firebase-applet-config.json';

declare global {
  interface Window {
    google?: any;
  }
}

export interface GoogleUser {
  email: string;
  name?: string;
  picture?: string;
}

let cachedAccessToken: string | null = sessionStorage.getItem('g_access_token');
let currentUser: GoogleUser | null = (() => {
  const saved = sessionStorage.getItem('g_user');
  return saved ? JSON.parse(saved) : null;
})();

let authSuccessCallback: ((user: GoogleUser, token: string) => void) | null = null;
let authFailureCallback: (() => void) | null = null;

export const initAuth = (
  onAuthSuccess?: (user: any, token: string) => void,
  onAuthFailure?: () => void
) => {
  authSuccessCallback = onAuthSuccess || null;
  authFailureCallback = onAuthFailure || null;

  if (currentUser && cachedAccessToken) {
    if (authSuccessCallback) authSuccessCallback(currentUser, cachedAccessToken);
  } else {
    if (authFailureCallback) authFailureCallback();
  }

  return () => {};
};

// Load Google GIS script dynamically
const loadGisScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
};

export const googleSignIn = async (): Promise<{ user: GoogleUser; accessToken: string } | null> => {
  await loadGisScript();

  return new Promise((resolve, reject) => {
    try {
      const client = window.google!.accounts.oauth2.initTokenClient({
        client_id: firebaseConfig.oAuthClientId,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: async (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
            return;
          }
          const accessToken = response.access_token;
          if (!accessToken) {
            reject(new Error('Falha ao obter token de acesso do Google.'));
            return;
          }

          cachedAccessToken = accessToken;
          sessionStorage.setItem('g_access_token', accessToken);

          try {
            // Fetch user profile info
            const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            const userInfo = await userInfoRes.json();
            const user: GoogleUser = {
              email: userInfo.email || 'Conectado',
              name: userInfo.name,
              picture: userInfo.picture,
            };

            currentUser = user;
            sessionStorage.setItem('g_user', JSON.stringify(user));

            if (authSuccessCallback) {
              authSuccessCallback(user, accessToken);
            }

            resolve({ user, accessToken });
          } catch (e) {
            const fallbackUser: GoogleUser = { email: 'Conectado' };
            currentUser = fallbackUser;
            sessionStorage.setItem('g_user', JSON.stringify(fallbackUser));
            if (authSuccessCallback) {
              authSuccessCallback(fallbackUser, accessToken);
            }
            resolve({ user: fallbackUser, accessToken });
          }
        },
      });

      client.requestAccessToken({ prompt: 'consent' });
    } catch (err: any) {
      console.error('GIS token client error:', err);
      reject(err);
    }
  });
};

export const getAccessToken = async (): Promise<string | null> => {
  if (!cachedAccessToken) {
    cachedAccessToken = sessionStorage.getItem('g_access_token');
  }
  return cachedAccessToken;
};

export const logout = async () => {
  cachedAccessToken = null;
  currentUser = null;
  sessionStorage.removeItem('g_access_token');
  sessionStorage.removeItem('g_user');
  if (authFailureCallback) {
    authFailureCallback();
  }
};
