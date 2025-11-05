import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db/mongodb';
import { Donor, BloodInventory, BloodRequest, Donation } from '@/db/models';

export async function DELETE(request: NextRequest) {
  try {
    console.log('Starting data clearing operation...');
    
    // Connect to MongoDB
    await connectDB();
    
    // Execute all deleteMany operations in parallel
    const [donorsResult, inventoryResult, requestsResult, donationsResult] = await Promise.all([
      Donor.deleteMany({}),
      BloodInventory.deleteMany({}),
      BloodRequest.deleteMany({}),
      Donation.deleteMany({})
    ]);
    
    const deletedCounts = {
      donors: donorsResult.deletedCount || 0,
      bloodInventory: inventoryResult.deletedCount || 0,
      bloodRequests: requestsResult.deletedCount || 0,
      donations: donationsResult.deletedCount || 0
    };
    
    console.log('Data clearing operation completed successfully:', deletedCounts);
    
    return NextResponse.json({
      success: true,
      message: 'All data cleared successfully',
      deletedCounts
    }, { status: 200 });
    
  } catch (error: any) {
    console.error('DELETE error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to clear data: ' + error.message
    }, { status: 500 });
  }
}