import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

class BankCash extends Model {
  public id!: number;
  public amount!: number; // Global bank cash
}

BankCash.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 1000.00, // Initial value for bank cash
    },
  },  
  {
    sequelize,
    modelName: "bank_cash",
    tableName: "bank_cash",
    timestamps: true,
  }
);

// // Ensure that only one row exists for `bank_cash`
// BankCash.sync({ alter: true }).then(async () => {
//   const existingBankCash = await BankCash.findOne();
//   if (!existingBankCash) {
//     await BankCash.create({ amount: 1000.0 }); // Set initial bank cash if not exists
//   }12
//   console.log("✅ BankCash table is synchronized.");
// });

export default BankCash;
