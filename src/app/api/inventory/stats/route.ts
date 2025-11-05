import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { BloodInventory } from '@/db/models';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const stats = await Promise.all(
      BLOOD_TYPES.map(async (bloodType) => {
        const items = await BloodInventory.find({ bloodType });

        const totalUnits = items.reduce((sum, item) => sum + item.quantityMl, 0);
        const availableUnits = items
          .filter((item) => item.status === 'available')
          .reduce((sum, item) => sum + item.quantityMl, 0);

        return {
          bloodType,
          totalUnits,
          availableUnits,
          reservedUnits: items
            .filter((item) => item.status === 'reserved')
            .reduce((sum, item) => sum + item.quantityMl, 0),
          usedUnits: items
            .filter((item) => item.status === 'used')
            .reduce((sum, item) => sum + item.quantityMl, 0),
        };
      })
    );

    return NextResponse.json(stats, { status: 200 });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}