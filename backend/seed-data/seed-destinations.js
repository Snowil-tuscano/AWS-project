/**
 * Seed script: Populates the Destinations table with sample data.
 *
 * Usage:
 *   AWS_REGION=us-east-1 DESTINATIONS_TABLE=travel-destinations-dev node seed-data/seed-destinations.js
 */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DESTINATIONS_TABLE || "travel-destinations-dev";

const destinations = [
  // Beach
  {
    destinationId: "beach-001",
    name: "Maldives Paradise Resort",
    category: "beach",
    description: "Crystal-clear turquoise waters, overwater bungalows, and pristine white sand beaches in the heart of the Indian Ocean.",
    estimatedCost: 3500,
    rating: 4.9,
    location: "Maldives",
    imageKey: "maldives.jpg",
    imageUrl: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80",
  },
  {
    destinationId: "beach-002",
    name: "Bali Beach Escape",
    category: "beach",
    description: "Stunning sunsets, vibrant coral reefs, and lush tropical greenery along Bali's southern coastline.",
    estimatedCost: 1800,
    rating: 4.7,
    location: "Bali, Indonesia",
    imageKey: "bali.jpg",
    imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80",
  },
  {
    destinationId: "beach-003",
    name: "Santorini Coastal Retreat",
    category: "beach",
    description: "Iconic blue-domed churches, volcanic beaches, and breathtaking Aegean Sea views from clifftop villages.",
    estimatedCost: 2800,
    rating: 4.8,
    location: "Santorini, Greece",
    imageKey: "santorini.jpg",
    imageUrl: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80",
  },
  {
    destinationId: "beach-004",
    name: "Cancún Caribbean Coast",
    category: "beach",
    description: "Powdery white sands meet warm Caribbean waters with world-class resorts and vibrant nightlife.",
    estimatedCost: 1500,
    rating: 4.5,
    location: "Cancún, Mexico",
    imageKey: "cancun.jpg",
    imageUrl: "https://images.unsplash.com/photo-1552074284-5e88ef1aef18?w=600&q=80",
  },

  // Adventure
  {
    destinationId: "adv-001",
    name: "Everest Base Camp Trek",
    category: "adventure",
    description: "A legendary 12-day trek through the Himalayas to the base of the world's tallest mountain.",
    estimatedCost: 2200,
    rating: 4.9,
    location: "Nepal",
    imageKey: "everest.jpg",
    imageUrl: "https://images.unsplash.com/photo-1486911278844-a81c5267e227?w=600&q=80",
  },
  {
    destinationId: "adv-002",
    name: "Queenstown Adventure Hub",
    category: "adventure",
    description: "Bungee jumping, skydiving, jet boating, and skiing in the adventure capital of the world.",
    estimatedCost: 2500,
    rating: 4.8,
    location: "Queenstown, New Zealand",
    imageKey: "queenstown.jpg",
    imageUrl: "https://images.unsplash.com/photo-1589871973318-9ca1258faa07?w=600&q=80",
  },
  {
    destinationId: "adv-003",
    name: "Costa Rica Rainforest",
    category: "adventure",
    description: "Zip-lining through cloud forests, white-water rafting, and encountering exotic wildlife.",
    estimatedCost: 1600,
    rating: 4.6,
    location: "Costa Rica",
    imageKey: "costarica.jpg",
    imageUrl: "https://images.unsplash.com/photo-1518259102261-b40117eabbc0?w=600&q=80",
  },
  {
    destinationId: "adv-004",
    name: "Patagonia Wilderness",
    category: "adventure",
    description: "Dramatic glaciers, rugged mountains, and endless hiking trails in South America's wild frontier.",
    estimatedCost: 3000,
    rating: 4.8,
    location: "Patagonia, Argentina",
    imageKey: "patagonia.jpg",
    imageUrl: "https://images.unsplash.com/photo-1531761535209-180857e963b9?w=600&q=80",
  },

  // Cultural
  {
    destinationId: "cul-001",
    name: "Kyoto Temple Trail",
    category: "cultural",
    description: "Ancient temples, traditional tea ceremonies, and serene bamboo forests in Japan's cultural heart.",
    estimatedCost: 2400,
    rating: 4.9,
    location: "Kyoto, Japan",
    imageKey: "kyoto.jpg",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80",
  },
  {
    destinationId: "cul-002",
    name: "Rome Historical Journey",
    category: "cultural",
    description: "Walk through millennia of history at the Colosseum, Vatican, and charming cobblestone streets.",
    estimatedCost: 2000,
    rating: 4.8,
    location: "Rome, Italy",
    imageKey: "rome.jpg",
    imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80",
  },
  {
    destinationId: "cul-003",
    name: "Marrakech Medina",
    category: "cultural",
    description: "Vibrant souks, stunning riads, aromatic spice markets, and the magic of Moroccan culture.",
    estimatedCost: 1200,
    rating: 4.6,
    location: "Marrakech, Morocco",
    imageKey: "marrakech.jpg",
    imageUrl: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=600&q=80",
  },
  {
    destinationId: "cul-004",
    name: "Cusco & Sacred Valley",
    category: "cultural",
    description: "Incan ruins, colorful textiles, and the gateway to Machu Picchu in Peru's Andean highlands.",
    estimatedCost: 1800,
    rating: 4.7,
    location: "Cusco, Peru",
    imageKey: "cusco.jpg",
    imageUrl: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=600&q=80",
  },

  // Nature
  {
    destinationId: "nat-001",
    name: "Iceland Northern Lights",
    category: "nature",
    description: "Witness the aurora borealis, explore glaciers, geysers, and volcanic landscapes.",
    estimatedCost: 2800,
    rating: 4.9,
    location: "Iceland",
    imageKey: "iceland.jpg",
    imageUrl: "https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=600&q=80",
  },
  {
    destinationId: "nat-002",
    name: "Banff National Park",
    category: "nature",
    description: "Turquoise glacial lakes, towering Rocky Mountain peaks, and abundant wildlife in the Canadian wilderness.",
    estimatedCost: 1500,
    rating: 4.8,
    location: "Alberta, Canada",
    imageKey: "banff.jpg",
    imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&q=80",
  },
  {
    destinationId: "nat-003",
    name: "Serengeti Safari",
    category: "nature",
    description: "Witness the Great Migration and Africa's Big Five on an unforgettable safari adventure.",
    estimatedCost: 4000,
    rating: 4.9,
    location: "Tanzania",
    imageKey: "serengeti.jpg",
    imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&q=80",
  },
  {
    destinationId: "nat-004",
    name: "Swiss Alps Explorer",
    category: "nature",
    description: "Snow-capped peaks, flower-filled meadows, and charming mountain villages in the heart of Europe.",
    estimatedCost: 3200,
    rating: 4.7,
    location: "Switzerland",
    imageKey: "swiss.jpg",
    imageUrl: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&q=80",
  },

  // Urban
  {
    destinationId: "urb-001",
    name: "Tokyo Metropolis",
    category: "urban",
    description: "Neon-lit streets, world-class cuisine, cutting-edge technology, and ancient traditions side by side.",
    estimatedCost: 2600,
    rating: 4.8,
    location: "Tokyo, Japan",
    imageKey: "tokyo.jpg",
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80",
  },
  {
    destinationId: "urb-002",
    name: "New York City Experience",
    category: "urban",
    description: "The city that never sleeps — Broadway, Central Park, world-class museums, and iconic skyline views.",
    estimatedCost: 2200,
    rating: 4.7,
    location: "New York, USA",
    imageKey: "nyc.jpg",
    imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80",
  },
  {
    destinationId: "urb-003",
    name: "Dubai Luxury Escape",
    category: "urban",
    description: "Futuristic skyscrapers, luxury shopping, desert safaris, and extravagant entertainment.",
    estimatedCost: 3500,
    rating: 4.6,
    location: "Dubai, UAE",
    imageKey: "dubai.jpg",
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80",
  },
  {
    destinationId: "urb-004",
    name: "Barcelona City Break",
    category: "urban",
    description: "Gaudí's masterpieces, lively tapas bars, Mediterranean beaches, and vibrant street culture.",
    estimatedCost: 1600,
    rating: 4.7,
    location: "Barcelona, Spain",
    imageKey: "barcelona.jpg",
    imageUrl: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80",
  },
];

async function seed() {
  console.log(`Seeding ${destinations.length} destinations into ${TABLE_NAME}...`);

  // BatchWriteItem supports max 25 items per request
  const chunks = [];
  for (let i = 0; i < destinations.length; i += 25) {
    chunks.push(destinations.slice(i, i + 25));
  }

  for (const chunk of chunks) {
    const command = new BatchWriteCommand({
      RequestItems: {
        [TABLE_NAME]: chunk.map((item) => ({
          PutRequest: { Item: item },
        })),
      },
    });

    await docClient.send(command);
    console.log(`  ✓ Wrote ${chunk.length} items`);
  }

  console.log("✅ Seed complete!");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
