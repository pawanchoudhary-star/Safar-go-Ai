// Commercial Freight Truck Stock Images
export const TRUCK_IMAGES = {
  'Closed Container': 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80',
  'Open Body': 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=600&q=80',
  'Trailer': 'https://images.unsplash.com/photo-1586191582056-a60d5b512c1b?auto=format&fit=crop&w=600&q=80',
  'Refrigerated': 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=600&q=80',
  'default': 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80',
};

export const getTruckImage = (type) => {
  if (!type) return TRUCK_IMAGES.default;
  for (const key in TRUCK_IMAGES) {
    if (type.toLowerCase().includes(key.toLowerCase())) {
      return TRUCK_IMAGES[key];
    }
  }
  return TRUCK_IMAGES.default;
};

export const truckImages = {
  container: TRUCK_IMAGES['Closed Container'],
  openBody: TRUCK_IMAGES['Open Body'],
  trailer: TRUCK_IMAGES['Trailer'],
  refrigerated: TRUCK_IMAGES['Refrigerated'],
  default: TRUCK_IMAGES.default,
};

export default truckImages;
