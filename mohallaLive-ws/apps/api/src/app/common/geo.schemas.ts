
export const PointDef = {
  type: { type: String, enum: ['Point'], required: true },
  coordinates: { type: [Number], required: true },   // [lng, lat]
};
export const PolygonDef = {
  type: { type: String, enum: ['Polygon'], required: true },
  coordinates: { type: [[[Number]]], required: true },
};