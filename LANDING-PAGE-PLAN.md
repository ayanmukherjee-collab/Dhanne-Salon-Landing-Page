# Dhanne's Salon Landing Page Plan

## Design read

Reading this as a conversion-focused landing page for a neighborhood unisex salon in Bhubaneswar. The visual language should sit between Spoke & Weal's concise service and booking structure, and Salon64's sense of place and salon atmosphere. Keep the experience human, polished, and welcoming rather than imitating a luxury chain or presenting a portfolio.

**Design dials:** variance 7, motion 6, density 4. Use an asymmetric, image-led hero and varied section layouts. Choose page colors only after reviewing the salon's real logo and storefront. Use one consistent corner-radius system and one accent color. Use the existing brand sans-serif if available; otherwise choose a clear, characterful sans-serif pairing.

## Premium revision direction

The first implementation is preserved in `backup-current/`. Its conversion structure and warm tone worked, but the rounded buttons, soft card language, and repeated generic reassurance made the page read more like a polished template than a distinctive salon brand. The revised page keeps the direct booking path and service selector, then uses sharper editorial typography, a restrained parchment / espresso / clay palette, open grids, larger image moments, and a dark salon-story interlude to give the place more presence. The references inform the pacing and atmosphere; the page stays focused on Dhanne's services, booking and locations.

Spoke & Weal pairs a concise service menu with prominent appointment actions and clear service information. SALON64 makes the physical salon part of the story through named spaces, large images and distinct sections. For Dhanne, carry over that clarity and sense of place without copying their scale, luxury claims, store, venue hire or multi-location complexity. Keep WhatsApp as the practical booking route and don't fabricate a price list or client testimonials.

## Reference audit

### Borrow from Spoke & Weal

- The first screen quickly identifies the salon, gives a short service range, and offers both a booking action and a menu action.
- The service section includes starting prices and connects each service to booking. Dhanne does not have a confirmed full rate card, so the equivalent action should ask for a current quote on WhatsApp.
- Scroll reveals can make the page feel considered while guiding attention from salon imagery to services.

### Borrow from Salon64

- Its interior photography, salon experience details, and client quotes make the business feel like a place people can picture visiting.
- Use real photos of Dhanne's space and team to give the service page warmth and credibility.

### Avoid from both

- Avoid Spoke & Weal's broad “full service salon” positioning for the hero. Dhanne should state its main services and Bhubaneswar location plainly.
- Salon64 has many parallel destinations, including product shopping and venue hire, and its live page includes unfinished placeholder copy in places. Dhanne's page should stay focused on choosing a service, contacting the salon, and finding the right branch.
- Avoid a full-screen video or long intro that pushes the booking action below the fold.

## Page structure

1. **Compact header**
   - Salon wordmark on the left.
   - Services, Bridal, Visit links on desktop.
   - One primary button: **Book on WhatsApp**. Use the same label wherever the primary booking action appears.
   - On mobile, keep a small booking action within reach without covering the page.

2. **Asymmetric photo-led hero**
   - Left: salon name, a direct headline such as **Hair, skin and beauty care in Nayapalli**, one sentence naming the unisex service range, and the booking action.
   - Right: one large, approved salon or client photo with a natural crop. Do not add image labels, decorative badges, or a list of services over the photo.
   - Keep the review count and other proof below the hero so the first screen stays focused.

3. **Trust strip**
   - Present the reported **4.9 Google rating** and **about 1,400 reviews** as attributed Google Business Profile information.
   - Add hours, 9 AM to 9 PM daily, after confirming the listing is for the Nayapalli branch.
   - Do not invent individual quotes. Use short attributed Google review excerpts only after selecting and verifying the originals.

4. **Interactive service selector**
   - Four categories: Hair, Skin and spa, Nails, Bridal and grooming.
   - Selecting a category updates one featured photo, a short set of services, and a matching WhatsApp message prompt.
   - Hair examples: haircuts, styling, hair spa, smoothening, colour, extensions.
   - Skin and spa examples: facials, clean-ups, threading, massage chairs.
   - Nails examples: manicure, pedicure, acrylic extensions.
   - Bridal and grooming examples: bridal and reception makeup, bridal hair, groom makeover packages.
   - On small screens, use a horizontal scrollable tab row or stacked selector. Keep all labels visible and keyboard accessible.
   - Since there is no confirmed full rate card, show **Ask for current pricing** rather than guessed prices. Treat the ₹199 and ₹1,999 offers mentioned in reviews as historical leads only; do not publish them until the salon confirms them.

5. **Selected work, as proof rather than a portfolio**
   - Use a restrained set of three or four approved images: one hair colour result, one stylist at work, one bridal or occasion look, and one spa or facial image.
   - Keep captions functional, such as “Hair colour” or “Bridal makeup.”
   - Do not call two photos a before-and-after pair unless the salon confirms they show the same client and approves that claim.

6. **The visit**
   - Use a real interior or entrance photo and concise practical information.
   - Show the Nayapalli branch as the main location, with a separate branch switcher or secondary listing for Tamando. Do not mix the two addresses.
   - Include directions, hours, parking information, and the top-floor access note. State that the entrance is not wheelchair accessible, using clear and neutral wording.

7. **Closing booking panel**
   - One short reminder that visitors can message to ask about availability and final pricing.
   - WhatsApp remains the primary action. Phone is a secondary action.
   - Use the verified primary WhatsApp number, +91 90905 35119, only after confirming it still belongs to the Nayapalli profile. Keep +91 87480 28368 as an alternate contact only if the client confirms its branch and preferred use.

## Scroll reveal motion

The motion should feel like the Spoke & Weal content reveal the client liked: a short upward drift, soft defocus resolving to sharp, and a gentle fade as each section enters view. It should guide attention, not delay access to content.

**Recommended implementation if the page uses React:** use `motion/react` with `whileInView` or `useInView`, and set `viewport={{ once: true }}`. The official Motion API supports viewport-triggered entry and one-time triggering.

**Reveal values to start from:**

- Start: opacity 0, translate Y 22px, blur 6px.
- Finish: opacity 1, translate Y 0, blur 0.
- Duration: 650 to 800ms with a soft ease-out curve.
- Stagger related text or service items by 70 to 100ms, with a maximum of three staggered children.
- Trigger when the element is entering the lower-middle portion of the viewport. Reveal each content group only once.
- Apply blur to short text groups and small image groups only. Do not blur a full-screen background or animate every child independently.

**Performance and access:**

- Keep the page content visible if JavaScript is unavailable. Animate only after the motion layer is ready.
- Under `prefers-reduced-motion: reduce`, show content immediately with no blur or upward movement.
- On mobile, reduce the travel to about 12px and keep the same visible content and order.
- Do not pin sections, hijack scroll, or make booking wait for an animation.
- Keep the large hero image static on entry; prioritize its load and let the headline and booking action appear immediately.

## Image choices from the Maps screenshot

- **Hero candidate:** the smiling client portrait in the right thumbnail column. It is inviting and more human than a treatment close-up. The visible thumbnail is too small to use at hero scale, so request the original or create a replacement image.
- **Hair service:** the stylist working with a client on long hair. This demonstrates the service in progress and supports the service selector.
- **Hair colour proof:** the long-hair colour/result images. Use only as individual results unless a genuine paired before-and-after is verified.
- **Bridal:** the bridal makeup portrait near the bottom of the screenshot, subject to reuse permission and source quality.
- **Spa:** the face-mask treatment photo is a secondary candidate. Its older, busy setting makes it a weak hero image; request a fresh facial or spa image.
- **Space and wayfinding:** the tiny sign/map thumbnail is not suitable for the visit section. Request a wide entrance and interior photo.

The attachment is a screenshot of the Maps gallery, not a folder of usable original assets. Ask the salon for the original logo, image files, and written approval for identifiable clients and staff. If ChatGPT image generation is used later, treat generated people and results as illustrative. Do not present them as actual Dhanne clients or real service outcomes.

## Client facts and items to verify

The attached client research reports:

- Business name: Dhanne's professional unisex salon & spa. Some directories spell it “Dhane's Professional Unisex Salon.”
- Nayapalli address: Top Floor, Arjun Market Complex, Plot No. 730, near Chilika Residency, opposite NABARD Bank, Beherasahi, Nuasahi, Nayapalli, Bhubaneswar, Odisha 751012.
- Second listed location: 3286, NH-16, Tamando Bazar, Tamando, Bhubaneswar, near DN Regalia Mall.
- Hours: 9 AM to 9 PM daily.
- Google rating: 4.9 from about 1,400 reviews.
- WhatsApp: +91 90905 35119. Alternate listed number: +91 87480 28368.
- No single current price list was found. A booking profile says prices are indicative and final amounts are set by the salon.
- No publicly linked Instagram or other social account was found in the supplied research. Add social links only after the salon confirms its official handles.

Before publication, confirm which branch the supplied Maps link represents, which number should be the primary booking contact, whether both branches are active, the hours, current offers, and all prices. Keep the accessibility note visible rather than hiding it in fine print.

## Reference links

- [Spoke & Weal homepage](https://spokeandweal.com/)
- [Salon64 homepage](https://www.salon64.co.uk/)
- [Motion for React: useInView](https://motion.dev/docs/react-use-in-view)
- [Motion for React: animation and transitions](https://motion.dev/docs/react-animation)
