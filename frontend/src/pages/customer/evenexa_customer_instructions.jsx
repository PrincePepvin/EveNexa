import React from 'react';

const steps = [
  ['✦', 'Create your account', 'Register with your name and email, then sign in. Browser-only accounts are for preview use and are not secure authentication.'],
  ['🎉', 'Choose an event', 'Select your event category and tell us what you are celebrating.'],
  ['📅', 'Add event details', 'Enter your date, guest count, preferred location and any helpful notes.'],
  ['📍', 'Provide your own venue', 'Share the venue name and address you have arranged. EveNexa does not book venues or charge venue rent.'],
  ['🍽', 'Choose Food & Catering', 'Select a menu style and describe dietary needs and the number of guests.'],
  ['🌿', 'Customize Decoration', 'Choose a decor direction and add the details that matter to your celebration.'],
  ['💡', 'Select Lighting', 'Choose lighting options to suit your event and the venue you arranged.'],
  ['🔊', 'Select Sound System', 'Choose sound equipment for your event size and program.'],
  ['✨', 'Try the AI Planning Assistant', 'Use optional planning suggestions as a starting point. Review and edit every recommendation.'],
  ['₹', 'Review your estimated budget', 'Check the service estimates. Final pricing is confirmed in an EveNexa quotation.'],
  ['📝', 'Submit a booking request', 'Review your event details and selected services before sending the request. A request is not a confirmed booking.'],
  ['📄', 'Review the quotation', 'When the business prepares a quotation, check the services, final amount and payment terms.'],
  ['✓', 'Approve the quotation', 'Approve only when the quoted services and amount are right for you.'],
  ['💳', 'Pay the advance', 'The payment plan is 20% advance and 80% remaining balance. Payments are not processed in this frontend preview.'],
  ['💳', 'Pay the remaining balance', 'Use the payment instructions supplied through an integrated, verified payment service when one is available.'],
  ['🗂', 'Check bookings and receipts', 'Visit Booking History to review saved sample booking details and receipt examples.'],
  ['👤', 'Update your profile', 'Edit profile and notification preferences from your customer profile. Avoid entering sensitive information in this local preview.'],
];

export default function Page_evenexa_customer_instructions() {
  return <main className="instructions-page">
    <div className="instructions-hero">
      <p className="instructions-kicker">Your EveNexa guide</p>
      <h1>Plan a celebration, step by step</h1>
      <p>From the first idea to reviewing your quotation, here is how to use EveNexa. You arrange your own venue; we help coordinate four curated services.</p>
    </div>
    <div className="instructions-notice" role="note">
      <strong>Frontend preview:</strong> Your saved planning details are local to this browser. Sign-in is not production-secure and payments are not processed.
    </div>
    <ol className="instructions-steps">
      {steps.map(([icon, title, description], index) => <li className="instruction-card" key={title}>
        <span className="instruction-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="instruction-icon" aria-hidden="true">{icon}</span>
        <div><h2>{title}</h2><p>{description}</p></div>
      </li>)}
    </ol>
    <div className="instructions-services">
      <h2>Services available through EveNexa</h2>
      <p>Food &amp; Catering · Decoration · Lighting · Sound System</p>
      <p>Please arrange your venue directly. EveNexa estimates cover only the selected services.</p>
    </div>
  </main>;
}
