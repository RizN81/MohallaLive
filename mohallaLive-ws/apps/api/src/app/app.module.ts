import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { AlertsModule } from "./alerts/alerts.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ArticlesModule } from "./articles/articles.module";
import { AuthModule } from "./auth/auth.module";
import { FirebaseService } from "./auth/firebase.service";
import { UsersModule } from "./users/users.module";
import { VerificationsModule } from "./verifications/verifications.module";
import { WardsModule } from "./wards/wards.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        uri: c.getOrThrow("MONGODB_URI"),
        autoIndex: false,
      }),
    }),
    AuthModule,
    UsersModule,
    WardsModule,
    AlertsModule,
    VerificationsModule,
    ArticlesModule,
  ],
  controllers: [AppController],
  providers: [FirebaseService, AppService],
})
export class AppModule {}
