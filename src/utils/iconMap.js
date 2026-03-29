// Maps icon name strings (stored in backend) to Ionicons names
export const ICON_OPTIONS = [
  { name: 'fast-food', label: 'Food' },
  { name: 'cafe', label: 'Cafe' },
  { name: 'pizza', label: 'Pizza' },
  { name: 'beer', label: 'Beer' },
  { name: 'wine', label: 'Wine' },
  { name: 'ice-cream', label: 'Ice Cream' },
  { name: 'restaurant', label: 'Restaurant' },
  { name: 'nutrition', label: 'Health' },
  { name: 'water', label: 'Water' },
  { name: 'bag-handle', label: 'Shopping' },
  { name: 'shirt', label: 'Clothing' },
  { name: 'diamond', label: 'Jewelry' },
  { name: 'phone-portrait', label: 'Phone' },
  { name: 'laptop', label: 'Laptop' },
  { name: 'tv', label: 'Electronics' },
  { name: 'headset', label: 'Headset' },
  { name: 'camera', label: 'Camera' },
  { name: 'watch', label: 'Watch' },
  { name: 'home', label: 'Home' },
  { name: 'car', label: 'Car' },
  { name: 'bicycle', label: 'Bicycle' },
  { name: 'medkit', label: 'Medical' },
  { name: 'bandage', label: 'Bandage' },
  { name: 'book', label: 'Book' },
  { name: 'school', label: 'School' },
  { name: 'fitness', label: 'Fitness' },
  { name: 'paw', label: 'Pet' },
  { name: 'flower', label: 'Flower' },
  { name: 'construct', label: 'Tools' },
  { name: 'color-palette', label: 'Art' },
  { name: 'musical-note', label: 'Music' },
  { name: 'game-controller', label: 'Game' },
  { name: 'gift', label: 'Gift' },
  { name: 'cart', label: 'Cart' },
  { name: 'cube', label: 'Box' },
  { name: 'flask', label: 'Chemical' },
];

export const getIconName = (iconName) => {
  if (!iconName) return 'cube';
  const found = ICON_OPTIONS.find((i) => i.name === iconName);
  return found ? found.name : 'cube';
};
