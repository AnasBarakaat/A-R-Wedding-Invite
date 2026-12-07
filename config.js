/*
  Anas & Reem · wedding site settings
  ------------------------------------
  This is the only file you need to edit. Change the values between the quotes, save, and re-upload.
*/
window.WEDDING_CONFIG = {
  // 1. Paste the Web App URL you get after deploying the Apps Script (it ends in /exec).
  //    While this still says PASTE_..., the RSVP form runs in preview mode and saves nothing.
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbx9jStVe8oyPxrN2QN9Gy4rx2FWaQPekICdXPEOPAY6p31DbAWh5wzqCRFZYeUJemqt/exec',

  // 2. The wedding start time. 8:00 PM Bahrain time = 17:00 UTC. Leave as it is.
  weddingStartUTC: '2026-12-12T17:00:00Z',
  weddingEndUTC: '2026-12-13T01:00:00Z',

  // 3. Optional lines. Leave a line empty ('') to hide it on the site.
  rsvpDeadline: '',          // e.g. 'Kindly reply by Wednesday 9 December'
  signCaption: '',           // e.g. 'Libra for Reem, Pisces for Anas'

  // 4. FAQ. An answer left empty ('') is hidden from the site.
  faq: [
    {
      q: 'When and where is it?',
      a: 'Saturday 12 December 2026, at <a href="https://maps.app.goo.gl/QR3jEvu3361RN4HB8">Jumeirah Gulf of Bahrain</a> in the Ulfa & Wafaa Ballroom. Doors open at 8:00 PM.'
    },
    {
      q: 'When should the gentlemen arrive?',
      a: 'At 10:30 PM. The evening starts with the ladies at 8:00 PM, and everyone is together from 10:30.'
    },
    {
      q: 'What do I need at the door?',
      a: 'Your pass: the QR code we email you after you RSVP. On your phone is perfect, and a screenshot works too.'
    },
    {
      q: 'Can I take photos?',
      a: 'Please capture EVERYTHING. The sweet moments, the funny ones, and even the questionable dance moves. There’s a QR code on your table for sharing them with us.'
    },
    { q: 'What should I wear?', a: 'Be elegant, dress in a way that makes your inner child happy' },
    { q: 'Can I bring someone?', a: 'The invitation is for you only. If you would like to bring a guest, please check with us first. NO KIDS ALLOWED, they will not be allowed to enter from the gate.' }
  ]
};
