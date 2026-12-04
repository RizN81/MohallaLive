import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { PolygonProp } from '../../common/geo.schemas';


@Schema({ collection: 'geofenced_alerts', timestamps: { createdAt: 'created_at', updatedAt: false } })
export class GeofencedAlert {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) admin_id: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) message: string;
  @Prop(PolygonProp) target_polygon: { type: 'Polygon'; coordinates: number[][][] };
  @Prop({ default: 0 }) sent_count: number;
}
export const GeofencedAlertSchema = SchemaFactory.createForClass(GeofencedAlert);
GeofencedAlertSchema.index({ target_polygon: '2dsphere' });