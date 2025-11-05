import connectDB from '@/db/mongodb';
import { Donor } from '@/db/models';

async function main() {
    await connectDB();
    
    const sampleDonors = [
        {
            name: "Rajesh Kumar",
            email: "rajesh.kumar@example.com",
            phone: "+91 98765 43210",
            bloodType: "O+",
            dateOfBirth: "1990-05-15",
            gender: "Male",
            address: "123 MG Road, Andheri West, Mumbai",
            latitude: 19.0760,
            longitude: 72.8777,
            city: "Mumbai",
            lastDonationDate: "2024-11-20",
            totalDonations: 8,
            status: "active"
        },
        {
            name: "Priya Sharma",
            email: "priya.sharma@example.com",
            phone: "+91 99999 12345",
            bloodType: "O+",
            dateOfBirth: "1992-08-22",
            gender: "Female",
            address: "789 Connaught Place, New Delhi",
            latitude: 28.7041,
            longitude: 77.1025,
            city: "Delhi",
            lastDonationDate: "2024-10-15",
            totalDonations: 12,
            status: "active"
        },
        {
            name: "Amit Patel",
            email: "amit.patel@email.com",
            phone: "+91 98877 65432",
            bloodType: "A+",
            dateOfBirth: "1988-03-10",
            gender: "Male",
            address: "567 MG Road, Bangalore",
            latitude: 12.9716,
            longitude: 77.5946,
            city: "Bangalore",
            lastDonationDate: "2024-09-08",
            totalDonations: 15,
            status: "active"
        },
        {
            name: "Sneha Reddy",
            email: "sneha.reddy@example.com",
            phone: "+91 97654 32109",
            bloodType: "O+",
            dateOfBirth: "1995-11-30",
            gender: "Female",
            address: "123 Anna Salai, Chennai",
            latitude: 13.0827,
            longitude: 80.2707,
            city: "Chennai",
            lastDonationDate: "2024-12-05",
            totalDonations: 5,
            status: "active"
        },
        {
            name: "Arjun Singh",
            email: "arjun.singh@example.com",
            phone: "+91 96543 21098",
            bloodType: "B+",
            dateOfBirth: "1991-07-18",
            gender: "Male",
            address: "456 Park Street, Kolkata",
            latitude: 22.5726,
            longitude: 88.3639,
            city: "Kolkata",
            lastDonationDate: "2024-08-25",
            totalDonations: 9,
            status: "active"
        },
        {
            name: "Kavya Nair",
            email: "kavya.nair@email.com",
            phone: "+91 95432 10987",
            bloodType: "O+",
            dateOfBirth: "1993-04-25",
            gender: "Female",
            address: "234 Banjara Hills, Hyderabad",
            latitude: 17.3850,
            longitude: 78.4867,
            city: "Hyderabad",
            lastDonationDate: "2024-11-12",
            totalDonations: 7,
            status: "active"
        },
        {
            name: "Vikram Gupta",
            email: "vikram.gupta@example.com",
            phone: "+91 94321 09876",
            bloodType: "A+",
            dateOfBirth: "1989-12-08",
            gender: "Male",
            address: "678 FC Road, Pune",
            latitude: 18.5204,
            longitude: 73.8567,
            city: "Pune",
            lastDonationDate: "2023-09-20",
            totalDonations: 11,
            status: "active"
        },
        {
            name: "Ananya Iyer",
            email: "ananya.iyer@example.com",
            phone: "+91 93210 98765",
            bloodType: "O-",
            dateOfBirth: "1994-06-14",
            gender: "Female",
            address: "890 SG Highway, Ahmedabad",
            latitude: 23.0225,
            longitude: 72.5714,
            city: "Ahmedabad",
            lastDonationDate: "2024-10-30",
            totalDonations: 6,
            status: "active"
        },
        {
            name: "Rohan Mehta",
            email: "rohan.mehta@email.com",
            phone: "+91 92109 87654",
            bloodType: "A+",
            dateOfBirth: "1987-09-05",
            gender: "Male",
            address: "345 MI Road, Jaipur",
            latitude: 26.9124,
            longitude: 75.7873,
            city: "Jaipur",
            lastDonationDate: "2024-07-18",
            totalDonations: 13,
            status: "active"
        },
        {
            name: "Divya Joshi",
            email: "divya.joshi@example.com",
            phone: "+91 91098 76543",
            bloodType: "O+",
            dateOfBirth: "1996-02-20",
            gender: "Female",
            address: "567 Ring Road, Surat",
            latitude: 21.1702,
            longitude: 72.8311,
            city: "Surat",
            lastDonationDate: "2024-11-28",
            totalDonations: 4,
            status: "active"
        },
        {
            name: "Sanjay Desai",
            email: "sanjay.desai@example.com",
            phone: "+91 90987 65432",
            bloodType: "A-",
            dateOfBirth: "1990-10-12",
            gender: "Male",
            address: "789 Hazratganj, Lucknow",
            latitude: 26.8467,
            longitude: 80.9462,
            city: "Lucknow",
            lastDonationDate: "2023-08-15",
            totalDonations: 10,
            status: "active"
        },
        {
            name: "Pooja Kapoor",
            email: "pooja.kapoor@email.com",
            phone: "+91 89876 54321",
            bloodType: "B+",
            dateOfBirth: "1992-01-28",
            gender: "Female",
            address: "234 MG Road, Kochi",
            latitude: 9.9312,
            longitude: 76.2673,
            city: "Kochi",
            lastDonationDate: "2024-09-22",
            totalDonations: 8,
            status: "active"
        },
        {
            name: "Karthik Rao",
            email: "karthik.rao@example.com",
            phone: "+91 88765 43210",
            bloodType: "O-",
            dateOfBirth: "1988-11-03",
            gender: "Male",
            address: "456 Sector 17, Chandigarh",
            latitude: 30.7333,
            longitude: 76.7794,
            city: "Chandigarh",
            lastDonationDate: "2024-08-10",
            totalDonations: 14,
            status: "active"
        },
        {
            name: "Meera Verma",
            email: "meera.verma@example.com",
            phone: "+91 87654 32109",
            bloodType: "A+",
            dateOfBirth: "1993-07-19",
            gender: "Female",
            address: "678 Vijay Nagar, Indore",
            latitude: 22.7196,
            longitude: 75.8577,
            city: "Indore",
            lastDonationDate: "2023-07-05",
            totalDonations: 3,
            status: "active"
        },
        {
            name: "Aditya Malhotra",
            email: "aditya.malhotra@email.com",
            phone: "+91 86543 21098",
            bloodType: "B-",
            dateOfBirth: "1991-04-16",
            gender: "Male",
            address: "890 Dharampeth, Nagpur",
            latitude: 21.1458,
            longitude: 79.0882,
            city: "Nagpur",
            lastDonationDate: "2024-12-01",
            totalDonations: 7,
            status: "active"
        },
        {
            name: "Ritu Banerjee",
            email: "ritu.banerjee@example.com",
            phone: "+91 85432 10987",
            bloodType: "A-",
            dateOfBirth: "1994-09-22",
            gender: "Female",
            address: "123 Beach Road, Visakhapatnam",
            latitude: 17.6869,
            longitude: 83.2185,
            city: "Visakhapatnam",
            lastDonationDate: null,
            totalDonations: 0,
            status: "inactive"
        },
        {
            name: "Suresh Pillai",
            email: "suresh.pillai@example.com",
            phone: "+91 84321 09876",
            bloodType: "AB+",
            dateOfBirth: "1989-06-07",
            gender: "Male",
            address: "456 New Market, Bhopal",
            latitude: 23.2599,
            longitude: 77.4126,
            city: "Bhopal",
            lastDonationDate: "2023-06-12",
            totalDonations: 5,
            status: "active"
        },
        {
            name: "Neha Agarwal",
            email: "neha.agarwal@email.com",
            phone: "+91 83210 98765",
            bloodType: "O+",
            dateOfBirth: "1995-03-11",
            gender: "Female",
            address: "789 RS Puram, Coimbatore",
            latitude: 11.0168,
            longitude: 76.9558,
            city: "Coimbatore",
            lastDonationDate: null,
            totalDonations: 0,
            status: "inactive"
        }
    ];

    await Donor.deleteMany({});
    await Donor.insertMany(sampleDonors);
    
    console.log('✅ Donors seeder completed successfully');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Seeder failed:', error);
        process.exit(1);
    });