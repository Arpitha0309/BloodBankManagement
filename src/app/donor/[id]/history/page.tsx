"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Droplet, Activity, FileText, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  totalDonations: number;
  lastDonationDate?: string;
  status: string;
}

interface Donation {
  _id: string;
  donorId: {
    _id: string;
    name: string;
    email: string;
    bloodType: string;
  };
  donationDate: string;
  quantityMl: number;
  bloodType: string;
  hemoglobinLevel: number;
  bloodPressure: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export default function DonorHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const donorId = params.id as string;

  const [donor, setDonor] = useState<Donor | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (donorId) {
      fetchDonorData();
    }
  }, [donorId]);

  const fetchDonorData = async () => {
    try {
      setLoading(true);

      // Fetch donor details
      const donorRes = await fetch(`/api/donors/${donorId}`);
      if (!donorRes.ok) throw new Error("Failed to fetch donor");
      const donorData = await donorRes.json();
      setDonor(donorData);

      // Fetch donation history
      const donationsRes = await fetch(`/api/donations?donorId=${donorId}`);
      if (!donationsRes.ok) throw new Error("Failed to fetch donations");
      const donationsData = await donationsRes.json();
      setDonations(donationsData);
    } catch (error) {
      console.error("Failed to fetch donor data:", error);
      toast.error("Failed to load donor history");
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = (donation: Donation) => {
    if (!donor) return;

    // Create certificate content
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Blood Donation Certificate</title>
        <style>
          body {
            font-family: 'Georgia', serif;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
            background: linear-gradient(135deg, #fef5f5 0%, #fff 100%);
          }
          .certificate {
            border: 15px solid #dc2626;
            padding: 60px;
            background: white;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 3px solid #dc2626;
            padding-bottom: 20px;
          }
          .logo {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 10px;
          }
          .title {
            font-size: 36px;
            color: #1f2937;
            margin: 10px 0;
            font-weight: bold;
          }
          .subtitle {
            font-size: 18px;
            color: #6b7280;
            font-style: italic;
          }
          .content {
            text-align: center;
            margin: 40px 0;
            line-height: 2;
          }
          .donor-name {
            font-size: 32px;
            color: #dc2626;
            font-weight: bold;
            margin: 20px 0;
            text-decoration: underline;
          }
          .details {
            margin: 30px 0;
            text-align: left;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            background: #fef5f5;
            padding: 25px;
            border-radius: 8px;
          }
          .detail-item {
            font-size: 16px;
            color: #374151;
          }
          .detail-label {
            font-weight: bold;
            color: #1f2937;
          }
          .message {
            font-size: 18px;
            color: #374151;
            font-style: italic;
            margin: 30px 0;
          }
          .footer {
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
          }
          .signature {
            margin-top: 40px;
            display: flex;
            justify-content: space-around;
          }
          .signature-line {
            text-align: center;
          }
          .line {
            border-top: 2px solid #1f2937;
            width: 200px;
            margin: 0 auto 10px;
          }
          @media print {
            body { background: white; padding: 0; }
            .certificate { border-width: 10px; }
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <div class="logo">🩸</div>
            <h1 class="title">Certificate of Appreciation</h1>
            <p class="subtitle">Blood Donation Certificate</p>
          </div>
          
          <div class="content">
            <p style="font-size: 20px; color: #374151;">This certificate is proudly presented to</p>
            
            <div class="donor-name">${donor.name}</div>
            
            <p style="font-size: 18px; color: #374151; margin: 20px 0;">
              For the generous and life-saving act of donating blood
            </p>
            
            <div class="details">
              <div class="detail-item">
                <span class="detail-label">Donation Date:</span><br>
                ${formatDate(donation.donationDate)}
              </div>
              <div class="detail-item">
                <span class="detail-label">Blood Type:</span><br>
                ${donation.bloodType}
              </div>
              <div class="detail-item">
                <span class="detail-label">Quantity:</span><br>
                ${donation.quantityMl} ml
              </div>
              <div class="detail-item">
                <span class="detail-label">Hemoglobin Level:</span><br>
                ${donation.hemoglobinLevel} g/dL
              </div>
              <div class="detail-item">
                <span class="detail-label">Blood Pressure:</span><br>
                ${donation.bloodPressure}
              </div>
              <div class="detail-item">
                <span class="detail-label">Status:</span><br>
                ${donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
              </div>
            </div>
            
            <p class="message">
              "Your selfless donation can save up to three lives. Thank you for being a hero and making a difference in our community."
            </p>
            
            <div class="signature">
              <div class="signature-line">
                <div class="line"></div>
                <p style="font-size: 14px; color: #6b7280;">Medical Director</p>
              </div>
              <div class="signature-line">
                <div class="line"></div>
                <p style="font-size: 14px; color: #6b7280;">Blood Bank Administrator</p>
              </div>
            </div>
          </div>
          
          <div class="footer">
            <p><strong>Blood Bank Management System</strong></p>
            <p>Certificate ID: ${donation._id}</p>
            <p>Total Donations by ${donor.name}: ${donor.totalDonations}</p>
            <p>Issued on: ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Create a blob and download
    const blob = new Blob([certificateHTML], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Blood_Donation_Certificate_${donor.name.replace(/\s+/g, '_')}_${donation.donationDate}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    toast.success('Certificate downloaded! Open the HTML file in your browser and print to PDF.');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!donor) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Donor not found</p>
          <Button onClick={() => router.push("/donor")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Donors
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      {/* Donor Header */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {donor.name}
            </h1>
            <div className="flex flex-wrap gap-2 items-center text-muted-foreground">
              <span>{donor.email}</span>
              <span>•</span>
              <span>{donor.phone}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200 text-lg px-4 py-2">
              {donor.bloodType}
            </Badge>
            <Badge variant={donor.status === "active" ? "default" : "secondary"}>
              {donor.status}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
              <Droplet className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Donations</p>
              <p className="text-2xl font-bold text-foreground">{donor.totalDonations}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20">
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="text-2xl font-bold text-foreground">
                {donations.reduce((sum, d) => sum + d.quantityMl, 0).toLocaleString()} ml
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Donation</p>
              <p className="text-sm font-semibold text-foreground">
                {donor.lastDonationDate
                  ? formatDate(donor.lastDonationDate)
                  : "No donations yet"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Donation History */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          Donation History
        </h2>

        {donations.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No donation history yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation) => (
              <Card key={donation._id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge className={getStatusColor(donation.status)}>
                        {donation.status}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(donation.donationDate)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Blood Type</p>
                        <p className="font-semibold text-foreground">{donation.bloodType}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Quantity</p>
                        <p className="font-semibold text-foreground">{donation.quantityMl} ml</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Hemoglobin</p>
                        <p className="font-semibold text-foreground">{donation.hemoglobinLevel} g/dL</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Blood Pressure</p>
                        <p className="font-semibold text-foreground">{donation.bloodPressure}</p>
                      </div>
                    </div>
                    {donation.notes && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-1">Notes:</p>
                        <p className="text-sm text-foreground">{donation.notes}</p>
                      </div>
                    )}
                  </div>
                  
                  {donation.status === 'completed' && (
                    <div className="flex md:flex-col gap-2">
                      <Button
                        onClick={() => generateCertificate(donation)}
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download Certificate
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}