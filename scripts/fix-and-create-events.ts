import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapping des photographes
const photographerMapping: Record<string, { id: string; name: string }> = {
  'staff-1': { id: 'staff-1', name: 'Nina Paterson' },
  'staff-2': { id: 'staff-2', name: 'Sigrid Johansson' },
  'staff-3': { id: 'staff-3', name: 'Yang Mao' },
  'staff-4': { id: 'staff-4', name: 'Marco Bellini' },
  'staff-5': { id: 'staff-5', name: 'Hans Müller' },
  'staff-6': { id: 'staff-6', name: 'Carmen García' },
  'staff-7': { id: 'staff-7', name: 'Piotr Kowalski' },
  'staff-8': { id: 'staff-8', name: 'Amélie Dubois' },
};

// Studios pour les événements vidéo
const videoRooms = [
  { id: 'tv-studio-1', name: 'TV Studio 1' },
  { id: 'tv-studio-2', name: 'TV Studio 2' },
  { id: 'radio-studio', name: 'Radio Studio' },
  { id: 'ec-av', name: 'EC AV Production' },
];

function generateEventId(): string {
  return 'evt-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function formatDateTime(date: Date): string {
  return date.toISOString().slice(0, 16);
}

// Événements photo réalistes pour la Commission Européenne
const photoEventTemplates = [
  { title: 'Interview Commissioner Vestager - Digital Markets Act', duration: 2 },
  { title: 'Press Conference - Green Deal Progress Report', duration: 1.5 },
  { title: 'Commissioner Breton - European Chips Act Announcement', duration: 2 },
  { title: 'Portrait Session - New Commissioner Appointment', duration: 1 },
  { title: 'EU-Africa Summit - Bilateral Meeting Coverage', duration: 3 },
  { title: 'Climate Action Event - Commissioner Timmermans', duration: 2 },
  { title: 'Digital Europe Programme Launch - Photo Coverage', duration: 2.5 },
  { title: 'Commissioner Dombrovskis - Economic Forecast Presentation', duration: 1.5 },
  { title: 'European Parliament Plenary - Photo Documentation', duration: 4 },
  { title: 'Youth Climate Forum - Commissioner Photo Opportunity', duration: 2 },
  { title: 'EU-China Trade Dialogue - Press Coverage', duration: 2 },
  { title: 'Commissioner Johansson - Migration Pact Signing', duration: 1.5 },
  { title: 'Innovation Summit - Technology Showcase Photos', duration: 3 },
  { title: 'Commissioner Wojciechowski - Agriculture Policy Update', duration: 2 },
  { title: 'European Council Meeting - Arrival Photos', duration: 1 },
  { title: 'Commissioner Simson - Energy Security Briefing', duration: 2 },
  { title: 'Digital Skills Initiative - Launch Event Coverage', duration: 2.5 },
  { title: 'Commissioner Reynders - Justice Reform Announcement', duration: 1.5 },
  { title: 'EU-UK Partnership Council - Photo Documentation', duration: 2 },
  { title: 'Commissioner Kyriakides - Health Union Progress Report', duration: 2 },
];

// Événements vidéo réalistes
const videoEventTemplates = [
  { title: 'Live Stream - Commissioner Vestager Press Conference', duration: 2 },
  { title: 'Video Interview - Green Deal Implementation', duration: 1.5 },
  { title: 'Studio Recording - Weekly EU Update Show', duration: 3 },
  { title: 'Live Broadcast - European Parliament Debate', duration: 4 },
  { title: 'Video Production - Digital Europe Campaign', duration: 2.5 },
  { title: 'Studio Interview - Commissioner on Climate Action', duration: 2 },
  { title: 'Live Event - EU-Africa Summit Opening', duration: 3 },
  { title: 'Video Recording - Commissioner Statement on Economy', duration: 1 },
  { title: 'Studio Production - European Values Documentary', duration: 4 },
  { title: 'Live Stream - Youth Dialogue with Commissioners', duration: 2.5 },
  { title: 'Video Interview - Innovation and Research Policy', duration: 2 },
  { title: 'Studio Recording - EU News Bulletin', duration: 1.5 },
  { title: 'Live Broadcast - Trade Agreement Signing Ceremony', duration: 2 },
  { title: 'Video Production - Migration Policy Explainer', duration: 3 },
  { title: 'Studio Interview - Agriculture Commissioner Q&A', duration: 2 },
  { title: 'Live Stream - Energy Security Forum', duration: 3 },
  { title: 'Video Recording - Digital Skills Campaign', duration: 2.5 },
  { title: 'Studio Production - Justice Reform Series', duration: 2 },
  { title: 'Live Event - Partnership Council Meeting', duration: 2.5 },
  { title: 'Video Interview - Health Union Progress', duration: 1.5 },
];

async function fixAndCreateEvents() {
  console.log('🔧 Correction et création d\'événements...\n');
  
  try {
    // 1. Récupérer les événements existants
    const { data: kvData, error: fetchError } = await supabase
      .from('kv_store')
      .select('*')
      .eq('key', 'events')
      .single();
    
    if (fetchError) {
      console.error('❌ Erreur:', fetchError);
      return;
    }
    
    let events = Array.isArray(kvData.value) ? kvData.value : [];
    console.log(`📊 ${events.length} événements existants trouvés\n`);
    
    // 2. Corriger les événements photo existants
    console.log('🔧 Correction des assignations de photographes...');
    let fixedCount = 0;
    events = events.map((event: any) => {
      if (event.eventType === 'photo' && event.resourceId && photographerMapping[event.resourceId]) {
        const photographer = photographerMapping[event.resourceId];
        
        // Vérifier si le photographe est déjà assigné correctement
        const hasCorrectAssignment = event.staffAssignments?.some(
          (assignment: any) => assignment.staffId === photographer.id
        );
        
        if (!hasCorrectAssignment) {
          fixedCount++;
          console.log(`  ✓ ${event.title || event.id} → ${photographer.name}`);
          
          return {
            ...event,
            staffAssignments: [
              {
                staffId: photographer.id,
                staffName: photographer.name,
                roleId: 'role-1',
                roleName: 'Photographer',
                isMain: true,
                startAt: event.startAt,
                endAt: event.endAt,
                isTimeSubmitted: false
              }
            ]
          };
        }
      }
      return event;
    });
    
    console.log(`✅ ${fixedCount} événements corrigés\n`);
    
    // 3. Créer de nouveaux événements
    const today = new Date('2026-01-09T00:00:00'); // 9 janvier 2026
    const newEvents: any[] = [];
    
    // Semaine passée (2-8 janvier)
    console.log('📅 Création d\'événements pour la semaine passée (2-8 janvier)...');
    for (let i = 0; i < 10; i++) {
      const template = photoEventTemplates[i];
      const dayOffset = Math.floor(i / 2); // 2 événements par jour
      const eventDate = new Date(today);
      eventDate.setDate(eventDate.getDate() - 7 + dayOffset);
      eventDate.setHours(9 + (i % 2) * 4, 0, 0, 0);
      
      const photographerId = `staff-${(i % 8) + 1}`;
      const photographer = photographerMapping[photographerId];
      
      const startDate = new Date(eventDate);
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + template.duration);
      
      newEvents.push({
        id: generateEventId(),
        code: `PHOTO-${String(events.length + newEvents.length + 1).padStart(4, '0')}`,
        eventType: 'photo',
        status: 'confirmed',
        title: template.title,
        startAt: formatDateTime(startDate),
        endAt: formatDateTime(endDate),
        resourceId: photographerId,
        staffAssignments: [{
          staffId: photographer.id,
          staffName: photographer.name,
          roleId: 'role-1',
          roleName: 'Photographer',
          isMain: true,
          startAt: formatDateTime(startDate),
          endAt: formatDateTime(endDate),
          isTimeSubmitted: false
        }]
      });
    }
    
    // Cette semaine (9-15 janvier)
    console.log('📅 Création d\'événements pour cette semaine (9-15 janvier)...');
    for (let i = 10; i < 20; i++) {
      const template = photoEventTemplates[i];
      const dayOffset = Math.floor((i - 10) / 2);
      const eventDate = new Date(today);
      eventDate.setDate(eventDate.getDate() + dayOffset);
      eventDate.setHours(9 + (i % 2) * 4, 0, 0, 0);
      
      const photographerId = `staff-${(i % 8) + 1}`;
      const photographer = photographerMapping[photographerId];
      
      const startDate = new Date(eventDate);
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + template.duration);
      
      newEvents.push({
        id: generateEventId(),
        code: `PHOTO-${String(events.length + newEvents.length + 1).padStart(4, '0')}`,
        eventType: 'photo',
        status: 'confirmed',
        title: template.title,
        startAt: formatDateTime(startDate),
        endAt: formatDateTime(endDate),
        resourceId: photographerId,
        staffAssignments: [{
          staffId: photographer.id,
          staffName: photographer.name,
          roleId: 'role-1',
          roleName: 'Photographer',
          isMain: true,
          startAt: formatDateTime(startDate),
          endAt: formatDateTime(endDate),
          isTimeSubmitted: false
        }]
      });
    }
    
    console.log(`✅ ${newEvents.length} événements photo créés\n`);
    
    // Événements vidéo - semaine passée
    console.log('📹 Création d\'événements vidéo pour la semaine passée...');
    for (let i = 0; i < 10; i++) {
      const template = videoEventTemplates[i];
      const dayOffset = Math.floor(i / 2);
      const eventDate = new Date(today);
      eventDate.setDate(eventDate.getDate() - 7 + dayOffset);
      eventDate.setHours(10 + (i % 2) * 3, 0, 0, 0);
      
      const room = videoRooms[i % videoRooms.length];
      
      const startDate = new Date(eventDate);
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + template.duration);
      
      newEvents.push({
        id: generateEventId(),
        code: `VIDEO-${String(events.length + newEvents.length + 1).padStart(4, '0')}`,
        eventType: 'video',
        status: 'confirmed',
        title: template.title,
        startAt: formatDateTime(startDate),
        endAt: formatDateTime(endDate),
        resourceId: room.id,
        room: { id: room.id, name: room.name }
      });
    }
    
    // Événements vidéo - cette semaine
    console.log('📹 Création d\'événements vidéo pour cette semaine...');
    for (let i = 10; i < 20; i++) {
      const template = videoEventTemplates[i];
      const dayOffset = Math.floor((i - 10) / 2);
      const eventDate = new Date(today);
      eventDate.setDate(eventDate.getDate() + dayOffset);
      eventDate.setHours(10 + (i % 2) * 3, 0, 0, 0);
      
      const room = videoRooms[i % videoRooms.length];
      
      const startDate = new Date(eventDate);
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + template.duration);
      
      newEvents.push({
        id: generateEventId(),
        code: `VIDEO-${String(events.length + newEvents.length + 1).padStart(4, '0')}`,
        eventType: 'video',
        status: 'confirmed',
        title: template.title,
        startAt: formatDateTime(startDate),
        endAt: formatDateTime(endDate),
        resourceId: room.id,
        room: { id: room.id, name: room.name }
      });
    }
    
    console.log(`✅ ${newEvents.filter(e => e.eventType === 'video').length} événements vidéo créés\n`);
    
    // 4. Sauvegarder tous les événements
    const allEvents = [...events, ...newEvents];
    console.log(`💾 Sauvegarde de ${allEvents.length} événements au total...`);
    
    const { error: updateError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'events',
        value: allEvents
      }, {
        onConflict: 'key'
      });
    
    if (updateError) {
      console.error('❌ Erreur:', updateError);
      return;
    }
    
    console.log('\n✅ Terminé avec succès !');
    console.log(`   ${fixedCount} événements corrigés`);
    console.log(`   ${newEvents.filter(e => e.eventType === 'photo').length} nouveaux événements photo`);
    console.log(`   ${newEvents.filter(e => e.eventType === 'video').length} nouveaux événements vidéo`);
    console.log(`   Total: ${allEvents.length} événements`);
    console.log('\n🔄 Rafraîchis le calendrier pour voir les changements !');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

fixAndCreateEvents();
