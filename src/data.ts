// Updated mock data aligned with the refactored PostgreSQL schema
// Types imported from the new types.ts definitions
import { Organization, Opportunity, Volunteer, Application, ActivityLog, Conversation, Message as ChatMessage } from './types';

// Organizations (formerly NGOs)
export const INITIAL_ORGANIZATIONS: Organization[] = [
  {
    organization_id: 'org-redcross',
    name: 'Red Cross Rwanda',
    logo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=120&h=120',
    description: 'Providing disaster relief, health campaigns, and ambulance first-responder capabilities across Rwanda.',
    mission: 'To suppress human suffering and safeguard life through targeted community response networks.',
    email: 'contact@redcross.org.rw',
    phone: '+250 788 123 456',
    location: 'Kigali, Rwanda',
    website: 'https://redcross.org.rw',
    socials: { facebook: 'redcrossrw', linkedin: 'redcross-rwanda', twitter: 'RedCrossRw' },
    verified: true,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    organization_id: 'org-green',
    name: 'Green Environment Rwanda',
    logo: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=120&h=120',
    description: 'National tree planting, landscape restoration, and environment-protection education cells.',
    mission: 'To foster sustainable green forestry and carbon-neutral ecosystems.',
    email: 'info@greenrwanda.org',
    phone: '+250 788 987 654',
    location: 'Musanze, Rwanda',
    website: 'https://greenrwanda.org',
    socials: { facebook: 'greenrw', linkedin: 'green-rw', twitter: 'GreenRw' },
    verified: true,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Volunteers
export const INITIAL_VOLUNTEERS: Volunteer[] = [
  {
    volunteer_id: 'vol-john',
    user_id: 'user-john',
    auth_uid: 'auth-john',
    email: 'john.doe@volunteer.org',
    role: 'volunteer',
    organization_id: undefined,
    name: 'John Doe',
    phone: '+250 783 555 111',
    location: 'Kigali, Rwanda',
    availability: 'Weekends & weekday evenings',
    status: 'active',
    photo: '',
    documents: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    volunteer_id: 'vol-alice',
    user_id: 'user-alice',
    auth_uid: 'auth-alice',
    email: 'alice.u@volunteer.org',
    role: 'volunteer',
    organization_id: undefined,
    name: 'Alice Umutoni',
    phone: '+250 785 222 333',
    location: 'Rubavu, Rwanda',
    availability: 'Flexible weekdays',
    status: 'active',
    photo: '',
    documents: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Opportunities
export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    opportunity_id: 'opp-disaster',
    title: 'Mobile Health Clinic First Aider',
    organization_id: 'org-redcross',
    ngoName: 'Red Cross Rwanda',
    ngoLogo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=120&h=120',
    applicantsCount: 0,
    category_id: undefined,
    description: 'Assist paramedical professionals in transporting equipment, taking basic vitals, and administering first aid during emergency regional operations.',
    requirements: ['Basic first-aid training required', 'Must be able to walk up to 5km', 'Positive, supportive attitude'],
    location: 'Kigali, Rwanda',
    opportunity_type: 'weekend',
    positions: 8,
    start_date: '2026-07-10',
    deadline: '2026-06-30',
    status: 'active',
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    opportunity_id: 'opp-forestry',
    title: 'Musanze Agroforestry Planting Coordinator',
    organization_id: 'org-green',
    ngoName: 'Green Environment Rwanda',
    ngoLogo: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=120&h=120',
    applicantsCount: 0,
    category_id: undefined,
    description: 'Help coordinate 20-person team planting native bamboo and fruit canopy trees around watershed conservation borders.',
    requirements: ['Previous gardening or environmental event attendance is a plus', 'Comfortable working outdoors in humid or rainy climates'],
    location: 'Musanze, Rwanda',
    opportunity_type: 'part_time',
    positions: 12,
    start_date: '2026-08-01',
    deadline: '2026-07-15',
    status: 'active',
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Applications
export const INITIAL_APPLICATIONS: Application[] = [
  {
    application_id: 'app-stale-pending',
    volunteer_id: 'vol-alice',
    opportunity_id: 'opp-disaster',
    status: 'pending',
    apply_date: '2026-05-10',
    interview_date: undefined,
    updated_at: '2026-05-10',
  },
  {
    application_id: 'app-fresh-pending',
    volunteer_id: 'vol-john',
    opportunity_id: 'opp-disaster',
    status: 'pending',
    apply_date: '2026-06-08',
    interview_date: undefined,
    updated_at: '2026-06-08',
  },
];

// Conversations (Message threads)
export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    conversation_id: 'conv-1',
    volunteer_id: 'vol-john',
    program_officer_id: 'org-redcross',
    opportunity_id: 'opp-disaster',
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    message_id: 'msg-1',
    conversation_id: 'conv-1',
    sender_id: 'org-redcross',
    receiver_id: 'vol-john',
    content: 'Hi John, thanks for your health coordinator submittal. Could you send over details on your CPR expiry date?',
    read_status: 'unread',
    sent_at: new Date().toISOString(),
  },
  {
    message_id: 'msg-2',
    conversation_id: 'conv-1',
    sender_id: 'vol-john',
    receiver_id: 'org-redcross',
    content: 'Sure! My certification is active through November 2027.',
    read_status: 'unread',
    sent_at: new Date().toISOString(),
  },
];

// Activity logs
export const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    activity_id: 'act-1',
    user_id: 'org-redcross',
    action: 'opportunity_created',
    entity: 'opportunity',
    entity_id: 'opp-disaster',
    ip_address: undefined,
    created_at: new Date().toISOString(),
  },
];
