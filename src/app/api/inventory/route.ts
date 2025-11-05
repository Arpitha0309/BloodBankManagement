import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { BloodInventory } from '@/db/models';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_STATUSES = ['available', 'reserved', 'used', 'expired'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const bloodType = searchParams.get('bloodType');
    const status = searchParams.get('status');

    let query: any = {};

    if (bloodType && VALID_BLOOD_TYPES.includes(bloodType)) {
      query.bloodType = bloodType;
    }

    if (status && VALID_STATUSES.includes(status)) {
      query.status = status;
    }

    const inventory = await BloodInventory.find(query).limit(limit).sort({ createdAt: -1 });

    return NextResponse.json(inventory, { status: 200 });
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
    const { bloodType, quantityMl, expiryDate, status, collectionDate } = body;

    // Validation
    if (!bloodType || !quantityMl || !expiryDate || !collectionDate) {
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

    if (quantityMl <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be positive', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status', code: 'INVALID_STATUS' },
        { status: 400 }
      );
    }

    const inventory = await BloodInventory.create({
      bloodType,
      quantityMl,
      expiryDate,
      status: status || 'available',
      collectionDate,
    });

    return NextResponse.json(inventory, { status: 201 });
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}