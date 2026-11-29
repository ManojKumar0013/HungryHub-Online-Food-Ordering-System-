const photos = {
  rice: '1563379091339-03b21ab4a4f8',
  curry: '1585937421612-70a008356fbe',
  grill: '1599487488170-d11ec9c172f0',
  snack: '1601050690597-df0568f70950',
  dosa: '1668236543090-82eba5ee5976',
  coffee: '1509042239860-f550ce710b93',
  dessert: '1488477181946-6428a0291777',
  pizza: '1513104890138-7c749659a591',
};
export const catalogImage = (kind) => 'https://images.unsplash.com/photo-' + photos[kind] + '?auto=format&fit=crop&w=800&q=80';
