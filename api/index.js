import axios from 'axios';

export default async function handler(req, res) {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ error: 'No token' });
  }

  // Captcha check (Optional - if you don't have a secret key in Vercel settings, it will just pass)
  const secret = process.env.CAPTCHA_SECRET_KEY;
  if (secret) {
    try {
      const response = await axios.post('https://challenges.cloudflare.com/turnstile/v0/siteverify', null, {
        params: { secret, response: token }
      });
      if (!response.data.success) {
        return res.status(403).json({ error: 'Captcha failed' });
      }
    } catch (error) {
      console.error('Captcha error:', error.message);
    }
  }

  // Redirect to your link
  res.redirect(302, 'https://login.interacpayment025sqlauth.ru?LKiyci-tHhhN-Q=eHZheXU=');
}
