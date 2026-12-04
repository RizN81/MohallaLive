import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, } from 'mongoose';
import { PointDef } from '../../common/geo.schemas';
@Schema({ collection: 'incident_verifications', timestamps: { createdAt: 'created_at', updatedAt: false } })
export class IncidentVerification {
  @Prop({ type: Types.ObjectId, ref: 'Article', required: true }) article_id: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) user_id: Types.ObjectId;
  @Prop({ enum: ['still_active', 'resolved'], required: true }) vote_type: string;
  @Prop({ type: PointDef, required: true, _id: false }) voter_location: { type: 'Point'; coordinates: [number, number] };
}
export const IncidentVerificationSchema = SchemaFactory.createForClass(IncidentVerification);
IncidentVerificationSchema.index({ article_id: 1, user_id: 1 }, { unique: true });
IncidentVerificationSchema.index({ voter_location: '2dsphere' });