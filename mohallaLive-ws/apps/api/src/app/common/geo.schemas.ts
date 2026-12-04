import { raw } from '@nestjs/mongoose';

export const PointProp = raw({
  type: { type: String, enum: ['Point'], required: true },
  coordinates: { type: [Number], required: true }, // [lng, lat]
});

export const PolygonProp = raw({
  type: { type: String, enum: ['Polygon'], required: true },
  coordinates: { type: [[[Number]]], required: true },
});