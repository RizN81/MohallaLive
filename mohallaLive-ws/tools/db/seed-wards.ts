import * as dotenv from 'dotenv';
import { readFileSync } from 'fs';
import mongoose from 'mongoose';
import { WardSchema } from '../../apps/api/src/app/wards/schemas/ward.schema';
dotenv.config();
const file = process.argv[2] ?? 'data/wards.geojson';
const city = process.env.SEED_CITY ?? 'Nashik';
const NAME_KEYS = ['name', 'Name', 'NAME', 'ward_name', 'WARD_NAME', 'ward', 'Ward', 'prabhag', 'PRABHAG'];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const pickName = (p: Record<string, unknown> = {}) => {
  const k = NAME_KEYS.find(k => p[k] != null && String(p[k]).trim() !== '');
  return k ? String(p[k]).trim() : undefined;
};

(async () => {
  const fc = JSON.parse(readFileSync(file, 'utf8'));
  const features = (fc.features ?? []).filter((f: any) =>
    ['Polygon', 'MultiPolygon'].includes(f?.geometry?.type));
  if (!features.length) throw new Error('No Polygon/MultiPolygon features found');
  console.log('First feature properties:', features[0].properties);

  const docs = features.map((f: any, i: number) => {
    const name = pickName(f.properties) ?? `Ward ${i + 1}`;
    return { ward_id: `ward_${slug(city)}_${slug(name)}`, name, city, geometry: f.geometry };
  });

  await mongoose.connect(process.env.MONGODB_URI!);
  const Ward = mongoose.model('Ward', WardSchema, 'wards');
  await Ward.syncIndexes();
  const res = await Ward.bulkWrite(
    docs.map((d: any) => ({ updateOne: { filter: { ward_id: d.ward_id }, update: { $set: d }, upsert: true } })),
  );
  console.log(`Seeded ${docs.length} wards (upserted ${res.upsertedCount}, modified ${res.modifiedCount})`);
  await mongoose.disconnect();
})().catch(e => { console.error(e.message); process.exit(1); });