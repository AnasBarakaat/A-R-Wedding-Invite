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
      q: 'Where are we celebrating?',
      a: 'Saturday, 12 December 2026, at <a href="https://maps.app.goo.gl/QR3jEvu3361RN4HB8">Jumeirah Gulf of Bahrain</a>, Ulfa & Wafaa Ballroom.<br>Doors open at 8:00 PM for the ladies, with the gentlemen joining us at 10:30 PM.'
    },
    {
      q: 'What do I need at the door?',
      a: 'Your QR pass is your golden ticket! It’ll land in your inbox once you RSVP. Keep it handy on your phone, a screenshot works too.'
    },
    {
      q: 'Can I take photos?',
      a: 'Please capture EVERYTHING! The sweet moments, the funny ones, and especially those questionable dance moves. There’s a QR code on your table to share them all with us!'
    },
    {
      q: 'What should I wear?',
      a: 'Something elegant, with a little personality. Dress up, have fun, and make your inner child proud! ♡'
    },
    { 
      q: 'Can I bring someone?', 
      a: 'Your invitation is reserved for the number of guests specified. Please check with us before bringing anyone extra.<br>A little reminder, strictly NO KIDS or maids. Entry will be restricted accordingly.' 
    },
    { 
      q: 'What about gifts?', 
      a: 'Having you celebrate with us is what matters most! If you’d still like to give us something, feel free to reach out privately and we’ll share the details. Just no boxed gifts, please! ♡' 
    },
    { 
      q: 'What if my QR pass doesn’t arrive?', 
      a: 'Check your spam folder first! Still nothing? Reach out to us and we’ll sort it out.' 
    }
  ]
};
