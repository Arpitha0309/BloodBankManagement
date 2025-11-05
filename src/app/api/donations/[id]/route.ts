import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donation } from '@/db/models';
import mongoose from 'mongoose';

const VALID_STATUSES = ['completed', 'pending', 'cancelled'];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donation ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const donation = await Donation.findById(id).populate('donorId', 'name email bloodType');

    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(donation, { status: 200 });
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
        { error: 'Invalid donation ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const updateData = await request.json();

    // Validate status if provided
    if (updateData.status && !VALID_STATUSES.includes(updateData.status)) {
      return NextResponse.json(
        { error: 'Invalid status', code: 'INVALID_STATUS' },
        { status: 400 }
      );
    }

    // Validate quantity if provided
    if (updateData.quantityMl !== undefined && updateData.quantityMl <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be positive', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    // Don't allow updating donorId or createdAt
    delete updateData.donorId;
    delete updateData.createdAt;

    const donation = await Donation.findByIdAndUpdate(id, updateData, { new: true }).populate('donorId', 'name email bloodType');

    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(donation, { status: 200 });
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
        { error: 'Invalid donation ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const donation = await Donation.findByIdAndDelete(id);

    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'Donation deleted successfully',
        deletedDonation: {
          id: donation._id,
          donorId: donation.donorId,
          bloodType: donation.bloodType,
          quantityMl: donation.quantityMl,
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