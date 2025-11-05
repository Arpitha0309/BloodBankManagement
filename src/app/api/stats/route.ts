import { NextResponse } from 'next/server';
import { db } from '@/db';
import { donors, bloodInventory, donations, bloodRequests } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allDonors = await db.select().from(donors);
    const inventory = await db.select().from(bloodInventory);
    const allDonations = await db.select().from(donations);
    const allRequests = await db.select().from(bloodRequests);

    // Calculate stats
    const totalDonors = allDonors.length;
    const activeDonors = allDonors.filter((d) => d.status === 'active').length;
    
    const totalBloodUnits = inventory
      .filter((i) => i.status === 'available')
      .reduce((sum, item) => sum + item.quantityMl, 0);
    
    const completedDonations = allDonations.filter((d) => d.status === 'completed').length;
    
    const pendingRequests = allRequests.filter((r) => r.status === 'pending').length;

    // Low stock alerts (blood types with less than 1000ml)
    const groupedInventory = inventory.reduce((acc: any, item) => {
      if (item.status === 'available') {
        if (!acc[item.bloodType]) {
          acc[item.bloodType] = 0;
        }
        acc[item.bloodType] += item.quantityMl;
      }
      return acc;
    }, {});

    const lowStockAlerts = Object.entries(groupedInventory)
      .filter(([_, quantity]) => (quantity as number) < 1000)
      .map(([bloodType, quantity]) => ({ bloodType, quantity }));

    return NextResponse.json({
      success: true,
      data: {
        totalDonors,
        activeDonors,
        totalBloodUnits,
        completedDonations,
        pendingRequests,
        lowStockAlerts,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch stats: ' + (error as Error).message }, { status: 500 });
  }
}