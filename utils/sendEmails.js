// Sends an email using Brevo's web API.
// This works on free hosting, where normal email ports are blocked.
async function sendEmail(to, subject, text) {
  // while testing on your computer without a Brevo key, show the email in the terminal instead
  if (!process.env.BREVO_API_KEY) {
    console.log('EMAIL to ' + to + ' | ' + subject + ' | ' + text);
    return;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': process.env.BREVO_API_KEY
    },
    body: JSON.stringify({
      sender: {
        name: process.env.MAIL_FROM_NAME || 'Audiobook',
        email: process.env.MAIL_FROM_EMAIL
      },
      to: [{ email: to }],
      subject: subject,
      textContent: text
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error('Email failed: ' + details);
  }
}

module.exports = sendEmail;