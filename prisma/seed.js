const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

function buildLanding(name, description, venue, email, phone, templateId = 'modern-summit') {
  return {
    templateId,
    theme: {
      primaryColor: '#0F172A',
      accentColor: '#EA580C',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: {
      heading: name,
      subheading: description,
      highlights: [
        'Curated sessions & hands-on learning',
        'Community networking & Q&A',
        'Free registration with instant QR pass',
      ],
    },
    sections: [
      {
        id: 'sec-about',
        type: 'about',
        title: 'About the Event',
        enabled: true,
        data: { content: description },
      },
      {
        id: 'sec-schedule',
        type: 'schedule',
        title: 'Event Schedule',
        enabled: true,
        data: {
          items: [
            { time: '10:00 AM', title: 'Opening & Check-in', description: 'Welcome & badge pickup.' },
            { time: '11:00 AM', title: 'Main Session', description: 'Deep-dive talk & live demo.' },
            { time: '02:00 PM', title: 'Networking & Wrap-up', description: 'Open Q&A with speakers.' },
          ],
        },
      },
      {
        id: 'sec-speakers',
        type: 'speakers',
        title: 'Speakers & Guests',
        enabled: true,
        data: {
          items: [
            {
              name: 'Ananya Rao',
              role: 'Principal Engineer',
              bio: 'Builds scalable cloud and AI systems.',
              imageUrl: '',
            },
          ],
        },
      },
      {
        id: 'sec-sponsors',
        type: 'sponsors',
        title: 'Sponsors',
        enabled: true,
        data: {
          items: [
            { name: 'CloudScale', tier: 'Platinum Partner', logoUrl: '' },
            { name: 'DevPulse', tier: 'Gold Sponsor', logoUrl: '' },
            { name: 'NeuralStack', tier: 'Community Partner', logoUrl: '' },
          ],
        },
      },
      {
        id: 'sec-venue',
        type: 'venue',
        title: 'Venue Details',
        enabled: true,
        data: { address: venue, notes: 'Carry your QR entry pass for quick check-in.' },
      },
      {
        id: 'sec-faqs',
        type: 'faqs',
        title: 'FAQs',
        enabled: true,
        data: {
          items: [
            {
              question: 'Is registration free?',
              answer: 'Yes, all ticket categories are 100% free.',
            },
          ],
        },
      },
      {
        id: 'sec-contact',
        type: 'contact',
        title: 'Contact Information',
        enabled: true,
        data: { email, phone, notes: '' },
      },
    ],
  };
}

function buildForm() {
  return [
    {
      id: 'full_name',
      label: 'Full Name',
      type: 'short_text',
      required: true,
      locked: true,
      placeholder: 'Enter your full name',
      options: [],
      validation: { minLength: 2, maxLength: 100 },
    },
    {
      id: 'email',
      label: 'Email Address',
      type: 'email',
      required: true,
      locked: true,
      placeholder: 'you@example.com',
      options: [],
      validation: {},
    },
    {
      id: 'phone',
      label: 'Phone Number',
      type: 'phone',
      required: true,
      locked: true,
      placeholder: '+91 98765 43210',
      options: [],
      validation: {},
    },
    {
      id: 'organization_or_college',
      label: 'Company / College',
      type: 'short_text',
      required: false,
      locked: false,
      placeholder: 'Your workplace or college',
      options: [],
      validation: {},
    },
  ];
}

async function seedOrgWithEvents({
  name,
  email,
  phone,
  passwordHash,
  description,
  eventsData,
}) {
  const org = await prisma.organization.create({
    data: { name, email, phone, passwordHash, description, isActive: true },
  });

  const sampleAttendees = [
    { name: 'Rohan Deshmukh', email: 'rohan.d@example.in', phone: '+91 98201 11223', org: 'Flipkart', tierIdx: 0 },
    { name: 'Meera Nair', email: 'meera.n@example.in', phone: '+91 97400 22334', org: 'RVCE Bengaluru', tierIdx: 1 },
    { name: 'Vikram Joshi', email: 'vikram.j@example.in', phone: '+91 99001 33445', org: 'Razorpay', tierIdx: 2 },
    { name: 'Priya Menon', email: 'priya.m@example.in', phone: '+91 98860 44556', org: 'PES University', tierIdx: 1 },
    { name: 'Aditya Kulkarni', email: 'aditya.k@example.in', phone: '+91 96112 55667', org: 'Postman', tierIdx: 0 },
  ];

  for (let i = 0; i < eventsData.length; i++) {
    const ev = eventsData[i];
    const createdEvent = await prisma.event.create({
      data: {
        organizationId: org.id,
        slug: ev.slug,
        name: ev.name,
        description: ev.description,
        category: ev.category,
        date: ev.date,
        startTime: ev.startTime || '10:00',
        endTime: ev.endTime || '17:00',
        mode: ev.mode || 'OFFLINE',
        venue: ev.venue,
        organizerDetails: name,
        contactEmail: email,
        contactPhone: phone,
        bannerUrl: ev.bannerUrl || null,
        status: ev.status || 'PUBLISHED',
        maxRegistrations: 200,
        regStartDate: new Date('2026-01-01T00:00:00.000Z'),
        regEndDate: ev.regEndDate || new Date('2027-12-31T23:59:59.000Z'),
        landingConfig: buildLanding(
          ev.name,
          ev.description,
          ev.venue,
          email,
          phone,
          i % 2 === 0 ? 'modern-summit' : 'minimal-editorial'
        ),
        formSchema: buildForm(),
        ticketCategories: {
          create: [
            { name: 'Guest Pass', description: 'Open general admission pass.', capacity: 100, sortOrder: 0 },
            { name: 'Student Pass', description: 'For college students with valid ID.', capacity: 60, sortOrder: 1 },
            { name: 'Member Pass', description: 'Community members & priority seating.', capacity: 40, sortOrder: 2 },
          ],
        },
      },
      include: { ticketCategories: { orderBy: { sortOrder: 'asc' } } },
    });

    if (createdEvent.status === 'PUBLISHED') {
      const regCount = (i % 3) + 2; // 2 to 4 sample registrations per published event
      for (let r = 0; r < regCount; r++) {
        const person = sampleAttendees[(i + r) % sampleAttendees.length];
        const tier = createdEvent.ticketCategories[person.tierIdx % createdEvent.ticketCategories.length];
        const uniqueSuffix = `${org.id.slice(-3).toUpperCase()}${i}${r}`;
        await prisma.registration.create({
          data: {
            registrationCode: `EC-27-${uniqueSuffix}`,
            eventId: createdEvent.id,
            ticketCategoryId: tier.id,
            participantName: person.name,
            participantEmail: `${ev.slug.slice(0, 8)}.${r}.${person.email}`,
            participantPhone: person.phone,
            responses: {
              full_name: person.name,
              email: `${ev.slug.slice(0, 8)}.${r}.${person.email}`,
              phone: person.phone,
              organization_or_college: person.org,
            },
            createdAt: new Date(Date.now() - r * 24 * 60 * 60 * 1000),
          },
        });
      }
    }
  }

  return org;
}

async function main() {
  // Clean reset of all existing data
  await prisma.registration.deleteMany({});
  await prisma.ticketCategory.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.organization.deleteMany({});

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  await prisma.adminUser.upsert({
    where: { email: 'admin@eventcraft.dev' },
    update: { passwordHash: adminPasswordHash },
    create: {
      name: 'Platform Admin',
      email: 'admin@eventcraft.dev',
      passwordHash: adminPasswordHash,
    },
  });

  // Account 1: 4 events
  await seedOrgWithEvents({
    name: 'CraftLabs Tech Community',
    email: 'org@craftlabs.in',
    phone: '+91 98450 12345',
    passwordHash: await bcrypt.hash('CraftLabs@123', 10),
    description: 'Bengaluru developer collective hosting AI, cloud, and product engineering summits.',
    eventsData: [
      {
        slug: 'buildwithai-summit-2027',
        name: 'BuildWithAI Summit 2027 — Bengaluru',
        description: 'Full-day practitioner summit on production AI engineering and LLM systems.',
        category: 'Technology',
        date: new Date('2027-02-20T09:30:00.000Z'),
        venue: 'NIMHANS Convention Centre, Bengaluru',
        mode: 'OFFLINE',
        bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
        status: 'PUBLISHED',
      },
      {
        slug: 'craftlabs-nextjs-workshop-2027',
        name: 'Next.js Full-Stack Workshop',
        description: 'Hands-on weekend workshop building scalable full-stack web applications.',
        category: 'Workshop',
        date: new Date('2027-03-14T10:00:00.000Z'),
        venue: 'https://meet.google.com/craftlabs-nextjs',
        mode: 'ONLINE',
        bannerUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
        status: 'PUBLISHED',
      },
      {
        slug: 'craftlabs-cloud-meetup-2027',
        name: 'Cloud Native & Postgres Meetup',
        description: 'Evening lightning talks on PostgreSQL tuning and Kubernetes.',
        category: 'Meetup',
        date: new Date('2027-04-05T18:00:00.000Z'),
        venue: '91springboard, Koramangala, Bengaluru',
        mode: 'OFFLINE',
        status: 'DRAFT',
      },
      {
        slug: 'craftlabs-winter-hack-2026',
        name: 'CraftLabs Winter Hack 2026',
        description: '24-hour community hackathon for students and early-career engineers.',
        category: 'Hackathon',
        date: new Date('2026-11-15T09:00:00.000Z'),
        venue: 'Indiranagar Tech Hub, Bengaluru',
        mode: 'OFFLINE',
        status: 'CLOSED',
        regEndDate: new Date('2026-11-10T23:59:59.000Z'),
      },
    ],
  });

  // Account 2: 5 events
  await seedOrgWithEvents({
    name: 'BuildSpace Campus Network',
    email: 'team@buildspace.in',
    phone: '+91 98110 54321',
    passwordHash: await bcrypt.hash('BuildSpace@123', 10),
    description: 'Pan-India student builder community running hackathons, bootcamps, and demo days.',
    eventsData: [
      {
        slug: 'buildspace-demoday-2027',
        name: 'BuildSpace Student Demo Day 2027',
        description: 'Watch 20+ student teams pitch their live weekend software products.',
        category: 'Demo Day',
        date: new Date('2027-02-28T14:00:00.000Z'),
        venue: 'IIT Madras Research Park, Chennai',
        mode: 'OFFLINE',
        bannerUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
        status: 'PUBLISHED',
      },
      {
        slug: 'buildspace-open-source-101',
        name: 'Open Source 101 Bootcamp',
        description: 'Learn Git workflows, PR reviews, and your first open-source contribution.',
        category: 'Workshop',
        date: new Date('2027-03-08T11:00:00.000Z'),
        venue: 'https://zoom.us/j/buildspace-oss',
        mode: 'ONLINE',
        status: 'PUBLISHED',
      },
      {
        slug: 'buildspace-design-sprint',
        name: 'UI/UX Product Design Sprint',
        description: 'Practical Figma-to-code design system session for college builders.',
        category: 'Design',
        date: new Date('2027-03-25T10:00:00.000Z'),
        venue: 'T-Hub, Hyderabad',
        mode: 'OFFLINE',
        bannerUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
        status: 'PUBLISHED',
      },
      {
        slug: 'buildspace-dsa-marathon',
        name: 'Weekend DSA & Systems Prep',
        description: 'Peer-led problem solving and backend interview prep session.',
        category: 'Career',
        date: new Date('2027-04-12T16:00:00.000Z'),
        venue: 'https://meet.google.com/buildspace-dsa',
        mode: 'ONLINE',
        status: 'DRAFT',
      },
      {
        slug: 'buildspace-freshers-kickoff-2026',
        name: 'Freshers Tech Kickoff 2026',
        description: 'Orientation and project showcase for incoming engineering students.',
        category: 'Community',
        date: new Date('2026-10-20T10:00:00.000Z'),
        venue: 'RVCE Auditorium, Bengaluru',
        mode: 'OFFLINE',
        status: 'CLOSED',
        regEndDate: new Date('2026-10-18T23:59:59.000Z'),
      },
    ],
  });

  // Account 3: 7 events
  await seedOrgWithEvents({
    name: 'IndieHackers India',
    email: 'events@indiehackers.in',
    phone: '+91 97654 32109',
    passwordHash: await bcrypt.hash('IndieHackers@123', 10),
    description: 'Bootstrapped founders, makers, and indie product builders across India.',
    eventsData: [
      {
        slug: 'indie-founders-meetup-mumbai',
        name: 'Indie Founders Meetup — Mumbai',
        description: 'Casual founder roundtable on distribution, pricing, and shipping fast.',
        category: 'Founders',
        date: new Date('2027-02-12T17:30:00.000Z'),
        venue: 'WeWork BKC, Mumbai',
        mode: 'OFFLINE',
        bannerUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
        status: 'PUBLISHED',
      },
      {
        slug: 'indie-saas-playbook-2027',
        name: 'Micro-SaaS Launch Playbook',
        description: 'Zero-to-first-100-users breakdown by bootstrapped SaaS makers.',
        category: 'SaaS',
        date: new Date('2027-02-25T19:00:00.000Z'),
        venue: 'https://meet.google.com/indie-saas',
        mode: 'ONLINE',
        status: 'PUBLISHED',
      },
      {
        slug: 'indie-devtools-show',
        name: 'DevTools Makers Showcase',
        description: 'Live demos of developer tools, CLIs, and APIs built in India.',
        category: 'Technology',
        date: new Date('2027-03-19T18:00:00.000Z'),
        venue: 'The Guild, Pune',
        mode: 'OFFLINE',
        status: 'PUBLISHED',
      },
      {
        slug: 'indie-growth-office-hours',
        name: 'SEO & Product Growth Office Hours',
        description: 'Interactive teardown of landing pages and onboarding funnels.',
        category: 'Marketing',
        date: new Date('2027-04-02T18:30:00.000Z'),
        venue: 'https://zoom.us/j/indie-growth',
        mode: 'ONLINE',
        status: 'PUBLISHED',
      },
      {
        slug: 'indie-delhi-coffee-chat',
        name: 'Delhi NCR Maker Coffee Chat',
        description: 'Morning coffee & product feedback session for NCR builders.',
        category: 'Meetup',
        date: new Date('2027-04-18T10:00:00.000Z'),
        venue: 'CyberHub, Gurugram',
        mode: 'OFFLINE',
        status: 'PUBLISHED',
      },
      {
        slug: 'indie-ai-wrappers-debate',
        name: 'Building Sustainable AI Products',
        description: 'Panel discussion on moats, UX, and unit economics for indie AI apps.',
        category: 'AI',
        date: new Date('2027-05-04T19:00:00.000Z'),
        venue: 'https://meet.google.com/indie-ai',
        mode: 'ONLINE',
        status: 'DRAFT',
      },
      {
        slug: 'indie-annual-retreat-2026',
        name: 'Indie Makers Annual Meetup 2026',
        description: 'Year-end retrospective and networking dinner.',
        category: 'Community',
        date: new Date('2026-11-28T18:00:00.000Z'),
        venue: 'Goa Startup Hub, Panaji',
        mode: 'OFFLINE',
        status: 'CLOSED',
        regEndDate: new Date('2026-11-25T23:59:59.000Z'),
      },
    ],
  });

  console.log('Database reset & seeded: 1 Admin, 3 Organizations (4 + 5 + 7 = 16 events), and sample Guest/Student/Member registrations.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
