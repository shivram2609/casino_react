import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD as string,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false, // Disable SQL logging
  }
);

// Function to test database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to MySQL database.");
    await sequelize.sync({ alter: true }); 
    console.log('✅ All models were synchronized successfully.');
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
  }
};

connectDB();

export default sequelize;
