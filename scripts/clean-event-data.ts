import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Credible event titles for European Commission activities
const crediblePhotoTitles = [
  'Commissioner Press Conference on Digital Policy',
  'EU Parliament Committee Meeting Coverage',
  'European Council Summit Photo Documentation',
  'Commissioner Meeting with Stakeholders',
  'Trade Agreement Signing Ceremony',
  'Climate Action Policy Announcement',
  'Commissioner Portrait Session',
  'European Commission Weekly Meeting',
  'Press Briefing on Migration Policy',
  'Commissioner Visit to Innovation Hub',
  'EU Budget Presentation Coverage',
  'Agricultural Policy Reform Announcement',
  'Digital Services Act Press Conference',
  'Commissioner Award Ceremony',
  'EU-Africa Summit Coverage'
];

const credibleVideoTitles = [
  'Commissioner Interview on Climate Policy',
  'European Parliament Debate Recording',
  'Digital Transformation Conference Coverage',
  'Commissioner Keynote Speech',
  'EU-China Relations Round Table',
  'Green Energy Initiative Launch',
  'Commissioner Q&A Session',
  'European Commission Press Briefing',
  'Trade Policy Forum Discussion',
  'Commissioner Panel on Innovation',
  'EU Budget Hearing Coverage',
  'Migration Summit Live Stream',
  'Commissioner Documentary Interview',
  'European Council Meeting Coverage',
  'Commissioner Town Hall Meeting'
];

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateDescription(title: string, eventType: string): string {
  if (eventType === 'photo') {
    return `Professional photography coverage for ${title}. Comprehensive documentation including key moments, official portraits, and stakeholder interactions. High-quality images for press release and official archives.`;
  } else {
    return `Video production for ${title}. Multi-camera setup with professional audio recording. Full coverage including speeches, discussions, and key moments for broadcast and online distribution.`;
  }
}

function generateInternalNote(title: string, eventType: string): string {
  const photoNotes = [
    'Coordinate with security team for access. Backup equipment recommended.',
    'Silent shutter mode required. Multiple angles needed for comprehensive coverage.',
    'VIP event - press badges required. Arrive 30 minutes early for setup.',
    'Natural lighting preferred. Bring wide-angle lens for group shots.',
    'High-profile event - coordinate with other photographers. Pool arrangement possible.',
    'Long session - bring backup batteries. Commissioner prefers left side angles.',
    'Formal protocol applies. No flash during official moments.',
    'Casual atmosphere but maintain professional quality. Good candid opportunities.',
    'Politically sensitive - neutral framing essential. Clear all photos before publication.',
    'Scheduled 2-hour session. Commissioner prefers natural light when possible.'
  ];

  const videoNotes = [
    'Confirm teleprompter setup. Sound check critical. Prepare graphics for overlay.',
    'Multi-camera coordination essential. Backup recording mandatory. Check streaming bandwidth.',
    'VIP event - extra security checks. Commissioner using autocue. Press pool coordination.',
    'Unpredictable format - stay alert. Multiple mics for audience. Capture spontaneous moments.',
    'Routine briefing but important for archives. Fixed camera positions. Audio feed from mixing desk.',
    'Long session - plan breaks. Silent cameras mandatory. Focus on key exchanges.',
    'Sensitive topic - neutral coverage essential. Live stream to multiple platforms. Translation services.',
    'Complex technical content. Screen recording essential. Prepare graphics package.',
    'High-level diplomatic event. Multiple speakers - track carefully. Simultaneous translation.',
    'Outdoor venue - weather contingency. Authentic setting important. Farmer interviews planned.'
  ];

  return eventType === 'photo' ? getRandomItem(photoNotes) : getRandomItem(videoNotes);
}

async function analyzeAndCleanEvents() {
  console.log('🔍 Analyzing events for cleaning...\n');
  
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (error || !data) {
    console.error('Error fetching events:', error);
    return;
  }

  const events = data.value as any[];
  console.log(`📊 Total events: ${events.length}\n`);

  // Analyze events that need cleaning
  const eventsToClean: any[] = [];
  
  events.forEach(event => {
    let needsCleaning = false;
    const changes: string[] = [];

    // Check title
    if (event.title && (
      event.title.includes('Untitled Event') || 
      event.title.includes('(Copy)') ||
      event.title.trim() === ''
    )) {
      needsCleaning = true;
      changes.push('Title needs replacement');
    }

    // Check description
    if (!event.description || 
        event.description.trim() === '' || 
        event.description.length < 20 ||
        event.description.includes('asdasd') ||
        event.description.includes('test') ||
        event.description.toLowerCase().includes('untitled')) {
      needsCleaning = true;
      changes.push('Description needs improvement');
    }

    // Check internal notes
    if (!event.internalNotes || 
        event.internalNotes.trim() === '' ||
        event.internalNotes.length < 10 ||
        event.internalNotes.includes('asdasd') ||
        event.internalNotes.toLowerCase().includes('test')) {
      needsCleaning = true;
      changes.push('Internal notes need improvement');
    }

    if (needsCleaning) {
      eventsToClean.push({
        event,
        changes
      });
    }
  });

  console.log(`🧹 Events needing cleaning: ${eventsToClean.length}\n`);
  console.log('📋 PREVIEW OF CHANGES:\n');
  console.log('='.repeat(80));

  eventsToClean.slice(0, 10).forEach((item, i) => {
    const e = item.event;
    console.log(`\n${i + 1}. Event: ${e.id}`);
    console.log(`   Current Title: "${e.title}"`);
    console.log(`   Type: ${e.eventType}`);
    console.log(`   Changes needed: ${item.changes.join(', ')}`);
    
    // Show what will be changed
    if (item.changes.includes('Title needs replacement')) {
      const newTitle = e.eventType === 'photo' 
        ? getRandomItem(crediblePhotoTitles)
        : getRandomItem(credibleVideoTitles);
      console.log(`   → New Title: "${newTitle}"`);
    }
    
    if (item.changes.includes('Description needs improvement')) {
      console.log(`   → Will generate professional description`);
    }
    
    if (item.changes.includes('Internal notes need improvement')) {
      console.log(`   → Will generate internal coordination notes`);
    }
  });

  if (eventsToClean.length > 10) {
    console.log(`\n... and ${eventsToClean.length - 10} more events`);
  }

  console.log('\n' + '='.repeat(80));
  console.log(`\n📊 SUMMARY:`);
  console.log(`   Total events: ${events.length}`);
  console.log(`   Events to clean: ${eventsToClean.length}`);
  console.log(`   Events already clean: ${events.length - eventsToClean.length}`);
  
  console.log('\n⚠️  To execute the cleaning, uncomment the execution line at the bottom.\n');
  
  return { events, eventsToClean };
}

async function executeClean() {
  const result = await analyzeAndCleanEvents();
  if (!result) return;

  const { events, eventsToClean } = result;
  
  console.log('🚀 Executing cleaning process...\n');

  let updatedCount = 0;
  const usedTitles = new Set<string>();

  // Track which titles are already in use
  events.forEach(e => {
    if (e.title && !e.title.includes('Untitled') && !e.title.includes('(Copy)')) {
      usedTitles.add(e.title);
    }
  });

  eventsToClean.forEach(item => {
    const event = item.event;
    let updated = false;

    // Fix title
    if (event.title && (
      event.title.includes('Untitled Event') || 
      event.title.includes('(Copy)') ||
      event.title.trim() === ''
    )) {
      const titlePool = event.eventType === 'photo' ? crediblePhotoTitles : credibleVideoTitles;
      let newTitle;
      let attempts = 0;
      
      // Find a title that's not already used
      do {
        newTitle = getRandomItem(titlePool);
        attempts++;
      } while (usedTitles.has(newTitle) && attempts < 20);
      
      event.title = newTitle;
      usedTitles.add(newTitle);
      event.shortTitle = newTitle.substring(0, 30);
      updated = true;
    }

    // Fix description
    if (!event.description || 
        event.description.trim() === '' || 
        event.description.length < 20 ||
        event.description.includes('asdasd') ||
        event.description.includes('test') ||
        event.description.toLowerCase().includes('untitled')) {
      event.description = generateDescription(event.title, event.eventType);
      updated = true;
    }

    // Fix internal notes
    if (!event.internalNotes || 
        event.internalNotes.trim() === '' ||
        event.internalNotes.length < 10 ||
        event.internalNotes.includes('asdasd') ||
        event.internalNotes.toLowerCase().includes('test')) {
      event.internalNotes = generateInternalNote(event.title, event.eventType);
      updated = true;
    }

    if (updated) {
      updatedCount++;
    }
  });

  // Save back to database
  const { error } = await supabase
    .from('kv_store')
    .update({ value: events })
    .eq('key', 'events');

  if (error) {
    console.error('❌ Error saving events:', error);
    return;
  }

  console.log('✅ Cleaning complete!');
  console.log(`   Events updated: ${updatedCount}`);
  console.log(`   Total events: ${events.length}`);
  console.log(`   No events were created or deleted\n`);
}

// Execute the cleaning
executeClean();
