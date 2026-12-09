// Opens a protected KYC document (the user's own Aadhaar/PAN) by fetching it
// with the user's bearer token and returning an object URL. KYC documents are
// no longer publicly served, so a plain link to the raw path would be rejected.

export const openAuthenticatedDocument = async (
  storedPath: string | null | undefined
): Promise<string> => {
  if (!storedPath) {
    throw new Error('No document path provided');
  }

  const base = import.meta.env.VITE_IMAGE_UPLOAD_URL || 'http://localhost:5000';

  let url = storedPath;
  if (!/^https?:\/\//i.test(storedPath)) {
    url = `${base}${storedPath.startsWith('/') ? '' : '/'}${storedPath}`;
  }

  const authUserData = JSON.parse(localStorage.getItem('authUserData') || '{}');
  const token = authUserData?.token;

  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`Failed to load document (${response.status})`);
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
