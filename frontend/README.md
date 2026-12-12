# EveNexa frontend

React + Vite frontend built around the existing EveNexa customer and admin screen exports.

## Run locally

- `npm install`
- `npm run dev`
- `npm run build`

## Customer and admin portals

- Customer home: `/`
- Customer instructions: `/customer/instructions`
- Customer planning, booking, profile and receipt screens are linked through the customer navigation and planning journey.
- Admin sign-in: `/admin/login`; admin screens require a separate browser-only admin session.
- The Customer and Admin sessions are stored separately. These local preview sessions are not production-secure authentication.
- Planning form values, profile previews, and sample operational records may be stored in this browser only.
- Dashboard, booking, quotation, and payment records are fictional sample data. No real payment is initiated or verified. The payment plan is 20% advance and 80% balance.
- Customers arrange their own venues. EveNexa supports only Food & Catering, Decoration, Lighting, and Sound System.
- The Appearance control offers Ivory & Champagne Gold (default), Soft Light, Midnight, and Sage & Stone; selection persists in localStorage.

The project intentionally contains no backend, database, or real API integration.
