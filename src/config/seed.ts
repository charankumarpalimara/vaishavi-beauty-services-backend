import { AdminModel, CategoryModel, ServiceModel, BannerModel, SlotModel, BookingModel } from "../models/index.js";
import {
  INITIAL_CATEGORIES,
  INITIAL_SERVICES,
  INITIAL_BOOKINGS,
  DEFAULT_SLOT_SETTINGS,
  DEFAULT_BANNERS,
  DEFAULT_ADMIN,
} from "../data/mockData.js";
import logger from "../utils/logger.js";

export const seedDatabase = async (): Promise<void> => {
  try {
    // 1. Seed Admin
    const adminCount = await AdminModel.countDocuments();
    if (adminCount === 0) {
      await AdminModel.create(DEFAULT_ADMIN);
      logger.info("🌱 Seeded default admin into MongoDB.");
    }

    // 2. Seed Categories
    const categoryCount = await CategoryModel.countDocuments();
    if (categoryCount === 0) {
      await CategoryModel.insertMany(INITIAL_CATEGORIES);
      logger.info(`🌱 Seeded ${INITIAL_CATEGORIES.length} categories into MongoDB.`);
    }

    // 3. Seed Services
    const serviceCount = await ServiceModel.countDocuments();
    if (serviceCount === 0) {
      await ServiceModel.insertMany(INITIAL_SERVICES);
      logger.info(`🌱 Seeded ${INITIAL_SERVICES.length} services into MongoDB.`);
    }

    // 4. Seed Slots
    const slotCount = await SlotModel.countDocuments();
    if (slotCount === 0) {
      await SlotModel.create(DEFAULT_SLOT_SETTINGS);
      logger.info("🌱 Seeded default slot settings into MongoDB.");
    }

    // 5. Seed Banners
    const bannerCount = await BannerModel.countDocuments();
    if (bannerCount === 0) {
      await BannerModel.insertMany(DEFAULT_BANNERS);
      logger.info(`🌱 Seeded ${DEFAULT_BANNERS.length} banners into MongoDB.`);
    }

    // 6. Seed Bookings
    const bookingCount = await BookingModel.countDocuments();
    if (bookingCount === 0) {
      await BookingModel.insertMany(INITIAL_BOOKINGS);
      logger.info(`🌱 Seeded ${INITIAL_BOOKINGS.length} bookings into MongoDB.`);
    }
  } catch (err) {
    logger.warn("⚠️ Could not verify/seed initial database records:", err);
  }
};
