import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import Photographer from "./models/Photographer.js";
import Event from "./models/Event.js";
import Photo from "./models/Photo.js";
import PaymentIntent from "./models/PaymentIntent.js";
import AuditLog from "./models/AuditLog.js";

dotenv.config();

const seedData = async () => {
  await connectDB();

  await Promise.all([
    Photographer.deleteMany({}),
    Event.deleteMany({}),
    Photo.deleteMany({}),
    PaymentIntent.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  // Drop stale unique indexes (like old upiId_1) before re-seeding
  await Photographer.collection.dropIndexes().catch(() => {});
  await Event.collection.dropIndexes().catch(() => {});

  const demoPasswordHash = await bcrypt.hash("Test@1234", 10);

  // 1. Create 2 Test Photographer Accounts (Password: Test@1234)
  const [aarav, meera] = await Photographer.create([
    {
      name: "Aarav Sharma",
      studioName: "Aarav Royal Studios",
      email: "aarav@royalstudio.in",
      passwordHash: demoPasswordHash,
    },
    {
      name: "Meera Nair",
      studioName: "Meera Candid Captures",
      email: "meera@candidcaptures.in",
      passwordHash: demoPasswordHash,
    },
  ]);

  // 2. Create 2 Events with Event-Specific UPI & Bank Settings
  const [navratriEvent, marathonEvent] = await Event.create([
    {
      title: "Ahmedabad Grand Navratri Garba Night 2026",
      slug: "navratri-garba-night-2026",
      location: "GMDC Grounds, Ahmedabad",
      eventDate: "October 18, 2026",
      coverImage:
        "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
      pricePerPhoto: 50,
      upiId: "aarav.navratri@okhdfcbank",
      bankName: "HDFC Bank",
      trustedSenderDomain: "hdfcbank.net",
      accountLast4: "4821",
      photographer: aarav._id,
    },
    {
      title: "Delhi Half Marathon & Fitness Run 2026",
      slug: "delhi-half-marathon-2026",
      location: "Jawaharlal Nehru Stadium, New Delhi",
      eventDate: "November 08, 2026",
      coverImage:
        "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80",
      pricePerPhoto: 60,
      upiId: "meera.marathon@okicici",
      bankName: "ICICI Bank",
      trustedSenderDomain: "icicibank.com",
      accountLast4: "9104",
      photographer: meera._id,
    },
  ]);

  // 3. Create 6 Photos per Event
  await Photo.create([
    {
      event: navratriEvent._id,
      photoCode: "NAV-101",
      title: "Traditional Dandiya Raas Circle",
      previewUrl:
        "https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: navratriEvent._id,
      photoCode: "NAV-102",
      title: "Festive Chaniya Choli Portrait",
      previewUrl:
        "https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: navratriEvent._id,
      photoCode: "NAV-103",
      title: "Midnight Aarti & Diya Lights",
      previewUrl:
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: navratriEvent._id,
      photoCode: "NAV-104",
      title: "Couple Garba Spin Action Shot",
      previewUrl:
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: navratriEvent._id,
      photoCode: "NAV-105",
      title: "Live Dhol & Folk Stage Performance",
      previewUrl:
        "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: navratriEvent._id,
      photoCode: "NAV-106",
      title: "Group Celebration Under Lights",
      previewUrl:
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-201",
      title: "Morning Start Line Sprint",
      previewUrl:
        "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-202",
      title: "India Gate 10K Milestone Stride",
      previewUrl:
        "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-203",
      title: "Finish Line Victory Hands",
      previewUrl:
        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-204",
      title: "Sunrise Pacers Squad",
      previewUrl:
        "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-205",
      title: "Hydration Zone Candid",
      previewUrl:
        "https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?auto=format&fit=crop&w=1600&q=95",
    },
    {
      event: marathonEvent._id,
      photoCode: "RUN-206",
      title: "Finisher Medal Portrait",
      previewUrl:
        "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=600&q=60",
      fullResUrl:
        "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=1600&q=95",
    },
  ]);

  console.log(
    "Seeded 2 test photographers (Password: Test@1234), 2 events, and 12 photos!",
  );
  process.exit(0);
};

seedData().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
