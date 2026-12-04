import * as dotenv from 'dotenv';
import mongoose from 'mongoose';
import { GeofencedAlertSchema } from '../../apps/api/src/app/alerts/schemas/alert.schema';
import { ArticleSchema } from '../../apps/api/src/app/articles/schemas/article.schema';
import { IncidentVerificationSchema } from '../../apps/api/src/app/verifications/schemas/verification.schema';
dotenv.config();
const models = [
  mongoose.model('Article', ArticleSchema, 'news_articles'),
  mongoose.model('IncidentVerification', IncidentVerificationSchema, 'incident_verifications'),
  mongoose.model('GeofencedAlert', GeofencedAlertSchema, 'geofenced_alerts'),
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI!);
  for (const m of models) {
    await m.createCollection().catch(() => undefined);   // ignore "already exists"
    await m.syncIndexes();
    console.log(m.collection.name, (await m.collection.indexes()).map(i => i.name));
  }
  await mongoose.disconnect();
})();