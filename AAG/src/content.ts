export type Dish = {
  name: string
  image: string
  alt: string
  accent: string
  description: string
  price: number
  vegetarian: boolean
  course: 'From the tandoor' | 'In the pot' | 'Sweet finish'
}

export type MenuCourse =
  | 'Small plates'
  | 'From the tandoor'
  | 'In the pot'
  | 'Sweet finish & pairings'

export type MenuEntry = {
  id: string
  name: string
  description: string
  price: number
  vegetarian: boolean
  pairing?: boolean
  course: MenuCourse
}

export const dishes: Dish[] = [
  { name: 'Charcoal-smoked chicken tikka', image: 'tikka', alt: 'Charred pieces of spiced chicken tikka', accent: 'Charcoal · Kashmiri chilli', description: 'Chicken rested in spiced yoghurt, blistered over charcoal and finished with a squeeze of lime.', price: 1250, vegetarian: false, course: 'From the tandoor' },
  { name: 'Saffron lamb biryani', image: 'biryani', alt: 'Fragrant basmati rice and lamb biryani', accent: 'Saffron · Aged basmati', description: 'Tender lamb and saffron-threaded basmati, sealed together and lifted with crisp shallots.', price: 1650, vegetarian: false, course: 'In the pot' },
  { name: 'Tandoori paneer', image: 'paneer', alt: 'Paneer with a spiced, tandoor-charred crust', accent: 'Cultured yoghurt · Ajwain', description: 'Soft paneer in ajwain-scented yoghurt, charred at the edges and served with green chutney.', price: 950, vegetarian: true, course: 'From the tandoor' },
  { name: 'Slow-cooked dal', image: 'dal', alt: 'Dark, slow-cooked lentils finished with cream', accent: 'Black lentil · Cultured butter', description: 'Black lentils simmered overnight on the cooling hearth, folded with butter and roasted tomato.', price: 790, vegetarian: true, course: 'In the pot' },
  { name: 'Rose and pistachio kulfi', image: 'kulfi', alt: 'Rose and pistachio kulfi served chilled', accent: 'Rose · Green pistachio', description: 'Slow-reduced milk set with rose, finished with a scatter of pistachios and the scent of cardamom.', price: 590, vegetarian: true, course: 'Sweet finish' }
]

export const menuItems: MenuEntry[] = [
  { id: 'lotus-chaat', name: 'Charred lotus stem & tamarind', description: 'Crisp kamal kakdi glazed over embers with aged date chutney and toasted cumin.', price: 680, vegetarian: true, course: 'Small plates' },
  { id: 'scallop-rasam', name: 'Seared scallop in pepper rasam', description: 'Hand-dived scallops poured tableside with smoky Tellicherry black-pepper broth.', price: 1380, vegetarian: false, course: 'Small plates' },
  { id: 'jackfruit-galouti', name: 'Smoked kathal galouti', description: 'Velveted young jackfruit patty finished with clove smoke on saffron ulta-tawa paratha.', price: 760, vegetarian: true, course: 'Small plates' },

  { id: 'chicken-tikka', name: 'Charcoal-smoked chicken tikka', description: 'Chicken rested in spiced yoghurt, blistered over charcoal and finished with a squeeze of lime.', price: 1250, vegetarian: false, course: 'From the tandoor' },
  { id: 'tandoori-paneer', name: 'Tandoori paneer', description: 'Soft paneer in ajwain-scented yoghurt, charred at the edges and served with green chutney.', price: 950, vegetarian: true, course: 'From the tandoor' },
  { id: 'burrah-chops', name: 'Malt & black-cardamom lamb chops', description: 'Double-cut rib chops marinated overnight and blistered on the upper clay wall.', price: 1850, vegetarian: false, course: 'From the tandoor' },
  { id: 'khameeri-kulcha', name: 'Black-garlic khameeri & saffron kulcha', description: 'Blistered naturally leavened bread brushed with cultured mountain ghee.', price: 360, vegetarian: true, course: 'From the tandoor' },

  { id: 'lamb-biryani', name: 'Saffron lamb biryani', description: 'Tender lamb and saffron-threaded basmati, sealed together and lifted with crisp shallots.', price: 1650, vegetarian: false, course: 'In the pot' },
  { id: 'slow-dal', name: 'Slow-cooked dal', description: 'Black lentils simmered overnight on the cooling hearth, folded with butter and roasted tomato.', price: 790, vegetarian: true, course: 'In the pot' },
  { id: 'malabar-fish', name: 'Alleppey charred kingfish curry', description: 'Coconut milk, green mango, and curry leaves steeped gently in an earthen vessel.', price: 1520, vegetarian: false, course: 'In the pot' },
  { id: 'morel-pulao', name: 'Kashmiri gucchi & pine-nut pulao', description: 'Wild Himalayan morels braised with aged basmati, fennel pollen, and charred shallots.', price: 1440, vegetarian: true, course: 'In the pot' },

  { id: 'rose-kulfi', name: 'Rose and pistachio kulfi', description: 'Slow-reduced milk set with rose, finished with a scatter of pistachios and the scent of cardamom.', price: 590, vegetarian: true, course: 'Sweet finish & pairings' },
  { id: 'jaggery-tart', name: 'Smoked palm-jaggery tart', description: 'Dark spiced caramel with salted buffalo milk cream and roasted fenugreek.', price: 640, vegetarian: true, course: 'Sweet finish & pairings' },
  { id: 'kokum-highball', name: 'Charred Vetiver & Kokum (Zero-Proof)', description: 'Cold-steeped Goa kokum, vetiver root smoke, and sparkling spring water.', price: 520, vegetarian: true, pairing: true, course: 'Sweet finish & pairings' },
  { id: 'tamarind-negroni', name: 'Rye, Smoked Star Anise & Tamarind', description: 'Small-batch rye rested in charred oak with roasted tamarind reduction and bitter orange.', price: 980, vegetarian: true, pairing: true, course: 'Sweet finish & pairings' }
]

export const gallery = [
  { title: 'The dining room', image: 'room-detail', alt: 'An intimate dining room framed by a natural stone arch' },
  { title: 'At the table', image: 'tableware', alt: 'A close view of the handcrafted vessels at the table' },
  { title: 'An intimate corner', image: 'dining-room', alt: 'Walnut dining tables beneath glowing amber wall sconces' }
]

export const chapters = [
  { title: 'The ingredient.', label: 'In the hand', text: 'A cardamom pod breaks under the pestle. Coriander warms in a dry pan. The evening begins here, in the palm of a hand.', image: 'spice-work', alt: 'Hands working with aromatic Indian spices' },
  { title: 'The fire.', label: 'At the hearth', text: 'At the mouth of the tandoor, heat moves quickly. The cook listens for the hiss, turns the skewer and waits for the first dark edge.', image: 'hero', alt: 'Orange flames rise from the open hearth' },
  { title: 'The plate.', label: 'To the table', text: 'A final brush of ghee, a little acid, a pinch of salt. Each plate carries the warmth of the hearth into the dining room.', image: 'tikka', alt: 'Finished chicken tikka ready for the table' }
]

export const inr = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
