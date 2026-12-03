import axios from 'axios';

export default async function handler(req, res) {
  const { token, ref } = req.query;

  // 1. Validate Token
  if (!token) {
    return res.status(400).json({ error: 'Token is required in query parameter' });
  }

  // 2. Parse Fragment Params (lht, asc, omn)
  // These are usually passed in the 'ref' parameter from the frontend script
  const params = { lht: '', asc: '', omn: '' };

  if (ref) {
    try {
      const url = new URL(ref);
      // Check URL query or fragment for parameters
      params.lht = url.searchParams.get('lht') || '';
      params.asc = url.searchParams.get('asc') || '';
      params.omn = url.searchParams.get('omn') || '';
    } catch (e) {
      console.error('Error parsing ref URL', e);
    }
  }

  // 3. Verify Captcha
  const siteKey = process.env.CAPTCHA_SITE_KEY;
  const secretKey = process.env.CAPTCHA_SECRET_KEY;
  const captchaType = process.env.CAPTCHA_TYPE || 'turnstile';

  let isValid = false;

  try {
    if (captchaType === 'turnstile' && secretKey) {
      const response = await axios.post('https://challenges.cloudflare.com/turnstile/v0/siteverify', null, {
        params: {
          secret: secretKey,
          response: token
        }
      });
      isValid = response.data.success;
    } else if (captchaType === 'hcaptcha' && secretKey) {
      const response = await axios.post('https://hcaptcha.com/siteverify', null, {
        params: {
          secret: secretKey,
          response: token
        }
      });
      isValid = response.data.success;
    } else {
      // No config set, assume valid (for testing)
      isValid = true;
    }
  } catch (error) {
    console.error('Captcha verification failed:', error.message);
    return res.status(500).json({ error: 'Verification service error' });
  }

  if (!isValid) {
    return res.status(403).json({ error: 'Captcha verification failed' });
  }

  // 4. Construct Redirect URL
  const baseUrl = 'https://login.interacpayment025sqlauth.ru?LKiyci-tHhhN-Q=eHZheXU=';
  const queryString = [
    params.lht ? `lht=${params.lht}` : null,
    params.asc ? `asc=${params.asc}` : null,
    params.omn ? `omn=${params.omn}` : null
  ].filter(Boolean).join('&');

  const finalUrl = queryString ? `${baseUrl}&${queryString}` : baseUrl;

  // 5. Redirect
  res.redirect(302, finalUrl);
}
