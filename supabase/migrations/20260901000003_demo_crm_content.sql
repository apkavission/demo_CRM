-- ===========================================================================
-- Three CRM products, from one codebase.
--
-- A sales CRM, a service desk and a property-specific CRM. Same code; different
-- names, palettes, feature lists, people and answers.
--
-- **This demo is a different shape from the other four, and deliberately so.**
-- A clinic demo shows a clinic’s website. This one shows the marketing site for
-- a software product — because that is what a prospect buying "a CRM like this"
-- is actually asking us to build, and because the trial-request form is a sales
-- pipeline in miniature: somebody asks, somebody rings back, it starts or it is
-- lost. Which is the argument a CRM makes about itself.
--
-- Every product, price and person is **invented**, and reviews are labelled as
-- examples on the page.
-- ===========================================================================

insert into demo_crm.variants
  (slug, name, industry_label, business_name, tagline, description,
   theme, contact, features, default_mode, visibility, is_default, is_active, sort_order)
values
(
  'sales', 'Sales CRM', 'Sales software',
  'Pipeline',
  'Know which deals are actually moving',
  'A CRM for small sales teams. Contacts, deals and a pipeline you can see in one screen — without the twelve fields nobody fills in.',
  jsonb_build_object(
    'light', jsonb_build_object(
      'accent', '#4f46e5', 'accentFg', '#ffffff', 'accentSoft', '#eaeafd',
      'bg', '#f5f6fb', 'surface', '#ffffff', 'text', '#0c0b1f', 'muted', '#4f4d70'),
    'dark', jsonb_build_object(
      'accent', '#a5b4fc', 'accentFg', '#12103a', 'accentSoft', '#181633',
      'bg', '#06060f', 'surface', '#101020', 'text', '#eaeaf7', 'muted', '#9b98be'),
    'headingFont', 'Sora', 'bodyFont', 'Inter', 'radius', 'lg'
  ),
  jsonb_build_object(
    'phone', '+91 90000 55001', 'whatsapp', '+919000055001',
    'email', 'hello@pipeline.example', 'address', 'Patna 800001',
    'hours', jsonb_build_object('weekdays', '10:00 am – 7:00 pm', 'saturday', 'Email only', 'sunday', 'Closed'),
    'mapQuery', 'Patna'
  ),
  jsonb_build_object('bookingLabel', 'Start a free trial', 'showEmergency', false),
  'dark', 'public', true, true, 10
),
(
  'service-desk', 'Service Desk', 'Support software',
  'Deskline',
  'Every ticket answered, and you can prove it',
  'A support desk for teams that promise a response time. Tickets, SLAs and a report that shows what was actually met.',
  jsonb_build_object(
    'light', jsonb_build_object(
      'accent', '#0e7490', 'accentFg', '#ffffff', 'accentSoft', '#e0f2f6',
      'bg', '#f4f8f9', 'surface', '#ffffff', 'text', '#08171b', 'muted', '#496168'),
    'dark', jsonb_build_object(
      'accent', '#67e8f9', 'accentFg', '#052730', 'accentSoft', '#0a262e',
      'bg', '#050a0c', 'surface', '#0f1719', 'text', '#e6f3f6', 'muted', '#8ea7ae'),
    'headingFont', 'Sora', 'bodyFont', 'Inter', 'radius', 'md'
  ),
  jsonb_build_object(
    'phone', '+91 90000 55002', 'whatsapp', '+919000055002',
    'email', 'support@deskline.example', 'address', 'Patna 800001',
    'hours', jsonb_build_object('weekdays', '9:00 am – 9:00 pm', 'saturday', '10:00 am – 6:00 pm', 'sunday', 'On call'),
    'mapQuery', 'Patna'
  ),
  jsonb_build_object('bookingLabel', 'Book a walkthrough', 'showEmergency', false),
  'light', 'public', false, true, 20
),
(
  'property-crm', 'Real Estate CRM', 'Property software',
  'Sitewise',
  'Leads, viewings and who followed up',
  'A CRM built for property agencies: enquiries by listing, viewings with outcomes, and a record of which agent rang back and when.',
  jsonb_build_object(
    'light', jsonb_build_object(
      'accent', '#166534', 'accentFg', '#ffffff', 'accentSoft', '#e4f1e8',
      'bg', '#f4f8f5', 'surface', '#ffffff', 'text', '#0a1710', 'muted', '#4c6354'),
    'dark', jsonb_build_object(
      'accent', '#86efac', 'accentFg', '#04230f', 'accentSoft', '#0c2617',
      'bg', '#050a07', 'surface', '#101711', 'text', '#e8f4ea', 'muted', '#93ab99'),
    'headingFont', 'Sora', 'bodyFont', 'Inter', 'radius', 'sm'
  ),
  jsonb_build_object(
    'phone', '+91 90000 55003', 'whatsapp', '+919000055003',
    'email', 'hello@sitewise.example', 'address', 'Patna 800001',
    'hours', jsonb_build_object('weekdays', '10:00 am – 7:00 pm', 'saturday', '10:00 am – 4:00 pm', 'sunday', 'Closed'),
    'mapQuery', 'Patna'
  ),
  jsonb_build_object('bookingLabel', 'See it on your data', 'showEmergency', false),
  'light', 'public', false, true, 30
)
on conflict (slug) do nothing;

insert into demo_crm.nav_items (variant_id, label, href, sort_order)
select v.id, item.label, item.href, item.sort_order
from demo_crm.variants v
cross join (values
  ('What it does', '/features', 10),
  ('Who builds it', '/people', 20),
  ('Reviews', '/reviews', 30),
  ('Questions', '/questions', 40),
  ('Contact', '/contact', 50)
) as item(label, href, sort_order)
on conflict (variant_id, label) do nothing;

insert into demo_crm.features (variant_id, slug, name, summary, description, price_label, meta_label, icon, sort_order)
select v.id, f.slug, f.name, f.summary, f.description, f.price_label, f.meta_label, f.icon, f.sort_order
from demo_crm.variants v
join (values
  ('sales', 'pipeline-board', 'Pipeline board', 'Every deal, one screen.', 'Deals as cards in columns you name yourself. Drag one to move it, and the date it moved is recorded — which is what makes the ageing report honest later.', 'Included', 'Core', 'kanban', 10),
  ('sales', 'contacts', 'Contacts and companies', 'People, and where they work.', 'One record per person, linked to a company, with every call and email against it. No duplicate detection theatre — a merge button that works.', 'Included', 'Core', 'users', 20),
  ('sales', 'ageing', 'Deal ageing', 'Which deals have stopped moving.', 'A deal that has not changed column in three weeks is the one that is dying quietly. This is the report that shows it, and it is the first screen most teams open.', 'Included', 'Reporting', 'clock', 30),
  ('sales', 'quotes', 'Quotes', 'Sent from the deal, tracked to the reply.', 'Build a quote against a deal, send it, and see when it was opened. The number on the quote and the number in the pipeline cannot drift apart.', '₹400 a user a month', 'Add-on', 'file-text', 40),
  ('sales', 'integrations', 'Email and calendar', 'Two-way, with nothing hidden.', 'Connect a mailbox and calendar. Everything synced is shown as synced; nothing is copied into the CRM silently.', 'Included', 'Core', 'plug', 50),

  ('service-desk', 'tickets', 'Tickets', 'One thread per problem.', 'Email, form and WhatsApp arrive as tickets in one queue. Replies go back on the channel they came from, which is the part most desks get wrong.', 'Included', 'Core', 'inbox', 10),
  ('service-desk', 'sla', 'SLA tracking', 'What you promised, and what happened.', 'Set a first-response and resolution target per priority. The clock pauses when you are waiting on the customer — because otherwise the number is a lie everybody learns to ignore.', 'Included', 'Core', 'timer', 20),
  ('service-desk', 'kb', 'Knowledge base', 'Answers that stop the ticket.', 'Public articles suggested to the customer as they type. Every article shows how many tickets it deflected, so the useless ones are visible.', 'Included', 'Core', 'book-open', 30),
  ('service-desk', 'csat', 'Satisfaction', 'One question, after it closes.', 'A single question sent when a ticket closes, with the comment shown to the agent who handled it — not only to their manager.', '₹250 a agent a month', 'Add-on', 'smile', 40),
  ('service-desk', 'reports', 'Reports', 'Fit to show a client.', 'Volume, first-response time and SLA met, exportable as a PDF that a customer can read without explanation.', 'Included', 'Reporting', 'bar-chart', 50),

  ('property-crm', 'lead-capture', 'Lead capture', 'Every enquiry, against its listing.', 'Portal enquiries, website forms and walk-ins land against the property they were about, so nobody has to remember which flat a caller meant.', 'Included', 'Core', 'inbox', 10),
  ('property-crm', 'viewings', 'Viewings and outcomes', 'Booked, attended, and what came of it.', 'A viewing carries an outcome — offered, not interested, no show. The no-show rate per agent is the number that changes how a week is planned.', 'Included', 'Core', 'calendar-check', 20),
  ('property-crm', 'matching', 'Buyer matching', 'New listing, matching buyers.', 'Register what a buyer wants once. When a listing arrives that fits, the agent gets a list rather than a memory.', 'Included', 'Core', 'target', 30),
  ('property-crm', 'followups', 'Follow-up record', 'Who rang back, and when.', 'Every call logged against the lead with the agent''s name. It settles the "I did ring them" conversation in ten seconds.', 'Included', 'Core', 'phone', 40),
  ('property-crm', 'portals', 'Portal sync', 'Listings out, enquiries in.', 'Push a listing to the portals you use and pull the enquiries back into one queue, with the source kept — so you can tell which portal actually pays for itself.', '₹1,200 an office a month', 'Add-on', 'share-2', 50)
) as f(variant, slug, name, summary, description, price_label, meta_label, icon, sort_order)
  on f.variant = v.slug
on conflict (variant_id, slug) do nothing;

insert into demo_crm.team (variant_id, slug, full_name, role_label, qualification, bio, years_experience, sort_order)
select v.id, t.slug, t.full_name, t.role_label, t.qualification, t.bio, t.years, t.sort_order
from demo_crm.variants v
join (values
  ('sales', 'ananya-desai', 'Ananya Desai', 'Product', NULL, 'Ran a sales team of nine before building this, and removes a field from the deal form every release.', 12, 10),
  ('sales', 'rohan-iyer', 'Rohan Iyer', 'Engineering', NULL, 'Keeps the pipeline board fast on a five-year-old laptop, which is what most salespeople actually carry.', 10, 20),
  ('sales', 'zoya-ahmed', 'Zoya Ahmed', 'Onboarding', NULL, 'Imports your existing spreadsheet herself on the first call, so nobody starts with an empty CRM.', 6, 30),

  ('service-desk', 'kabir-shah', 'Kabir Shah', 'Product', NULL, 'Spent six years on a support desk and built the SLA clock to pause the way it should have where he worked.', 11, 10),
  ('service-desk', 'lakshmi-nair', 'Lakshmi Nair', 'Engineering', NULL, 'Owns the channel plumbing, and is unreasonable about replies going back on the channel they came from.', 9, 20),
  ('service-desk', 'daniel-george', 'Daniel George', 'Customer success', NULL, 'Sets up your first SLA with you rather than sending a help article about it.', 7, 30),

  ('property-crm', 'tanvi-rao', 'Tanvi Rao', 'Product', NULL, 'Worked in an agency for eight years and built the viewing outcomes because nobody was recording them.', 13, 10),
  ('property-crm', 'harsh-mehra', 'Harsh Mehra', 'Engineering', NULL, 'Wrote the portal sync, and shows the failures rather than hiding them behind a green tick.', 8, 20),
  ('property-crm', 'ritika-sen', 'Ritika Sen', 'Onboarding', NULL, 'Migrates your existing listings and leads before the first training session, so training is on your own data.', 5, 30)
) as t(variant, slug, full_name, role_label, qualification, bio, years, sort_order)
  on t.variant = v.slug
on conflict (variant_id, slug) do nothing;

insert into demo_crm.testimonials (variant_id, author, role_label, quote, rating, sort_order)
select v.id, t.author, t.role_label, t.quote, t.rating, t.sort_order
from demo_crm.variants v
join (values
  ('sales', 'Sample review', 'Sales head, 9 people', 'The ageing report showed us eleven deals nobody had touched in a month. We closed three of them that week.', 5, 10),
  ('sales', 'Sample review', 'Founder', 'They imported our spreadsheet on the first call. Nobody had to start with an empty system.', 5, 20),
  ('sales', 'Sample review', 'Account manager', 'Fewer fields than the last CRM, and my team actually fills them in.', 4, 30),

  ('service-desk', 'Sample review', 'Support lead', 'The SLA clock pauses when we are waiting on the customer. That one detail made the report believable.', 5, 10),
  ('service-desk', 'Sample review', 'Operations manager', 'We send the monthly PDF straight to our client. It has never needed explaining.', 5, 20),
  ('service-desk', 'Sample review', 'Agent', 'I see the satisfaction comment on my own tickets, not just my manager.', 5, 30),

  ('property-crm', 'Sample review', 'Agency owner', 'Recording viewing outcomes changed how we plan the week. We had never counted no-shows before.', 5, 10),
  ('property-crm', 'Sample review', 'Agent', 'Buyer matching means I ring three people about a new flat instead of trying to remember who wanted what.', 5, 20),
  ('property-crm', 'Sample review', 'Director', 'The portal source is kept on every lead, so we finally know which portal pays for itself.', 5, 30)
) as t(variant, author, role_label, quote, rating, sort_order)
  on t.variant = v.slug;

insert into demo_crm.faqs (variant_id, question, answer, sort_order)
select v.id, f.question, f.answer, f.sort_order
from demo_crm.variants v
join (values
  ('sales', 'How long is the trial?', 'Fourteen days with your own data imported, not a sandbox. If the import is not finished the clock does not start.', 10),
  ('sales', 'What does it cost?', 'Per user per month, billed monthly, cancel whenever. The add-ons are priced separately so you are not paying for what you do not use.', 20),
  ('sales', 'Can we get our data out?', 'Yes, as CSV, whenever you like, without asking. A CRM that holds your contacts hostage is not one you should buy.', 30),
  ('sales', 'Do you migrate from our current CRM?', 'From a spreadsheet or an export, yes, and it is included. From a system with no export, we will tell you honestly what can be recovered.', 40),

  ('service-desk', 'Which channels does it take?', 'Email, a web form and WhatsApp. Replies go back on the channel the ticket arrived on.', 10),
  ('service-desk', 'Does the SLA clock pause?', 'Yes, whenever the ticket is waiting on the customer. That is the difference between a report you act on and one you argue with.', 20),
  ('service-desk', 'Can customers see their own tickets?', 'Yes, through a portal, and the knowledge base is public whether or not they sign in.', 30),
  ('service-desk', 'How is it priced?', 'Per agent per month. Satisfaction surveys are an add-on because not every team wants them.', 40),

  ('property-crm', 'Does it connect to the portals?', 'To the ones with an API, both directions, and the sync failures are shown rather than hidden. The rest are handled by export.', 10),
  ('property-crm', 'Can each agent see only their own leads?', 'That is a setting. Most agencies start open and tighten it later, and both work.', 20),
  ('property-crm', 'What happens to a lead when an agent leaves?', 'It stays with the agency and is reassigned in one step. The history of who rang and when stays intact.', 30),
  ('property-crm', 'How long does setup take?', 'A week, most of it spent importing your listings and leads so the first training session is on your own data.', 40)
) as f(variant, question, answer, sort_order)
  on f.variant = v.slug;
