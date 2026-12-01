const createdAt = new Date().toISOString()

const salesImageMap = {
  'demo-sale-toyota-harrier-2022': '/vehicles/sales/toyota-harrier.jpg',
  'demo-sale-toyota-prado-txl-2021': '/vehicles/demonstration/sales-prado-txl.jpg',
  'demo-sale-mazda-cx5-2021': '/vehicles/sales/mazda-cx5.jpg',
  'demo-sale-subaru-forester-2019': '/vehicles/sales/subaru-forester.jpg',
  'demo-sale-honda-vezel-2021': '/vehicles/demonstration/sales-vezel.jpg',
  'demo-sale-nissan-xtrail-2019': '/vehicles/sales/nissan-xtrail.jpg',
  'demo-sale-toyota-corolla-cross-2026': '/vehicles/sales/toyota-corolla-cross.jpg',
  'demo-sale-mercedes-c450-2016': '/vehicles/sales/mercedes-c450.jpg',
  'demo-sale-bmw-x3-2022': '/vehicles/sales/bmw-x3.jpg',
  'demo-sale-audi-a5-2018': '/vehicles/sales/audi-a5-2018.jpg',
  'demo-sale-toyota-hilux-adventure-v6-2021': '/vehicles/sales/toyota-hilux-adventure-v6.jpg',
  'demo-sale-isuzu-dmax-vcross-2023': '/vehicles/sales/isuzu-dmax-vcross.jpg',
  'demo-sale-volkswagen-golf-r-2022': '/vehicles/sales/volkswagen-golf-r.jpg',
  'demo-sale-lexus-rx450h-2020': '/vehicles/demonstration/sales-rx450h.jpg',
  'demo-sale-toyota-lc300-2022': '/vehicles/sales/toyota-land-cruiser-300.jpg',
}

const rentalImageMap = {
  'demo-rental-mercedes-e350-2022': '/vehicles/rentals/mercedes-e350-2022.jpg',
  'demo-rental-toyota-alphard-2022': '/vehicles/rentals/toyota-alphard.jpg',
  'demo-rental-toyota-vellfire-2016': '/vehicles/rentals/toyota-vellfire-2016.jpg',
  'demo-rental-toyota-noah-2022': '/vehicles/rentals/toyota-noah.jpg',
  'demo-rental-toyota-harrier-2023': '/vehicles/rentals/toyota-harrier.jpg',
  'demo-rental-mercedes-vclass-2022': '/vehicles/rentals/mercedes-v-class.jpg',
  'demo-rental-toyota-granvia-2023': '/vehicles/rentals/toyota-granvia-2023.jpg',
}

const salesRecords = [
  ['toyota-harrier-2022', 'Toyota', 'Harrier', 2022, '2.0L petrol', 'automatic', '5 seats', 'suv', 'Petrol', 'Five-seat Harrier with a refined ride and practical cabin, suited to daily Nairobi travel and weekend trips. Illustrative specification.'],
  ['toyota-prado-txl-2021', 'Toyota', 'Land Cruiser Prado TX-L', 2021, '2.8L diesel', 'automatic', '7 seats', 'suv', 'Diesel', 'A commanding seven-seat Prado TX-L for family travel and demanding Kenyan roads, balancing comfort with long-distance capability. Illustrative specification.'],
  ['mazda-cx5-2021', 'Mazda', 'CX-5', 2021, '2.5L petrol', 'automatic', '5 seats', 'suv', 'Petrol', 'The 2021 CX-5 combines responsive handling, a polished cabin and confident family practicality in a balanced mid-size SUV. Illustrative specification.'],
  ['subaru-forester-2019', 'Subaru', 'Forester', 2019, '2.0L petrol', 'automatic', '5 seats', 'suv', 'Petrol', 'The 2019 Forester offers generous visibility and everyday versatility, suited to family travel and weekend journeys. Illustrative specification.'],
  ['honda-vezel-2021', 'Honda', 'Vezel', 2021, '1.5L hybrid', 'automatic', '5 seats', 'hatchback', 'Hybrid', 'The Vezel is a compact hybrid crossover with efficient urban manners, flexible seating and an easy-going premium feel. Illustrative specification.'],
  ['nissan-xtrail-2019', 'Nissan', 'X-Trail', 2019, '2.0L petrol', 'automatic', '5 seats', 'suv', 'Petrol', 'The 2019 X-Trail is a comfortable five-seat SUV with useful space and composed road manners for family and business travel. Illustrative specification.'],
  ['toyota-corolla-cross-2026', 'Toyota', 'Corolla Cross', 2026, '1.8L hybrid', 'automatic', '5 seats', 'hatchback', 'Hybrid', 'The 2026 Corolla Cross brings hybrid efficiency, elevated practicality and trusted Toyota usability to an active urban lifestyle. Illustrative specification.'],
  ['mercedes-c450-2016', 'Mercedes-Benz', 'C450', 2016, '3.0L twin-turbo petrol', 'automatic', '5 seats', 'sedan', 'Petrol', 'The C450 brings a performance-led character to the executive saloon format. Model year, engine and equipment details are illustrative and should be verified against an actual vehicle.'],
  ['bmw-x3-2022', 'BMW', 'X3', 2022, '2.0L turbo petrol', 'automatic', '5 seats', 'suv', 'Petrol', 'The X3 blends driver-focused performance with a premium family cabin and a poised SUV silhouette for city and highway use. Illustrative specification.'],
  ['audi-a5-2018', 'Audi', 'A5', 2018, '2.0L turbo petrol', 'automatic', '5 seats', 'coupe', 'Petrol', 'The 2018 A5 pairs a composed executive-coupe profile with a refined cabin and turbocharged performance. Exact trim and equipment are illustrative.'],
  ['toyota-hilux-adventure-v6-2021', 'Toyota', 'Hilux Adventure V6', 2021, 'V6 petrol', 'automatic', '5 seats', 'pickup', 'Petrol', 'The 2021 Hilux Adventure V6 is a double-cab pickup suited to demanding work and long-distance travel. Engine details and equipment are illustrative.'],
  ['isuzu-dmax-vcross-2023', 'Isuzu', 'D-Max V-Cross', 2023, '3.0L diesel', 'automatic', '5 seats', 'pickup', 'Diesel', 'The 2023 D-Max V-Cross pairs a practical double-cab layout with diesel-powered utility for work and leisure. Exact trim equipment and specifications are illustrative.'],
  ['volkswagen-golf-r-2022', 'Volkswagen', 'Golf R', 2022, '2.0L turbo petrol', 'automatic', '5 seats', 'hatchback', 'Petrol', 'The Golf R combines a compact performance-hatchback character with everyday five-seat practicality. The 2022 year and exact trim specifications are illustrative; confirm them before treating this as a specific vehicle.'],
  ['lexus-rx450h-2020', 'Lexus', 'RX 450h', 2020, '3.5L hybrid', 'automatic', '5 seats', 'suv', 'Hybrid', 'A smooth five-seat RX 450h that combines hybrid refinement, premium comfort and a quietly assured executive presence. Illustrative specification.'],
  ['toyota-lc300-2022', 'Toyota', 'Land Cruiser 300', 2022, '3.5L twin-turbo petrol', 'automatic', '7 seats', 'suv', 'Petrol', 'The Land Cruiser 300 delivers flagship seven-seat comfort, powerful performance and substantial touring presence for demanding routes. Illustrative specification.'],
].map(([id, make, model, year, engine, transmission, seats, bodyType, fuelType, description], index) => ({
  id: `demo-sale-${id}`,
  make,
  model,
  year,
  priceKES: null,
  mileage: null,
  transmission,
  fuelType: fuelType.toLowerCase(),
  engine,
  seats,
  bodyType,
  colour: '',
  condition: 'used',
  description,
  ownerType: 'al-masar',
  dealerId: '',
  status: 'published',
  images: salesImageMap[`demo-sale-${id}`]
    ? [{
        id: `demo-sale-${id}-image`,
        src: salesImageMap[`demo-sale-${id}`],
        alt: `${year} ${make} ${model} representative photograph`,
        objectPosition: 'center 58%',
      }]
    : [],
  demoRecord: true,
  createdAt,
  updatedAt: createdAt,
  sortIndex: index,
}))

const rentalRecords = [
  ['mercedes-e350-2022', 'Mercedes-Benz', 'E350', 2022, '2.0L turbo petrol', 'automatic', '5 seats', 'The 2022 E350 offers a composed executive-saloon experience for business travel and airport journeys. Exact trim equipment and specifications are illustrative.', null],
  ['toyota-alphard-2022', 'Toyota', 'Alphard', 2022, '2.5L hybrid', 'automatic', '7 seats', 'A spacious premium people-mover for airport arrivals, wedding parties and comfortable group transfers. Illustrative specification.', null],
  ['toyota-vellfire-2016', 'Toyota', 'Vellfire', 2016, '2.5L petrol', 'automatic', '7 seats', 'The 2016 Vellfire provides a spacious seven-seat cabin and a relaxed character suited to family journeys and executive transfers. Exact equipment is illustrative.', null],
  ['toyota-noah-2022', 'Toyota', 'Noah', 2022, '2.0L petrol', 'automatic', '8 seats', 'The eight-seat Noah is a practical people carrier for family travel, group transfers and coordinated event journeys. Engine and trim details are illustrative.', null],
  ['toyota-harrier-2023', 'Toyota', 'Harrier', 2023, '2.0L petrol', 'automatic', '5 seats', 'The Harrier brings a refined five-seat crossover layout to private and corporate hire, with a composed character for city and longer journeys. Specifications are illustrative.', null],
  ['mercedes-vclass-2022', 'Mercedes-Benz', 'V-Class', 2022, '2.0L turbo diesel', 'automatic', '8 seats', 'The eight-seat V-Class offers generous passenger space for executive transfers, group journeys and special events. Engine and trim specifications are illustrative.', null],
  ['toyota-granvia-2023', 'Toyota', 'Granvia', 2023, '2.8L diesel', 'automatic', '8 seats', 'The 2023 Granvia is a premium passenger van suited to executive transfers and group travel. Engine, transmission and seating details are illustrative and should be confirmed for a specific vehicle.', null],
].map(([id, make, model, year, engine, transmission, seats, description, image], index) => ({
  id: `demo-rental-${id}`,
  make,
  model,
  year,
  registrationNumber: '',
  dailyRateKES: null,
  weeklyRateKES: null,
  monthlyRateKES: null,
  engine,
  seats,
  transmission,
  fuelType: engine.includes('diesel') ? 'diesel' : engine.includes('hybrid') ? 'hybrid' : 'petrol',
  description,
  availabilityStatus: 'available',
  publicationStatus: 'published',
  images: rentalImageMap[`demo-rental-${id}`]
    ? [{
        id: `demo-rental-${id}-image`,
        src: rentalImageMap[`demo-rental-${id}`],
        alt: `${year} ${make} ${model} representative photograph`,
        objectPosition: 'center 58%',
      }]
    : image
    ? [{
        id: `demo-rental-${id}-image`,
        src: image,
        alt: `${year} ${make} ${model} representative photograph`,
        objectPosition: 'center 58%',
      }]
    : [],
  demoRecord: true,
  createdAt,
  updatedAt: createdAt,
  sortIndex: index,
}))

export const demoInventory = {
  dealers: [],
  salesListings: salesRecords,
  rentalFleet: rentalRecords,
  bookings: [],
  enquiries: [],
}
