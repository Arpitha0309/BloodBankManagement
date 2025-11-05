import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donor } from '@/db/models';
import mongoose from 'mongoose';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_STATUSES = ['active', 'inactive', 'deferred'];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donor ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const donor = await Donor.findById(id);

    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(donor, { status: 200 });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donor ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const updateData = await request.json();

    // Validate bloodType if provided
    if (updateData.bloodType && !VALID_BLOOD_TYPES.includes(updateData.bloodType)) {
      return NextResponse.json(
        { error: 'Invalid blood type', code: 'INVALID_BLOOD_TYPE' },
        { status: 400 }
      );
    }

    // Validate status if provided
    if (updateData.status && !VALID_STATUSES.includes(updateData.status)) {
      return NextResponse.json(
        { error: 'Invalid status', code: 'INVALID_STATUS' },
        { status: 400 }
      );
    }

    // Don't allow updating email or createdAt
    delete updateData.email;
    delete updateData.createdAt;

    const donor = await Donor.findByIdAndUpdate(id, updateData, { new: true });

    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(donor, { status: 200 });
  } catch (error: any) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donor ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const donor = await Donor.findByIdAndDelete(id);

    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'Donor deleted successfully',
        deletedDonor: {
          id: donor._id,
          name: donor.name,
          email: donor.email,
          bloodType: donor.bloodType,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}