# Frontend Reusability Report

## Summary

The current React/TypeScript visual foundation, responsive layouts, resort imagery, gallery interaction, and generic UI patterns can be retained. The hotel catalog, booking/payment flow, admin access, and date availability source are coupled to static content or legacy Express behavior and must be adapted. There are no customer account/history, review, room-category-management, or front-desk screens.

Classification is for the Wipro application. A component described as visually reusable is not proof its business behavior or API is reusable.

## Pages

| Existing file/page | Classification | Reason |
|---|---|---|
| `src/pages/Home.tsx` | **Reusable with modifications** | Keep the hero/section layout and palette; adapt resort-specific copy and booking links to the Wipro hotel catalog/search. |
| `src/pages/Rooms.tsx` | **Must be redesigned** | Renders one static local room, fixed price, and contact link; no live search, hotel/category data, or availability results. Retain the card/gallery presentation where data fits. |
| `src/pages/About.tsx` | **Not required for the Wipro functional modules** | Resort-specific narrative. Can remain as optional marketing content, outside the nine required modules. |
| `src/pages/Activities.tsx` | **Not required for the Wipro functional modules** | Static resort activities/package content; no booking-system dependency. |
| `src/pages/Dining.tsx` | **Not required for the Wipro functional modules** | Static resort dining content; not a hotel-booking capability. |
| `src/pages/Gallery.tsx` | **Reusable with modifications** | Gallery layout/lightbox can display approved hotel/property images; replace or verify Doctors Farms assets for the target property catalog. |
| `src/pages/Contact.tsx` | **Must be redesigned for booking; contact content can be retained** | Current form posts inquiries, uses JSON-backed legacy APIs and PhonePe, and collects unsupported booking fields. Preserve general contact information separately if required. |
| `src/pages/Admin.tsx` | **Must be redesigned** | Current screen lists inquiries/admin contacts and manually blocks dates; needs hotel/category management and staff reservation operations behind backend authorization. |
| `src/pages/PaymentSuccess.tsx` | **Must be redesigned** | Always displays success and does not verify payment/invoice status. Integrate with the approved PaymentService behavior; disclose simulator status. |
| `src/pages/PrivacyPolicy.tsx` | **Reusable with modifications** | Layout reusable; policy text must match Wipro application data handling and target integrations. |
| `src/pages/TermsConditions.tsx` | **Reusable with modifications** | Layout reusable; terms must reflect target booking/payment/cancellation behavior rather than inquiry acknowledgment. |

## Components and hooks

| Existing component/hook | Classification | Notes |
|---|---|---|
| `src/components/ImageLightbox.tsx` | **Reusable without modification** | Generic image navigation, zoom, drag/pinch, keyboard and swipe behavior. |
| `src/components/DateCalendarPicker.tsx` | **Reusable with modifications** | Generic calendar presentation can remain; current selection/disabled-date behavior is wired to local blocked-date semantics. Availability must come from hotel inventory search. |
| `src/utils/dateHelpers.ts` | **Reusable with modifications** | Date-key utility functions are reusable; verify timezone/date semantics against the target service contract. |
| `src/hooks/useBlockedDates.ts` | **Must be redesigned** | Calls legacy `/api/blocked-dates`; Stayline has no matching manually blocked-date endpoint. |
| `src/data/rooms.ts` | **Must be redesigned** | Static single room/price is not a source of hotel/category inventory. |
| `src/components/Navbar.tsx` | **Reusable with modifications** | Keep layout/mobile navigation; replace admin localStorage state and add role-appropriate account/trips/staff links. |
| `src/components/Footer.tsx` | **Reusable with modifications** | Layout can remain; resort name/contact/marketing copy must be adapted or intentionally preserved as Doctors Farms content. |
| `src/components/AdminLogin.tsx` | **Must be redesigned** | Browser-embedded static password is not server authentication. Use target AuthService/JWT and role enforcement. |
| `src/components/WhatsAppButton.tsx` | **Not required for the Wipro modules** | Static external contact link; optional nonfunctional support affordance only. |
| `src/components/PromotionalPopup.tsx` | **Not required for the Wipro modules** | Function-hall promotional content and sessionStorage display behavior are unrelated; retain only if approved as optional marketing. |
| `src/components/ChatBot/ChatBotWidget.tsx` | **Reusable with modifications** | Chat visuals/state are reusable only if the legacy chatbot remains separately configured; Stayline exposes no chatbot contract. Do not map its inquiry submission to a confirmed reservation. |
| `src/components/ChatBot/BookingForm.tsx` | **Must be redesigned** | Captures guest contact/time/room inputs and calculates a client-side total; it uses blocked dates and does not submit the Wipro reservation contract. |
| `src/components/ChatBot/MessageBubble.tsx` | **Reusable with modifications** | Message display/options are generic; inline booking draft fields need adjustment if retained. |
| `src/components/ChatBot/QuickActions.tsx` | **Reusable with modifications** | Visual action buttons can remain; actions must correspond to supported hotel workflows. |
| `src/components/ChatBot/TypingIndicator.tsx` | **Reusable without modification** | Generic loading indicator. |
| `src/components/ChatBot/index.ts` | **Reusable without modification** | Component barrel exports; no independent business logic. |

## Missing screens/components

The current routes/components contain no customer registration/login, signed-in account/session state, customer booking history, review submission/display, hotel/category CRUD forms, or staff check-in/check-out workflow. These capabilities need new views or a substantial extension of existing `/admin` and `/rooms` experiences. Their exact UI composition is a later design decision.

## Styling, responsive design, and assets

- `src/style.css`, `src/components/ChatBot/ChatBot.css`, Tailwind configuration and existing responsive utility classes provide reusable styling patterns.
- The palette uses `brand` greens and `earth` browns; preserve it where the Wipro brand/presentation permits.
- `public/` has room, gallery, hero, pool, logo, icon, favicon, promotion, and static PhonePe QR assets. Confirm ownership and relevance before associating an asset with a hotel returned by Stayline.
- The root React app uses React Router `BrowserRouter`; the approved Stayline frontend uses `HashRouter`. Confirm deployment fallback/deep-link behavior before keeping browser-history routes behind the target gateway.

## Reuse boundary

Keep the React presentation foundation. Replace data/auth/API behavior only where it is tied to legacy services. Do not remove optional marketing/contact features during implementation without an explicit product decision; where Stayline has no equivalent, route them separately or leave them outside the Wipro booking flow.
