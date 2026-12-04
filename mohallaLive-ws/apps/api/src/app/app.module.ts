import { WardsModule } from "./wards/wards.module";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { AlertsModule } from "./alerts/alerts.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ArticlesModule } from "./articles/articles.module";
import { VerificationsModule } from "./verifications/verifications.module";

@Module({
  imports: [
    WardsModule,
    AlertsModule,
    VerificationsModule,
    ArticlesModule,
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        uri: c.getOrThrow("MONGODB_URI"),
        autoIndex: false,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
