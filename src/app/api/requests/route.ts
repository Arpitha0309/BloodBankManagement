import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { BloodRequest } from '@/db/models';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_URGENCIES = ['critical', 'high', 'medium', 'low'];
const VALID_STATUSES = ['pending', 'approved', 'fulfilled', 'rejected'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const status = searchParams.get('status');
    const urgency = searchParams.get('urgency');
    const bloodType = searchParams.get('bloodType');

    let query: any = {};

    if (status && VALID_STATUSES.includes(status)) {
      query.status = status;
    }

    if (urgency && VALID_URGENCIES.includes(urgency)) {
      query.urgency = urgency;
    }

    if (bloodType && VALID_BLOOD_TYPES.includes(bloodType)) {
      query.bloodType = bloodType;
    }

    const requests = await BloodRequest.find(query).limit(limit).sort({ createdAt: -1 });

    return NextResponse.json(requests, { status: 200 });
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
    const {
      patientName,
      hospitalName,
      bloodType,
      quantityMl,
      urgency,
      requestDate,
      requiredByDate,
      contactPhone,
      contactEmail,
      reason,
    } = body;

    // Validation
    if (
      !patientName ||
      !hospitalName ||
      !bloodType ||
      !quantityMl ||
      !urgency ||
      !requestDate ||
      !requiredByDate ||
      !contactPhone ||
      !contactEmail ||
      !reason
    ) {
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

    if (!VALID_URGENCIES.includes(urgency)) {
      return NextResponse.json(
        { error: 'Invalid urgency level', code: 'INVALID_URGENCY' },
        { status: 400 }
      );
    }

    if (quantityMl <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be positive', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    const bloodRequest = await BloodRequest.create({
      patientName,
      hospitalName,
      bloodType,
      quantityMl,
      urgency,
      status: 'pending',
      requestDate,
      requiredByDate,
      contactPhone,
      contactEmail,
      reason,
    });

    return NextResponse.json(bloodRequest, { status: 201 });
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}