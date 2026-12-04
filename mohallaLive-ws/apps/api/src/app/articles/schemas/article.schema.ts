
import { ArticleStatus, Category, Urgency } from '@mohalla-live-ws/shared-types';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
@Schema({ collection: 'news_articles', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Article {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) author_id: Types.ObjectId;
  @Prop({ required: true, maxlength: 140 }) title: string;
  @Prop({ required: true, maxlength: 300 }) summary: string;
  @Prop() body: string;
  @Prop({ enum: Object.values(Category), required: true }) category: Category;
  @Prop({ enum: Object.values(Urgency), default: Urgency.Low }) urgency: Urgency;
  @Prop({ type: { type: String, enum: ['Point'], required: true }, coordinates: { type: [Number], required: true } , _id: false })
  location: { type: 'Point'; coordinates: [number, number] };
  @Prop() locality_name: string;
  @Prop() ward_name: string;
  @Prop() city: string;
  @Prop({ type: [String], default: [] }) media_urls: string[];
  @Prop({ enum: Object.values(ArticleStatus), default: ArticleStatus.Pending }) status: ArticleStatus;
  @Prop({ default: 0 }) active_votes: number;
  @Prop({ default: 0 }) resolved_votes: number;
  @Prop() expires_at?: Date;
}
export const ArticleSchema = SchemaFactory.createForClass(Article);
ArticleSchema.index({ location: '2dsphere' });
ArticleSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });
ArticleSchema.index({ status: 1, created_at: -1 });