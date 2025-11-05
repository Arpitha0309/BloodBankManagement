import { NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donor, BloodInventory, BloodRequest } from '@/db/models';

export async function POST() {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      Donor.deleteMany({}),
      BloodInventory.deleteMany({}),
      BloodRequest.deleteMany({})
    ]);

    // Seed Donors (50 donors)
    const donors = [
      { name: 'Michael Rodriguez', email: 'michael.rodriguez@email.com', phone: '+1-555-234-5678', bloodType: 'O+', dateOfBirth: '1990-03-15', gender: 'Male', address: '1234 Elm Street, Springfield, IL 62701', lastDonationDate: '2024-01-15', totalDonations: 12, status: 'active' },
      { name: 'Sarah Johnson', email: 'sarah.johnson@email.com', phone: '+1-555-876-5432', bloodType: 'O+', dateOfBirth: '1985-07-22', gender: 'Female', address: '5678 Oak Avenue, Portland, OR 97201', lastDonationDate: '2023-11-28', totalDonations: 18, status: 'active' },
      { name: 'David Chen', email: 'david.chen@email.com', phone: '+1-555-345-6789', bloodType: 'O+', dateOfBirth: '1992-11-08', gender: 'Male', address: '2345 Pine Road, Seattle, WA 98101', lastDonationDate: '2024-02-10', totalDonations: 8, status: 'active' },
      { name: 'Jennifer Martinez', email: 'jennifer.martinez@email.com', phone: '+1-555-987-6543', bloodType: 'O+', dateOfBirth: '1988-04-30', gender: 'Female', address: '7890 Maple Drive, Austin, TX 78701', totalDonations: 0, status: 'active' },
      { name: 'Robert Thompson', email: 'robert.thompson@email.com', phone: '+1-555-456-7890', bloodType: 'O+', dateOfBirth: '1995-09-14', gender: 'Male', address: '3456 Cedar Lane, Denver, CO 80201', lastDonationDate: '2023-08-22', totalDonations: 15, status: 'active' },
      { name: 'Emily Patel', email: 'emily.patel@email.com', phone: '+1-555-567-8901', bloodType: 'O+', dateOfBirth: '1991-12-25', gender: 'Female', address: '8901 Birch Street, Boston, MA 02101', lastDonationDate: '2024-03-01', totalDonations: 22, status: 'active' },
      { name: 'Daniel Kim', email: 'daniel.kim@email.com', phone: '+1-555-012-3456', bloodType: 'O-', dateOfBirth: '1986-05-20', gender: 'Male', address: '6789 Dogwood Street, Atlanta, GA 30301', lastDonationDate: '2024-01-08', totalDonations: 25, status: 'active' },
      { name: 'Rachel Green', email: 'rachel.green@email.com', phone: '+1-555-123-4567', bloodType: 'O-', dateOfBirth: '1990-11-16', gender: 'Female', address: '2345 Magnolia Lane, Nashville, TN 37201', lastDonationDate: '2023-10-25', totalDonations: 20, status: 'active' },
      { name: 'Jessica White', email: 'jessica.white@email.com', phone: '+1-555-567-8902', bloodType: 'A+', dateOfBirth: '1991-09-05', gender: 'Female', address: '4567 Sycamore Court, Memphis, TN 38101', lastDonationDate: '2024-02-14', totalDonations: 16, status: 'active' },
      { name: 'Thomas Harris', email: 'thomas.harris@email.com', phone: '+1-555-678-9013', bloodType: 'A+', dateOfBirth: '1987-12-21', gender: 'Male', address: '9012 Chestnut Avenue, Detroit, MI 48201', lastDonationDate: '2023-11-02', totalDonations: 21, status: 'active' },
      { name: 'Michelle Davis', email: 'michelle.davis@email.com', phone: '+1-555-789-0124', bloodType: 'A+', dateOfBirth: '1993-04-17', gender: 'Female', address: '5678 Beech Street, Milwaukee, WI 53201', lastDonationDate: '2024-01-25', totalDonations: 9, status: 'active' },
      { name: 'Samantha Lewis', email: 'samantha.lewis@email.com', phone: '+1-555-789-0125', bloodType: 'A-', dateOfBirth: '1993-01-24', gender: 'Female', address: '1234 Birch Lane, Long Beach, CA 90801', lastDonationDate: '2024-03-08', totalDonations: 15, status: 'active' },
      { name: 'Eric Walker', email: 'eric.walker@email.com', phone: '+1-555-890-1236', bloodType: 'A-', dateOfBirth: '1989-12-06', gender: 'Male', address: '6789 Willow Road, Kansas City, MO 64101', lastDonationDate: '2023-11-15', totalDonations: 18, status: 'active' },
      { name: 'Tyler King', email: 'tyler.king@email.com', phone: '+1-555-234-5681', bloodType: 'B+', dateOfBirth: '1991-02-18', gender: 'Male', address: '8901 Dogwood Boulevard, Raleigh, NC 27601', lastDonationDate: '2024-02-22', totalDonations: 14, status: 'active' },
      { name: 'Brittany Wright', email: 'brittany.wright@email.com', phone: '+1-555-345-6782', bloodType: 'B+', dateOfBirth: '1987-10-11', gender: 'Female', address: '4567 Magnolia Drive, Miami, FL 33101', lastDonationDate: '2023-12-05', totalDonations: 20, status: 'active' },
      { name: 'Patrick Hill', email: 'patrick.hill@email.com', phone: '+1-555-234-5682', bloodType: 'B-', dateOfBirth: '1987-06-09', gender: 'Male', address: '4567 Laurel Avenue, Anaheim, CA 92801', lastDonationDate: '2024-03-10', totalDonations: 17, status: 'active' },
      { name: 'Vanessa Campbell', email: 'vanessa.campbell@email.com', phone: '+1-555-345-6783', bloodType: 'B-', dateOfBirth: '1992-01-28', gender: 'Female', address: '9012 Cedar Boulevard, Lexington, KY 40501', lastDonationDate: '2023-11-20', totalDonations: 11, status: 'active' },
      { name: 'Rebecca Roberts', email: 'rebecca.roberts@email.com', phone: '+1-555-567-8905', bloodType: 'AB+', dateOfBirth: '1990-07-05', gender: 'Female', address: '1234 Oak Drive, Corpus Christi, TX 78401', lastDonationDate: '2024-02-12', totalDonations: 8, status: 'active' },
      { name: 'Jordan Carter', email: 'jordan.carter@email.com', phone: '+1-555-678-9016', bloodType: 'AB+', dateOfBirth: '1988-11-17', gender: 'Other', address: '6789 Pine Lane, Henderson, NV 89001', lastDonationDate: '2023-09-25', totalDonations: 14, status: 'active' },
      { name: 'Adam Evans', email: 'adam.evans@email.com', phone: '+1-555-890-1238', bloodType: 'AB-', dateOfBirth: '1986-05-14', gender: 'Male', address: '7890 Birch Avenue, Riverside, CA 92501', lastDonationDate: '2024-01-22', totalDonations: 23, status: 'active' },
    ];

    // Seed Blood Inventory (38 units)
    const inventory = [
      { bloodType: 'O+', quantityMl: 450, collectionDate: '2024-11-15', expiryDate: '2024-12-27', status: 'available' },
      { bloodType: 'O+', quantityMl: 500, collectionDate: '2024-11-20', expiryDate: '2025-01-01', status: 'available' },
      { bloodType: 'O+', quantityMl: 450, collectionDate: '2024-11-25', expiryDate: '2025-01-06', status: 'available' },
      { bloodType: 'O+', quantityMl: 400, collectionDate: '2024-12-01', expiryDate: '2025-01-12', status: 'available' },
      { bloodType: 'O+', quantityMl: 500, collectionDate: '2024-12-05', expiryDate: '2025-01-16', status: 'reserved' },
      { bloodType: 'O-', quantityMl: 450, collectionDate: '2024-11-18', expiryDate: '2024-12-30', status: 'available' },
      { bloodType: 'O-', quantityMl: 350, collectionDate: '2024-12-03', expiryDate: '2025-01-14', status: 'reserved' },
      { bloodType: 'A+', quantityMl: 500, collectionDate: '2024-11-22', expiryDate: '2025-01-03', status: 'available' },
      { bloodType: 'A+', quantityMl: 450, collectionDate: '2024-11-28', expiryDate: '2025-01-09', status: 'available' },
      { bloodType: 'A+', quantityMl: 400, collectionDate: '2024-12-04', expiryDate: '2025-01-15', status: 'available' },
      { bloodType: 'A+', quantityMl: 450, collectionDate: '2024-12-07', expiryDate: '2025-01-18', status: 'reserved' },
      { bloodType: 'A-', quantityMl: 400, collectionDate: '2024-11-20', expiryDate: '2025-01-01', status: 'available' },
      { bloodType: 'A-', quantityMl: 450, collectionDate: '2024-12-02', expiryDate: '2025-01-13', status: 'available' },
      { bloodType: 'A-', quantityMl: 350, collectionDate: '2024-12-09', expiryDate: '2025-01-20', status: 'available' },
      { bloodType: 'B+', quantityMl: 500, collectionDate: '2024-11-17', expiryDate: '2024-12-29', status: 'available' },
      { bloodType: 'B+', quantityMl: 450, collectionDate: '2024-11-24', expiryDate: '2025-01-05', status: 'available' },
      { bloodType: 'B+', quantityMl: 500, collectionDate: '2024-11-30', expiryDate: '2025-01-11', status: 'available' },
      { bloodType: 'B-', quantityMl: 400, collectionDate: '2024-11-25', expiryDate: '2025-01-06', status: 'available' },
      { bloodType: 'B-', quantityMl: 400, collectionDate: '2024-12-05', expiryDate: '2025-01-16', status: 'available' },
      { bloodType: 'AB+', quantityMl: 500, collectionDate: '2024-11-19', expiryDate: '2024-12-31', status: 'available' },
      { bloodType: 'AB+', quantityMl: 450, collectionDate: '2024-11-27', expiryDate: '2025-01-08', status: 'available' },
      { bloodType: 'AB-', quantityMl: 300, collectionDate: '2024-11-21', expiryDate: '2025-01-02', status: 'available' },
      { bloodType: 'AB-', quantityMl: 300, collectionDate: '2024-12-01', expiryDate: '2025-01-12', status: 'available' },
    ];

    // Seed Blood Requests (30 requests)
    const requests = [
      { patientName: 'Sarah Johnson', hospitalName: 'City General Hospital', bloodType: 'O+', quantityMl: 450, urgency: 'critical', status: 'pending', requestDate: '2024-12-15', requiredByDate: '2024-12-16', contactPhone: '+1-555-101-2001', contactEmail: 'emergency@citygeneralhospital.com', reason: 'Emergency trauma' },
      { patientName: 'Michael Chen', hospitalName: 'St. Mary\'s Medical Center', bloodType: 'A+', quantityMl: 900, urgency: 'high', status: 'pending', requestDate: '2024-12-14', requiredByDate: '2024-12-18', contactPhone: '+1-555-102-2002', contactEmail: 'blood.services@stmarysmedical.com', reason: 'Surgery preparation' },
      { patientName: 'Emily Rodriguez', hospitalName: 'Memorial Hospital', bloodType: 'B-', quantityMl: 450, urgency: 'critical', status: 'pending', requestDate: '2024-12-15', requiredByDate: '2024-12-17', contactPhone: '+1-555-103-2003', contactEmail: 'emergency@memorialhospital.com', reason: 'Postpartum hemorrhage' },
      { patientName: 'David Thompson', hospitalName: 'Riverside Medical Center', bloodType: 'AB+', quantityMl: 450, urgency: 'medium', status: 'pending', requestDate: '2024-12-12', requiredByDate: '2024-12-19', contactPhone: '+1-555-104-2004', contactEmail: 'transfusion@riversidemedical.com', reason: 'Chronic anemia' },
      { patientName: 'Lisa Anderson', hospitalName: 'University Hospital', bloodType: 'O-', quantityMl: 900, urgency: 'high', status: 'pending', requestDate: '2024-12-13', requiredByDate: '2024-12-17', contactPhone: '+1-555-105-2005', contactEmail: 'blood.bank@universityhospital.edu', reason: 'Accident victim' },
      { patientName: 'Patricia Davis', hospitalName: 'City General Hospital', bloodType: 'O-', quantityMl: 450, urgency: 'high', status: 'approved', requestDate: '2024-12-08', requiredByDate: '2024-12-12', contactPhone: '+1-555-101-2001', contactEmail: 'emergency@citygeneralhospital.com', reason: 'Emergency trauma' },
      { patientName: 'Christopher Taylor', hospitalName: 'St. Mary\'s Medical Center', bloodType: 'B+', quantityMl: 900, urgency: 'critical', status: 'approved', requestDate: '2024-12-09', requiredByDate: '2024-12-11', contactPhone: '+1-555-102-2002', contactEmail: 'blood.services@stmarysmedical.com', reason: 'Organ transplant' },
      { patientName: 'Susan Allen', hospitalName: 'Bay Area Hospital', bloodType: 'A+', quantityMl: 450, urgency: 'high', status: 'fulfilled', requestDate: '2024-11-28', requiredByDate: '2024-12-02', contactPhone: '+1-555-109-2009', contactEmail: 'emergency@bayareahospital.com', reason: 'Surgery preparation' },
      { patientName: 'Joseph Young', hospitalName: 'Community Hospital', bloodType: 'O+', quantityMl: 900, urgency: 'critical', status: 'fulfilled', requestDate: '2024-11-25', requiredByDate: '2024-11-27', contactPhone: '+1-555-110-2010', contactEmail: 'blood.bank@communityhospital.com', reason: 'Emergency trauma' },
      { patientName: 'Mark Green', hospitalName: 'Children\'s Hospital', bloodType: 'AB+', quantityMl: 450, urgency: 'low', status: 'rejected', requestDate: '2024-11-10', requiredByDate: '2024-11-24', contactPhone: '+1-555-106-2006', contactEmail: 'pediatric.hematology@childrenshospital.com', reason: 'Scheduled surgery' },
    ];

    await Promise.all([
      Donor.insertMany(donors),
      BloodInventory.insertMany(inventory),
      BloodRequest.insertMany(requests)
    ]);

    return NextResponse.json({ 
      success: true, 
      message: 'Database seeded successfully',
      counts: {
        donors: donors.length,
        inventory: inventory.length,
        requests: requests.length
      }
    });
  } catch (error) {
    console.error('Seed API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to seed database: ' + (error as Error).message 
      },
      { status: 500 }
    );
  }
}