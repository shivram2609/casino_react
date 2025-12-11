import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel"; // Import user model for relations

class UserBalance extends Model {
  public id!: number;
  public userId!: number;
  public balance!: number;
  public bank_cash!: number;
}

UserBalance.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      unique: true, // Ensures one balance entry per user
    },
    balance: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 20.00, // Initial credits
    },
    
  },
  {
    sequelize,
    modelName: "user_balance",
    tableName: "user_balances",
    timestamps: true,
  }
);

// ✅ Fix: Define the association between User and UserBalance
User.hasOne(UserBalance, { foreignKey: "userId", as: "user_balance" });
UserBalance.belongsTo(User, { foreignKey: "userId", as: "user" });

// Sync the model with the database (Auto table creation)
// sequelize.sync({ force: false }).then(() => {
//   console.log("✅ Balance table is synchronized.");
// });

export default UserBalance;
