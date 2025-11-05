import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { BloodInventory } from '@/db/models';
import mongoose from 'mongoose';

const VALID_STATUSES = ['available', 'reserved', 'used', 'expired'];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid inventory ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const inventory = await BloodInventory.findById(id);

    if (!inventory) {
      return NextResponse.json(
        { error: 'Inventory item not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(inventory, { status: 200 });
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
        { error: 'Invalid inventory ID format', code: 'INVALID_ID' },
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
    if (updateData.quantityMl !== undefined && updateData.quantityMl < 0) {
      return NextResponse.json(
        { error: 'Quantity cannot be negative', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    // Update timestamp
    updateData.updatedAt = new Date();

    // Don't allow updating createdAt
    delete updateData.createdAt;

    const inventory = await BloodInventory.findByIdAndUpdate(id, updateData, { new: true });

    if (!inventory) {
      return NextResponse.json(
        { error: 'Inventory item not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(inventory, { status: 200 });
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
        { error: 'Invalid inventory ID format', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const inventory = await BloodInventory.findByIdAndDelete(id);

    if (!inventory) {
      return NextResponse.json(
        { error: 'Inventory item not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'Inventory item deleted successfully',
        deletedItem: {
          id: inventory._id,
          bloodType: inventory.bloodType,
          quantityMl: inventory.quantityMl,
          status: inventory.status,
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