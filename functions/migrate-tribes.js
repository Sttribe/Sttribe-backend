import admin from 'firebase-admin';

// Initialize Firebase Admin (reuse existing config)
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

async function migrateTribeMemberIds() {
  console.log('Starting tribe memberIds migration...');
  
  try {
    // Get all tribes
    const tribesSnapshot = await db.collection('tribes').get();
    console.log(`Found ${tribesSnapshot.docs.length} tribes to process`);
    
    for (const tribeDoc of tribesSnapshot.docs) {
      const tribeData = tribeDoc.data();
      const tribeId = tribeDoc.id;
      
      console.log(`\nProcessing tribe: ${tribeId} (${tribeData.name || 'Unnamed'})`);
      
      // Check if memberIds already exists
      if (tribeData.memberIds && Array.isArray(tribeData.memberIds)) {
        console.log(`  Tribe ${tribeId} already has memberIds: ${tribeData.memberIds}`);
        continue;
      }
      
      // Get all members for this tribe
      const membersSnapshot = await db.collection('tribeMembers')
        .where('tribeId', '==', tribeId)
        .get();
      
      const memberIds = membersSnapshot.docs.map(doc => doc.data().userId);
      console.log(`  Found ${memberIds.length} members: ${memberIds}`);
      
      // Update tribe with memberIds array
      await db.collection('tribes').doc(tribeId).update({
        memberIds: memberIds,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log(`  ✓ Updated tribe ${tribeId} with memberIds`);
    }
    
    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

// Run migration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateTribeMemberIds()
    .then(() => {
      console.log('Migration finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { migrateTribeMemberIds };