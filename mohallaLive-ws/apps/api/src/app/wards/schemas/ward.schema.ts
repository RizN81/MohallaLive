import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'wards' })
export class Ward {
  @Prop({ required: true, unique: true }) ward_id: string;
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) city: string;
  @Prop({ type: Object, required: true }) geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: unknown;
  };
}
export const WardSchema = SchemaFactory.createForClass(Ward);
WardSchema.index({ geometry: '2dsphere' });
WardSchema.index({ city: 1, name: 1 });