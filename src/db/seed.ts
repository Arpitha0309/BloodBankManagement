import connectDB from './mongodb';

export async function seedDatabase() {
  console.log('🌱 Database seeding...');
  console.log('Run individual seed files:');
  console.log('  - npm run seed:donors');
  console.log('  - npm run seed:inventory');
  console.log('  - npm run seed:donations');
  console.log('  - npm run seed:requests');
  return { success: true, message: 'Seed files should be run individually' };
}

// Run seed if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding info displayed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}