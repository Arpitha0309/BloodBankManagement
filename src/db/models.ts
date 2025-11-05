import mongoose, { Schema, Document, Model } from 'mongoose';

// Donor Interface
export interface IDonor extends Document {
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  lastDonationDate?: string;
  totalDonations: number;
  status: string;
  createdAt: Date;
}

// Blood Inventory Interface
export interface IBloodInventory extends Document {
  bloodType: string;
  quantityMl: number;
  expiryDate: string;
  status: string;
  collectionDate: string;
  createdAt: Date;
  updatedAt: Date;
}

// Donation Interface
export interface IDonation extends Document {
  donorId: mongoose.Types.ObjectId;
  donationDate: string;
  quantityMl: number;
  bloodType: string;
  hemoglobinLevel: string;
  bloodPressure: string;
  status: string;
  notes?: string;
  createdAt: Date;
}

// Blood Request Interface
export interface IBloodRequest extends Document {
  patientName: string;
  hospitalName: string;
  bloodType: string;
  quantityMl: number;
  urgency: string;
  status: string;
  requestDate: string;
  requiredByDate: string;
  contactPhone: string;
  contactEmail: string;
  reason: string;
  approvedBy?: string;
  fulfilledDate?: string;
  createdAt: Date;
}

// Donor Schema
const DonorSchema = new Schema<IDonor>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  bloodType: { type: String, required: true },
  dateOfBirth: { type: String, required: true },
  gender: { type: String, required: true },
  address: { type: String, required: true },
  latitude: { type: Number },
  longitude: { type: Number },
  city: { type: String },
  lastDonationDate: { type: String },
  totalDonations: { type: Number, default: 0 },
  status: { type: String, default: 'active' },
  createdAt: { type: Date, default: Date.now },
});

// Blood Inventory Schema
const BloodInventorySchema = new Schema<IBloodInventory>({
  bloodType: { type: String, required: true },
  quantityMl: { type: Number, required: true },
  expiryDate: { type: String, required: true },
  status: { type: String, default: 'available' },
  collectionDate: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Donation Schema
const DonationSchema = new Schema<IDonation>({
  donorId: { type: Schema.Types.ObjectId, ref: 'Donor', required: true },
  donationDate: { type: String, required: true },
  quantityMl: { type: Number, required: true },
  bloodType: { type: String, required: true },
  hemoglobinLevel: { type: String, required: true },
  bloodPressure: { type: String, required: true },
  status: { type: String, default: 'completed' },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
});

// Blood Request Schema
const BloodRequestSchema = new Schema<IBloodRequest>({
  patientName: { type: String, required: true },
  hospitalName: { type: String, required: true },
  bloodType: { type: String, required: true },
  quantityMl: { type: Number, required: true },
  urgency: { type: String, required: true },
  status: { type: String, default: 'pending' },
  requestDate: { type: String, required: true },
  requiredByDate: { type: String, required: true },
  contactPhone: { type: String, required: true },
  contactEmail: { type: String, required: true },
  reason: { type: String, required: true },
  approvedBy: { type: String },
  fulfilledDate: { type: String },
  createdAt: { type: Date, default: Date.now },
});

// Export Models
export const Donor: Model<IDonor> = mongoose.models.Donor || mongoose.model<IDonor>('Donor', DonorSchema);
export const BloodInventory: Model<IBloodInventory> = mongoose.models.BloodInventory || mongoose.model<IBloodInventory>('BloodInventory', BloodInventorySchema);
export const Donation: Model<IDonation> = mongoose.models.Donation || mongoose.model<IDonation>('Donation', DonationSchema);
export const BloodRequest: Model<IBloodRequest> = mongoose.models.BloodRequest || mongoose.model<IBloodRequest>('BloodRequest', BloodRequestSchema);