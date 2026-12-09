const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const orgPasswordHash = await bcrypt.hash('CraftLabs@123', 10);

  await prisma.adminUser.upsert({
    where: { email: 'admin@eventcraft.dev' },
    update: {},
    create: {
      name: 'Platform Admin',
      email: 'admin@eventcraft.dev',
      passwordHash: adminPasswordHash,
    },
  });

  const org = await prisma.organization.upsert({
    where: { email: 'org@craftlabs.in' },
    update: {},
    create: {
      name: 'CraftLabs Tech Community',
      email: 'org@craftlabs.in',
      phone: '+91 98450 12345',
      passwordHash: orgPasswordHash,
      description:
        'Bengaluru-based developer collective hosting hands-on AI, cloud, and product engineering summits across India.',
      isActive: true,
    },
  });

  const eventDate = new Date('2027-02-20T09:30:00.000Z');
  const regStartDate = new Date('2026-12-01T00:00:00.000Z');
  const regEndDate = new Date('2027-02-18T23:59:59.000Z');

  const landingConfig = {
    templateId: 'modern-summit',
    theme: {
      primaryColor: '#0F172A',
      accentColor: '#EA580C',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: {
      heading: 'BuildWithAI Summit 2027 — Bengaluru',
      subheading:
        'A full-day gathering of engineers, founders, and researchers building production AI systems.',
      highlights: [
        '12+ practical engineering talks & live demos',
        'Dedicated student & indie builder tracks',
        'Networking lunch & open-source showcase',
      ],
    },
    sections: [
      {
        id: 'sec-about',
        type: 'about',
        title: 'About the Event',
        enabled: true,
        data: {
          content:
            'BuildWithAI Summit brings together 300+ builders in Bengaluru for deep technical sessions on LLM evaluation, agent workflows, retrieval architecture, and real-world deployment lessons.',
        },
      },
      {
        id: 'sec-schedule',
        type: 'schedule',
        title: 'Event Schedule',
        enabled: true,
        data: {
          items: [
            {
              time: '09:30 AM',
              title: 'Check-in & Morning Chai',
              description: 'Badge pickup and community networking at the atrium.',
            },
            {
              time: '10:30 AM',
              title: 'Keynote: Reliable AI Systems in Production',
              description: 'Lessons from scaling inference and evaluation pipelines.',
            },
            {
              time: '02:00 PM',
              title: 'Hands-on Workshop: Full-Stack AI Agents',
              description: 'Build, trace, and benchmark tool-calling workflows.',
            },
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
              role: 'Principal ML Engineer, FinStack',
              bio: 'Leads production NLP and retrieval systems for 4M+ monthly users.',
              imageUrl: '',
            },
            {
              name: 'Karthik Subramanian',
              role: 'Co-Founder, DevPulse',
              bio: 'Maintainer of open-source developer observability tools.',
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
            { name: 'CloudScale India', tier: 'Gold Sponsor', logoUrl: '', link: '' },
            { name: 'ByteForge Labs', tier: 'Community Partner', logoUrl: '', link: '' },
          ],
        },
      },
      {
        id: 'sec-venue',
        type: 'venue',
        title: 'Venue Details',
        enabled: true,
        data: {
          address: 'NIMHANS Convention Centre, Hosur Road, Bengaluru 560029',
          notes: '5 mins walk from Lalbagh Metro Station. Paid basement parking available.',
        },
      },
      {
        id: 'sec-faqs',
        type: 'faqs',
        title: 'FAQs',
        enabled: true,
        data: {
          items: [
            {
              question: 'Is this event free to attend?',
              answer: 'Yes, all passes are 100% free. Registration is required due to limited seating.',
            },
            {
              question: 'Will lunch and Wi-Fi be provided?',
              answer: 'Yes, lunch, coffee, and high-speed Wi-Fi are included for all confirmed attendees.',
            },
          ],
        },
      },
      {
        id: 'sec-contact',
        type: 'contact',
        title: 'Contact Information',
        enabled: true,
        data: {
          email: 'events@craftlabs.in',
          phone: '+91 98450 12345',
          notes: 'Reach out for group student passes or accessibility requests.',
        },
      },
    ],
  };

  const formSchema = [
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
      required: true,
      locked: false,
      placeholder: 'e.g., RVCE Bengaluru or Acme Tech',
      options: [],
      validation: { minLength: 2, maxLength: 120 },
    },
    {
      id: 'role',
      label: 'Role',
      type: 'dropdown',
      required: true,
      locked: false,
      placeholder: 'Select your role',
      options: ['Student', 'Software Engineer', 'Founder / Lead', 'Researcher'],
      validation: {},
    },
  ];

  const event = await prisma.event.upsert({
    where: { slug: 'buildwithai-summit-2027' },
    update: {},
    create: {
      organizationId: org.id,
      slug: 'buildwithai-summit-2027',
      name: 'BuildWithAI Summit 2027 — Bengaluru',
      description:
        'A full-day practitioner summit on production AI engineering, systems design, and open-source tooling.',
      category: 'Technology',
      date: eventDate,
      startTime: '09:30',
      endTime: '17:30',
      mode: 'OFFLINE',
      venue: 'NIMHANS Convention Centre, Hosur Road, Bengaluru',
      organizerDetails: 'CraftLabs Tech Community',
      contactEmail: 'events@craftlabs.in',
      contactPhone: '+91 98450 12345',
      status: 'PUBLISHED',
      maxRegistrations: 250,
      regStartDate,
      regEndDate,
      landingConfig,
      formSchema,
      ticketCategories: {
        create: [
          {
            name: 'General Pass',
            description: 'Full-day access to all talks, workshops, and lunch.',
            capacity: 150,
            sortOrder: 0,
          },
          {
            name: 'Student Pass',
            description: 'Discounted/free track for college students with valid ID.',
            capacity: 75,
            sortOrder: 1,
          },
          {
            name: 'Speaker & VIP',
            description: 'Reserved front-row seating and speaker lounge access.',
            capacity: 25,
            sortOrder: 2,
          },
        ],
      },
    },
    include: { ticketCategories: true },
  });

  const existingCount = await prisma.registration.count({
    where: { eventId: event.id },
  });

  if (existingCount === 0 && event.ticketCategories.length >= 3) {
    const [generalTier, studentTier, vipTier] = event.ticketCategories;

    const sampleAttendees = [
      {
        code: 'EC-2027-1001',
        tierId: generalTier.id,
        name: 'Rohan Deshmukh',
        email: 'rohan.deshmukh@example.in',
        phone: '+91 98201 11223',
        org: 'Flipkart',
        role: 'Software Engineer',
        daysAgo: 6,
      },
      {
        code: 'EC-2027-1002',
        tierId: studentTier.id,
        name: 'Meera Nair',
        email: 'meera.nair@example.in',
        phone: '+91 97400 22334',
        org: 'RVCE Bengaluru',
        role: 'Student',
        daysAgo: 5,
      },
      {
        code: 'EC-2027-1003',
        tierId: generalTier.id,
        name: 'Vikramaditya Joshi',
        email: 'vikram.joshi@example.in',
        phone: '+91 99001 33445',
        org: 'Razorpay',
        role: 'Software Engineer',
        daysAgo: 5,
      },
      {
        code: 'EC-2027-1004',
        tierId: vipTier.id,
        name: 'Priya Menon',
        email: 'priya.menon@example.in',
        phone: '+91 98860 44556',
        org: 'NeuralGrid Labs',
        role: 'Founder / Lead',
        daysAgo: 4,
      },
      {
        code: 'EC-2027-1005',
        tierId: studentTier.id,
        name: 'Aditya Kulkarni',
        email: 'aditya.k@example.in',
        phone: '+91 96112 55667',
        org: 'PES University',
        role: 'Student',
        daysAgo: 3,
      },
      {
        code: 'EC-2027-1006',
        tierId: generalTier.id,
        name: 'Sneha Iyer',
        email: 'sneha.iyer@example.in',
        phone: '+91 98455 66778',
        org: 'Postman',
        role: 'Software Engineer',
        daysAgo: 2,
      },
      {
        code: 'EC-2027-1007',
        tierId: studentTier.id,
        name: 'Arjun Verma',
        email: 'arjun.verma@example.in',
        phone: '+91 97310 77889',
        org: 'IIIT Bangalore',
        role: 'Researcher',
        daysAgo: 2,
      },
      {
        code: 'EC-2027-1008',
        tierId: generalTier.id,
        name: 'Divya Krishnan',
        email: 'divya.k@example.in',
        phone: '+91 99802 88990',
        org: 'Swiggy',
        role: 'Software Engineer',
        daysAgo: 1,
      },
      {
        code: 'EC-2027-1009',
        tierId: vipTier.id,
        name: 'Siddharth Gupta',
        email: 'siddharth.g@example.in',
        phone: '+91 98111 99001',
        org: 'Kalaari Tech',
        role: 'Founder / Lead',
        daysAgo: 0,
      },
    ];

    for (const attendee of sampleAttendees) {
      const createdAt = new Date(Date.now() - attendee.daysAgo * 24 * 60 * 60 * 1000);
      await prisma.registration.create({
        data: {
          registrationCode: attendee.code,
          eventId: event.id,
          ticketCategoryId: attendee.tierId,
          participantName: attendee.name,
          participantEmail: attendee.email,
          participantPhone: attendee.phone,
          responses: {
            full_name: attendee.name,
            email: attendee.email,
            phone: attendee.phone,
            organization_or_college: attendee.org,
            role: attendee.role,
          },
          createdAt,
        },
      });
    }
  }

  console.log('Seed completed: Admin, CraftLabs Org, BuildWithAI Summit 2027, and 9 registrations.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
