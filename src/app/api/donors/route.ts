import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donor, BloodInventory, Donation } from '@/db/models';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_STATUSES = ['active', 'inactive', 'deferred'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const bloodType = searchParams.get('bloodType');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query: any = {};

    if (bloodType && VALID_BLOOD_TYPES.includes(bloodType)) {
      query.bloodType = bloodType;
    }

    if (status && VALID_STATUSES.includes(status)) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const donors = await Donor.find(query).limit(limit).sort({ createdAt: -1 });

    return NextResponse.json(donors, { status: 200 });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { name, email, phone, bloodType, dateOfBirth, gender, address, lastDonationDate, latitude, longitude, city, bloodQuantityMl, notes, requestId } = body;

    // Validation
    if (!name || !email || !phone || !bloodType || !address) {
      return NextResponse.json(
        { error: 'Missing required fields', code: 'MISSING_FIELDS' },
        { status: 400 }
      );
    }

    if (!VALID_BLOOD_TYPES.includes(bloodType)) {
      return NextResponse.json(
        { error: 'Invalid blood type', code: 'INVALID_BLOOD_TYPE' },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().split('T')[0];
    const donationQuantity = bloodQuantityMl && bloodQuantityMl > 0 ? bloodQuantityMl : 0;

    // Check if donor already exists by email
    let donor = await Donor.findOne({ email });
    
    if (donor) {
      // Donor exists - just update their info and create a new donation
      donor.phone = phone; // Update phone in case it changed
      donor.address = address; // Update address
      if (latitude && longitude) {
        donor.latitude = latitude;
        donor.longitude = longitude;
        donor.city = city;
      }
      donor.totalDonations += 1;
      donor.lastDonationDate = today;
      await donor.save();
    } else {
      // New donor - create donor record
      donor = await Donor.create({
        name,
        email,
        phone,
        bloodType,
        dateOfBirth: dateOfBirth || new Date(Date.now() - 25 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        gender: gender || 'Other',
        address,
        latitude,
        longitude,
        city,
        lastDonationDate: donationQuantity > 0 ? today : lastDonationDate,
        totalDonations: donationQuantity > 0 ? 1 : 0,
        status: 'active',
      });
    }

    // If blood quantity is provided, add to inventory and create donation record
    if (donationQuantity > 0) {
      // Add to blood inventory
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 42); // Blood expires in 42 days

      await BloodInventory.create({
        bloodType,
        quantityMl: donationQuantity,
        expiryDate: expiryDate.toISOString().split('T')[0],
        status: 'available',
        collectionDate: today,
      });

      // Create donation record with donor details and request linkage
      await Donation.create({
        donorId: donor._id,
        donationDate: today,
        quantityMl: donationQuantity,
        bloodType,
        hemoglobinLevel: '13.5',
        bloodPressure: '120/80',
        status: 'completed',
        notes: notes || `Donation by ${name}${requestId ? ` - For request: ${requestId}` : ''}`,
      });
    }

    return NextResponse.json(donor, { status: 201 });
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}