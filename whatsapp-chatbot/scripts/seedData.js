const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mongoose = require("mongoose");

/* ===== MongoDB Connection ===== */
async function connectDB() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI not found in .env file");
    }
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ DB Connection Error:", err.message);
    process.exit(1);
  }
}

/* ===== Product Schema ===== */
const productSchema = new mongoose.Schema({
  productId: String,
  name: String,
  category: String,
  description: String,
  stock: Number
});

const Product = mongoose.model("Product", productSchema);

/* ===== Service Schema ===== */
const serviceSchema = new mongoose.Schema({
  serviceId: String,
  name: String,
  category: String,
  description: String,
  availability: String
});

const Service = mongoose.model("Service", serviceSchema);

/* ===== Products Data ===== */
const seedProducts = async () => {
  const products = [
    // Marine Communication Products
    { productId: "MC001", name: "EPIRB (Emergency Position Indicating Radio Beacon)", category: "Safety Communication", description: "Emergency distress beacon transmitting ship location via satellite.", stock: 100 },
    { productId: "MC002", name: "SART (Search and Rescue Transponder)", category: "Safety Communication", description: "Radar responder used during rescue operations.", stock: 100 },
    { productId: "MC003", name: "VHF Radio", category: "Radio Communication", description: "Very High Frequency radio for short-range marine communication.", stock: 100 },
    { productId: "MC004", name: "MF/HF Radio", category: "Radio Communication", description: "Medium/High Frequency long-distance marine communication system.", stock: 100 },
    { productId: "MC005", name: "GMDSS System", category: "Maritime Safety System", description: "Global distress & safety communication compliance system.", stock: 100 },
    { productId: "MC006", name: "NBDP (Narrow Band Direct Printing)", category: "Digital Communication", description: "Text-based radio communication printing system.", stock: 20 },
    { productId: "MC007", name: "SAT-C (Inmarsat-C)", category: "Satellite Communication", description: "Satellite messaging, distress alert, and tracking system.", stock: 100 },
    { productId: "MC008", name: "LRIT", category: "Vessel Tracking", description: "Long-range ship identification and tracking system.", stock: 100 },
    { productId: "MC009", name: "SSAS", category: "Security Communication", description: "Ship Security Alert System for emergency alerts.", stock: 100 },
    { productId: "MC010", name: "NAVTEX", category: "Navigation Communication", description: "Automatic maritime safety information receiver.", stock: 100 },
    { productId: "MC011", name: "FBB (Fleet Broadband)", category: "Satellite Internet", description: "Broadband satellite internet for ships.", stock: 100 },
    { productId: "MC012", name: "VSAT", category: "Satellite Communication", description: "High-speed maritime satellite communication system.", stock: 100 },
    { productId: "MC013", name: "TVRO", category: "Satellite TV System", description: "Satellite TV reception system onboard ships.", stock: 100 },
    { productId: "MC014", name: "PABX", category: "Ship Telephone Exchange", description: "Internal ship telephone communication system.", stock: 100 },
    { productId: "MC015", name: "PA/GA System", category: "Public Address", description: "Announcement and general alarm communication system.", stock: 100 },
    { productId: "MC016", name: "Talkback System", category: "Internal Communication", description: "Communication between ship departments.", stock: 100 },
    { productId: "MC017", name: "SPT (Sound Powered Telephone)", category: "Emergency Communication", description: "Power-free emergency telephone system.", stock: 100 },

    // Marine Navigation Products
    { productId: "NAV001", name: "Radar (X-Band / S-Band)", category: "Navigation Equipment", description: "Detects ships, land, obstacles using radio waves.", stock: 100 },
    { productId: "NAV002", name: "Magnetic Compass", category: "Navigation Instrument", description: "Traditional compass indicating Earth's magnetic north.", stock: 100 },
    { productId: "NAV003", name: "Gyro Compass", category: "Navigation Instrument", description: "True north reference compass for navigation.", stock: 100 },
    { productId: "NAV004", name: "Course Recorder", category: "Navigation Recorder", description: "Records ship heading/course continuously.", stock: 100 },
    { productId: "NAV005", name: "AIS (Automatic Identification System)", category: "Tracking System", description: "Vessel identification and tracking communication system.", stock: 100 },
    { productId: "NAV006", name: "Autopilot", category: "Navigation Control", description: "Automatic ship steering system.", stock: 100 },
    { productId: "NAV007", name: "GPS", category: "Navigation System", description: "Satellite positioning system for ships.", stock: 100 },
    { productId: "NAV008", name: "DGPS", category: "Enhanced GPS", description: "Differential GPS for improved accuracy.", stock: 100 },
    { productId: "NAV009", name: "Echo Sounder", category: "Depth Measurement", description: "Measures water depth below ship.", stock: 100 },
    { productId: "NAV010", name: "Speed Log (EM/Doppler)", category: "Speed Measurement", description: "Measures vessel speed through water.", stock: 100 },
    { productId: "NAV011", name: "ECDIS", category: "Electronic Navigation", description: "Digital chart display navigation system.", stock: 100 },
    { productId: "NAV012", name: "Anemometer", category: "Weather Instrument", description: "Measures wind speed and direction.", stock: 100 },
    { productId: "NAV013", name: "BNWAS", category: "Safety Monitoring", description: "Bridge watch alarm system for crew alertness.", stock: 100 },
    { productId: "NAV014", name: "Conning Display", category: "Navigation Display", description: "Integrated ship navigation information display.", stock: 100 },
    { productId: "NAV015", name: "Current Meter", category: "Marine Instrument", description: "Measures ocean current speed/direction.", stock: 20 },
    { productId: "NAV016", name: "GPS Chart Plotter", category: "Navigation Display", description: "Combines GPS with electronic chart plotting.", stock: 100 },
    { productId: "NAV017", name: "Steering System", category: "Ship Control", description: "Mechanical/electrical ship steering system.", stock: 100 },
    { productId: "NAV018", name: "VDR (Voyage Data Recorder)", category: "Recording System", description: "Black box recording navigation data.", stock: 100 },
    { productId: "NAV019", name: "Weather Fax", category: "Weather Communication", description: "Receives maritime weather charts.", stock: 100 },
    { productId: "NAV020", name: "IBS (Integrated Bridge System)", category: "Integrated Navigation", description: "Centralized ship bridge navigation control.", stock: 100 }
  ];

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("✅ Products Inserted");
};

/* ===== Services Data ===== */
const seedServices = async () => {
  const services = [
    { serviceId: "SVC001", name: "System Installation and Integration", category: "Installation Service", description: "Complete installation of marine communication and navigation equipment with proper integration into existing ship systems.", availability: "Available" },
    { serviceId: "SVC002", name: "Routine Maintenance and Inspection", category: "Maintenance Service", description: "Regular inspection, servicing, and preventive maintenance to ensure optimal system performance and safety compliance.", availability: "Available" },
    { serviceId: "SVC003", name: "System Calibration and Configuration", category: "Technical Service", description: "Calibration and setup of navigation and communication systems for accurate performance and compliance standards.", availability: "Available" },
    { serviceId: "SVC004", name: "Troubleshooting and Repairs", category: "Repair Service", description: "Diagnosis and repair of faults in marine electronics, communication devices, and navigation equipment.", availability: "Available" },
    { serviceId: "SVC005", name: "Upgrades and Retrofits", category: "Upgrade Service", description: "Modernization or replacement of outdated systems with newer technology for improved performance and compliance.", availability: "Available" },
    { serviceId: "SVC006", name: "Training and Support", category: "Customer Support Service", description: "Training crew on system operation plus ongoing technical assistance and remote support.", availability: "Available" }
  ];

  await Service.deleteMany({});
  await Service.insertMany(services);
  console.log("✅ Services Inserted");
};

/* ===== Run Seeder ===== */
async function runSeed() {
  await connectDB();
  await seedProducts();
  await seedServices();
  console.log("✅ Database Seeding Completed");
  process.exit();
}

runSeed();
