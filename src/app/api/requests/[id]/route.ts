import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { BloodRequest } from '@/db/models';
import mongoose from 'mongoose';

const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_URGENCIES = ['critical', 'high', 'medium', 'low'];
const VALID_STATUSES = ['pending', 'approved', 'fulfilled', 'rejected'];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid blood request ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const bloodRequest = await BloodRequest.findById(id);

    if (!bloodRequest) {
      return NextResponse.json(
        { error: 'Blood request not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(bloodRequest, { status: 200 });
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
        { error: 'Invalid blood request ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const existingRequest = await BloodRequest.findById(id);
    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Blood request not found', code: 'NOT_FOUND' },
        { status: 404 }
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

    // Validate urgency if provided
    if (updateData.urgency && !VALID_URGENCIES.includes(updateData.urgency)) {
      return NextResponse.json(
        { error: 'Invalid urgency', code: 'INVALID_URGENCY' },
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

    // Validate quantityMl if provided
    if (updateData.quantityMl !== undefined && updateData.quantityMl <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be positive', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    // Handle status-specific updates
    if (updateData.status === 'fulfilled') {
      updateData.fulfilledDate = updateData.fulfilledDate || new Date().toISOString();
    }

    if (existingRequest.status === 'fulfilled' && updateData.status && updateData.status !== 'fulfilled') {
      updateData.fulfilledDate = null;
    }

    // Don't allow updating createdAt
    delete updateData.createdAt;

    const bloodRequest = await BloodRequest.findByIdAndUpdate(id, updateData, { new: true });

    if (!bloodRequest) {
      return NextResponse.json(
        { error: 'Failed to update blood request', code: 'UPDATE_FAILED' },
        { status: 500 }
      );
    }

    return NextResponse.json(bloodRequest, { status: 200 });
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
        { error: 'Invalid blood request ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const deletedRequest = await BloodRequest.findByIdAndDelete(id);

    if (!deletedRequest) {
      return NextResponse.json(
        { error: 'Blood request not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'Blood request deleted successfully',
        deletedRequest: {
          id: deletedRequest._id,
          patientName: deletedRequest.patientName,
          hospitalName: deletedRequest.hospitalName,
          bloodType: deletedRequest.bloodType,
          status: deletedRequest.status,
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