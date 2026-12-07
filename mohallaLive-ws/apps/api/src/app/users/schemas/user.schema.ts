import { Role } from '@mohalla-live-ws/shared-types';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'users', timestamps: { createdAt: 'created_at', updatedAt: false } })
export class User {
  @Prop({ type: String, required: true, unique: true }) firebase_uid: string;
  @Prop({ type: String }) name?: string;
  @Prop({ type: String, unique: true, sparse: true }) phone_or_email?: string;
  @Prop({ type: String, enum: Object.values(Role), default: Role.Citizen }) role: Role;
  @Prop({ type: String }) ward_id?: string;
}
export const UserSchema = SchemaFactory.createForClass(User);