import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donation, Donor } from '@/db/models';
import mongoose from 'mongoose';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_STATUSES = ['completed', 'pending', 'cancelled'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const donorId = searchParams.get('donorId');
    const status = searchParams.get('status');

    let query: any = {};

    if (donorId && mongoose.Types.ObjectId.isValid(donorId)) {
      query.donorId = donorId;
    }

    if (status && VALID_STATUSES.includes(status)) {
      query.status = status;
    }

    const donations = await Donation.find(query)
      .populate('donorId', 'name email bloodType')
      .limit(limit)
      .sort({ createdAt: -1 });

    return NextResponse.json(donations, { status: 200 });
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
    const { donorId, donationDate, quantityMl, bloodType, hemoglobinLevel, bloodPressure, status, notes } = body;

    // Validation
    if (!donorId || !donationDate || !quantityMl || !bloodType || !hemoglobinLevel || !bloodPressure) {
      return NextResponse.json(
        { error: 'Missing required fields', code: 'MISSING_FIELDS' },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(donorId)) {
      return NextResponse.json(
        { error: 'Invalid donor ID', code: 'INVALID_DONOR_ID' },
        { status: 400 }
      );
    }

    // Check if donor exists
    const donor = await Donor.findById(donorId);
    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found', code: 'DONOR_NOT_FOUND' },
        { status: 404 }
      );
    }

    if (!VALID_BLOOD_TYPES.includes(bloodType)) {
      return NextResponse.json(
        { error: 'Invalid blood type', code: 'INVALID_BLOOD_TYPE' },
        { status: 400 }
      );
    }

    if (quantityMl <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be positive', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    const donation = await Donation.create({
      donorId,
      donationDate,
      quantityMl,
      bloodType,
      hemoglobinLevel,
      bloodPressure,
      status: status || 'completed',
      notes,
    });

    // Update donor's last donation date and total donations
    await Donor.findByIdAndUpdate(donorId, {
      lastDonationDate: donationDate,
      $inc: { totalDonations: 1 },
    });

    return NextResponse.json(donation, { status: 201 });
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}