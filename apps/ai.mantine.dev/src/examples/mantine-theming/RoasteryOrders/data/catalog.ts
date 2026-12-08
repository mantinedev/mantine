import type { BagSize, Cafe, Coffee, OrderStatus, RoasteryId } from './types';

export const COFFEES: Coffee[] = [
  {
    id: 'c-yirg',
    name: 'Yirgacheffe Kochere',
    origin: 'Ethiopia',
    roastLevel: 'Light',
    pricePerKg: 31,
  },
  {
    id: 'c-huila',
    name: 'Huila La Plata',
    origin: 'Colombia',
    roastLevel: 'Medium',
    pricePerKg: 26,
  },
  {
    id: 'c-cerr',
    name: 'Cerrado Mineiro',
    origin: 'Brazil',
    roastLevel: 'Medium-dark',
    pricePerKg: 21,
  },
  { id: 'c-nyeri', name: 'Nyeri Karogoto', origin: 'Kenya', roastLevel: 'Light', pricePerKg: 34 },
  {
    id: 'c-hueh',
    name: 'Huehuetenango',
    origin: 'Guatemala',
    roastLevel: 'Medium',
    pricePerKg: 25,
  },
  { id: 'c-sum', name: 'Sumatra Gayo', origin: 'Indonesia', roastLevel: 'Dark', pricePerKg: 24 },
  {
    id: 'c-tara',
    name: 'Tarrazú Las Lajas',
    origin: 'Costa Rica',
    roastLevel: 'Medium',
    pricePerKg: 29,
  },
  {
    id: 'c-house',
    name: 'Millstone House Espresso',
    origin: 'Brazil & Colombia',
    roastLevel: 'Medium-dark',
    pricePerKg: 19,
  },
];

export const CAFES: Cafe[] = [
  {
    id: 'f-01',
    name: 'The Daily Grind',
    city: 'Leeds',
    contact: 'Hannah Clarke',
    email: 'hannah@dailygrind.co.uk',
  },
  {
    id: 'f-02',
    name: 'Kirkgate Coffee House',
    city: 'Leeds',
    contact: 'Omar Siddiqui',
    email: 'omar@kirkgatecoffee.co.uk',
  },
  {
    id: 'f-03',
    name: 'Tiny Tamper',
    city: 'York',
    contact: 'Ellie Wright',
    email: 'ellie@tinytamper.co.uk',
  },
  {
    id: 'f-04',
    name: 'North Star Espresso',
    city: 'Manchester',
    contact: 'Callum Reid',
    email: 'callum@northstarespresso.com',
  },
  {
    id: 'f-05',
    name: 'Bean & Bramble',
    city: 'Harrogate',
    contact: 'Priya Nair',
    email: 'priya@beanandbramble.co.uk',
  },
  {
    id: 'f-06',
    name: 'Canal Street Roast',
    city: 'Manchester',
    contact: 'Jonah Fielding',
    email: 'jonah@canalstreetroast.com',
  },
  {
    id: 'f-07',
    name: 'Steel City Coffee',
    city: 'Sheffield',
    contact: 'Megan Hughes',
    email: 'megan@steelcitycoffee.co.uk',
  },
  {
    id: 'f-08',
    name: 'Moor Lane Café',
    city: 'Ilkley',
    contact: 'Tom Ashworth',
    email: 'tom@moorlanecafe.co.uk',
  },
  {
    id: 'f-09',
    name: 'Brew Brothers',
    city: 'Bradford',
    contact: 'Imran Hussain',
    email: 'imran@brewbrothers.co.uk',
  },
  {
    id: 'f-10',
    name: 'Pennine Pour',
    city: 'Huddersfield',
    contact: 'Grace Whitaker',
    email: 'grace@penninepour.co.uk',
  },
  {
    id: 'f-11',
    name: 'Little Fox Coffee',
    city: 'Leeds',
    contact: 'Sophie Lambert',
    email: 'sophie@littlefox.coffee',
  },
  {
    id: 'f-12',
    name: 'Ouseburn Coffee Co.',
    city: 'Newcastle',
    contact: 'Daniel Robson',
    email: 'dan@ouseburncoffee.co.uk',
  },
  {
    id: 'f-13',
    name: 'Hepworth & Co.',
    city: 'Wakefield',
    contact: 'Laura Bennett',
    email: 'laura@hepworthco.co.uk',
  },
  {
    id: 'f-14',
    name: 'Copper Kettle',
    city: 'Durham',
    contact: 'Ruth Armstrong',
    email: 'ruth@copperkettle.co.uk',
  },
  {
    id: 'f-15',
    name: 'Two Rivers Coffee',
    city: 'Nottingham',
    contact: 'Kwame Mensah',
    email: 'kwame@tworiverscoffee.co.uk',
  },
  {
    id: 'f-16',
    name: 'Harbourside Beans',
    city: 'Bristol',
    contact: 'Chloe Barnes',
    email: 'chloe@harboursidebeans.co.uk',
  },
  {
    id: 'f-17',
    name: 'Stokes Croft Social',
    city: 'Bristol',
    contact: 'Leon Okafor',
    email: 'leon@stokescroftsocial.com',
  },
  {
    id: 'f-18',
    name: 'Clifton Cup',
    city: 'Bristol',
    contact: 'Amelia Stone',
    email: 'amelia@cliftoncup.co.uk',
  },
  {
    id: 'f-19',
    name: 'Pulteney Coffee',
    city: 'Bath',
    contact: 'Oliver Hart',
    email: 'oliver@pulteneycoffee.co.uk',
  },
  {
    id: 'f-20',
    name: 'Cathedral Quarter Café',
    city: 'Exeter',
    contact: 'Isla Morgan',
    email: 'isla@cathedralquarter.cafe',
  },
  {
    id: 'f-21',
    name: 'Gold Leaf Roasters Bar',
    city: 'Cardiff',
    contact: 'Rhys Evans',
    email: 'rhys@goldleafbar.co.uk',
  },
  {
    id: 'f-22',
    name: 'Plymouth Hoe Coffee',
    city: 'Plymouth',
    contact: 'Jade Pascoe',
    email: 'jade@hoecoffee.co.uk',
  },
  {
    id: 'f-23',
    name: 'Montpellier Beans',
    city: 'Cheltenham',
    contact: 'Felix Grant',
    email: 'felix@montpellierbeans.co.uk',
  },
  {
    id: 'f-24',
    name: 'Old Market Espresso',
    city: 'Bristol',
    contact: 'Nadia Rahman',
    email: 'nadia@oldmarketespresso.com',
  },
  {
    id: 'f-25',
    name: 'Swindon Social Club',
    city: 'Swindon',
    contact: 'George Palmer',
    email: 'george@swindonsocial.co.uk',
  },
  {
    id: 'f-26',
    name: 'Severn Side Coffee',
    city: 'Gloucester',
    contact: 'Martha Lewis',
    email: 'martha@severnside.coffee',
  },
  {
    id: 'f-27',
    name: 'Totterdown Tamp',
    city: 'Bristol',
    contact: 'Ben Carter',
    email: 'ben@totterdowntamp.co.uk',
  },
  {
    id: 'f-28',
    name: 'Bayside Brew',
    city: 'Swansea',
    contact: 'Ffion Davies',
    email: 'ffion@baysidebrew.co.uk',
  },
  {
    id: 'f-29',
    name: 'Wells Way Café',
    city: 'Wells',
    contact: 'Harriet Cole',
    email: 'harriet@wellsway.cafe',
  },
  {
    id: 'f-30',
    name: 'Taunton Tap & Coffee',
    city: 'Taunton',
    contact: 'Sam Edwards',
    email: 'sam@tauntontap.co.uk',
  },
];

export const ROASTERIES: { value: RoasteryId; label: string }[] = [
  { value: 'leeds', label: 'Leeds' },
  { value: 'bristol', label: 'Bristol' },
];

export const BAG_SIZES: { value: BagSize; label: string; kg: number; priceFactor: number }[] = [
  { value: '250g', label: '250 g', kg: 0.25, priceFactor: 1.2 },
  { value: '1kg', label: '1 kg', kg: 1, priceFactor: 1 },
  { value: '5kg', label: '5 kg', kg: 5, priceFactor: 0.9 },
];

export const STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  new: { label: 'New', color: 'blue' },
  roasting: { label: 'Roasting', color: 'orange' },
  packed: { label: 'Packed', color: 'grape' },
  shipped: { label: 'Shipped', color: 'green' },
  cancelled: { label: 'Cancelled', color: 'gray' },
};

export const CURRENT_USER = {
  name: 'Alex Morgan',
  role: 'Sales lead',
  email: 'alex@grindstone.coffee',
};

export const coffeeById = new Map(COFFEES.map((coffee) => [coffee.id, coffee]));
export const cafeById = new Map(CAFES.map((cafe) => [cafe.id, cafe]));
