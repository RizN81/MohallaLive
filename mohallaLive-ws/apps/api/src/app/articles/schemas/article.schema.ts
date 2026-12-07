import { ArticleStatus, Category, Urgency } from '@mohalla-live-ws/shared-types';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { PointProp } from '../../common/geo.schemas';

@Schema({ collection: 'news_articles', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Article {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) author_id: Types.ObjectId;
  @Prop({ type: String, required: true, maxlength: 140 }) title: string;
  @Prop({ type: String, required: true, maxlength: 300 }) summary: string;
  @Prop({ type: String }) body?: string;
  @Prop({ type: String, enum: Object.values(Category), required: true }) category: Category;
  @Prop({ type: String, enum: Object.values(Urgency), default: Urgency.Low }) urgency: Urgency;
  @Prop(PointProp) location: { type: 'Point'; coordinates: [number, number] };
  @Prop({ type: String }) locality_name?: string;
  @Prop({ type: String }) ward_name?: string;
  @Prop({ type: String }) city?: string;
  @Prop({ type: [String], default: [] }) media_urls: string[];
  @Prop({ type: String, enum: Object.values(ArticleStatus), default: ArticleStatus.Pending }) status: ArticleStatus;
  @Prop({ type: Number, default: 0 }) active_votes: number;
  @Prop({ type: Number, default: 0 }) resolved_votes: number;
  @Prop({ type: Date }) expires_at?: Date;
}
export const ArticleSchema = SchemaFactory.createForClass(Article);
ArticleSchema.index({ location: '2dsphere' });
ArticleSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });
ArticleSchema.index({ status: 1, created_at: -1 });