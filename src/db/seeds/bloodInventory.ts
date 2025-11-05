import connectDB from '@/db/mongodb';
import { BloodInventory } from '@/db/models';

async function main() {
    await connectDB();
    
    const sampleBloodInventory = [
        // O+ units (3500ml total) - Most common
        {
            bloodType: 'O+',
            quantityMl: 450,
            collectionDate: '2024-11-15',
            expiryDate: '2024-12-27',
            status: 'available',
        },
        {
            bloodType: 'O+',
            quantityMl: 500,
            collectionDate: '2024-11-20',
            expiryDate: '2025-01-01',
            status: 'available',
        },
        {
            bloodType: 'O+',
            quantityMl: 450,
            collectionDate: '2024-11-25',
            expiryDate: '2025-01-06',
            status: 'available',
        },
        {
            bloodType: 'O+',
            quantityMl: 400,
            collectionDate: '2024-12-01',
            expiryDate: '2025-01-12',
            status: 'available',
        },
        {
            bloodType: 'O+',
            quantityMl: 500,
            collectionDate: '2024-12-05',
            expiryDate: '2025-01-16',
            status: 'reserved',
        },
        {
            bloodType: 'O+',
            quantityMl: 450,
            collectionDate: '2024-12-08',
            expiryDate: '2025-01-19',
            status: 'available',
        },
        {
            bloodType: 'O+',
            quantityMl: 350,
            collectionDate: '2024-10-20',
            expiryDate: '2024-12-01',
            status: 'used',
        },
        {
            bloodType: 'O+',
            quantityMl: 400,
            collectionDate: '2024-12-10',
            expiryDate: '2025-01-21',
            status: 'available',
        },

        // O- units (1000ml total) - Universal donor, rare
        {
            bloodType: 'O-',
            quantityMl: 450,
            collectionDate: '2024-11-18',
            expiryDate: '2024-12-30',
            status: 'available',
        },
        {
            bloodType: 'O-',
            quantityMl: 350,
            collectionDate: '2024-12-03',
            expiryDate: '2025-01-14',
            status: 'reserved',
        },
        {
            bloodType: 'O-',
            quantityMl: 200,
            collectionDate: '2024-10-15',
            expiryDate: '2024-11-26',
            status: 'expired',
        },

        // A+ units (2500ml total) - Common
        {
            bloodType: 'A+',
            quantityMl: 500,
            collectionDate: '2024-11-22',
            expiryDate: '2025-01-03',
            status: 'available',
        },
        {
            bloodType: 'A+',
            quantityMl: 450,
            collectionDate: '2024-11-28',
            expiryDate: '2025-01-09',
            status: 'available',
        },
        {
            bloodType: 'A+',
            quantityMl: 400,
            collectionDate: '2024-12-04',
            expiryDate: '2025-01-15',
            status: 'available',
        },
        {
            bloodType: 'A+',
            quantityMl: 450,
            collectionDate: '2024-12-07',
            expiryDate: '2025-01-18',
            status: 'reserved',
        },
        {
            bloodType: 'A+',
            quantityMl: 350,
            collectionDate: '2024-11-05',
            expiryDate: '2024-12-17',
            status: 'available',
        },
        {
            bloodType: 'A+',
            quantityMl: 350,
            collectionDate: '2024-10-25',
            expiryDate: '2024-12-06',
            status: 'used',
        },

        // A- units (1200ml total) - Less common
        {
            bloodType: 'A-',
            quantityMl: 400,
            collectionDate: '2024-11-20',
            expiryDate: '2025-01-01',
            status: 'available',
        },
        {
            bloodType: 'A-',
            quantityMl: 450,
            collectionDate: '2024-12-02',
            expiryDate: '2025-01-13',
            status: 'available',
        },
        {
            bloodType: 'A-',
            quantityMl: 350,
            collectionDate: '2024-12-09',
            expiryDate: '2025-01-20',
            status: 'available',
        },

        // B+ units (2800ml total) - Common
        {
            bloodType: 'B+',
            quantityMl: 500,
            collectionDate: '2024-11-17',
            expiryDate: '2024-12-29',
            status: 'available',
        },
        {
            bloodType: 'B+',
            quantityMl: 450,
            collectionDate: '2024-11-24',
            expiryDate: '2025-01-05',
            status: 'available',
        },
        {
            bloodType: 'B+',
            quantityMl: 500,
            collectionDate: '2024-11-30',
            expiryDate: '2025-01-11',
            status: 'available',
        },
        {
            bloodType: 'B+',
            quantityMl: 450,
            collectionDate: '2024-12-06',
            expiryDate: '2025-01-17',
            status: 'available',
        },
        {
            bloodType: 'B+',
            quantityMl: 400,
            collectionDate: '2024-12-10',
            expiryDate: '2025-01-21',
            status: 'reserved',
        },
        {
            bloodType: 'B+',
            quantityMl: 500,
            collectionDate: '2024-11-08',
            expiryDate: '2024-12-20',
            status: 'available',
        },

        // B- units (800ml total) - Rare
        {
            bloodType: 'B-',
            quantityMl: 400,
            collectionDate: '2024-11-25',
            expiryDate: '2025-01-06',
            status: 'available',
        },
        {
            bloodType: 'B-',
            quantityMl: 400,
            collectionDate: '2024-12-05',
            expiryDate: '2025-01-16',
            status: 'available',
        },

        // AB+ units (1500ml total) - Universal recipient
        {
            bloodType: 'AB+',
            quantityMl: 500,
            collectionDate: '2024-11-19',
            expiryDate: '2024-12-31',
            status: 'available',
        },
        {
            bloodType: 'AB+',
            quantityMl: 450,
            collectionDate: '2024-11-27',
            expiryDate: '2025-01-08',
            status: 'available',
        },
        {
            bloodType: 'AB+',
            quantityMl: 350,
            collectionDate: '2024-12-03',
            expiryDate: '2025-01-14',
            status: 'reserved',
        },
        {
            bloodType: 'AB+',
            quantityMl: 200,
            collectionDate: '2024-10-18',
            expiryDate: '2024-11-29',
            status: 'expired',
        },

        // AB- units (600ml total) - Rarest
        {
            bloodType: 'AB-',
            quantityMl: 300,
            collectionDate: '2024-11-21',
            expiryDate: '2025-01-02',
            status: 'available',
        },
        {
            bloodType: 'AB-',
            quantityMl: 300,
            collectionDate: '2024-12-01',
            expiryDate: '2025-01-12',
            status: 'available',
        },

        // Additional units expiring soon (within 7 days) for alerts
        {
            bloodType: 'O+',
            quantityMl: 450,
            collectionDate: '2024-10-30',
            expiryDate: '2024-12-11',
            status: 'available',
        },
        {
            bloodType: 'A+',
            quantityMl: 350,
            collectionDate: '2024-11-01',
            expiryDate: '2024-12-13',
            status: 'available',
        },
        {
            bloodType: 'B+',
            quantityMl: 400,
            collectionDate: '2024-11-02',
            expiryDate: '2024-12-14',
            status: 'available',
        },
    ];

    // Clear existing data
    await BloodInventory.deleteMany({});
    
    // Insert new data
    await BloodInventory.insertMany(sampleBloodInventory);
    
    console.log('✅ Blood inventory seeder completed successfully');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Seeder failed:', error);
        process.exit(1);
    });