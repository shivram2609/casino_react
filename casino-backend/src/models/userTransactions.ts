import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import UserBalance from "./userBalance";

class UserTransactions extends Model {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public status!: "PENDING" | "APPROVED" | "DECLINED";
  public transactionId!: string;
  public merchantRefNo!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserTransactions.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM("PENDING", "APPROVED", "DECLINED"),
        allowNull: false,
        defaultValue: "PENDING"
    },
    transactionId: {
      type: DataTypes.STRING,
      allowNull: false,
      // unique: true,
    },
    merchantRefNo: {
        type: DataTypes.STRING,
        allowNull: false,
        // unique: true,
    },
  },
  {
    sequelize,
    modelName: "userTransactions",
    tableName: "transactions",
    timestamps: true, // Enable createdAt, updatedAt columns
    indexes: [
      {
        unique: true,
        fields: ['transactionId']
      },
      {
        unique: true,
        fields: ['merchantRefNo']
      }
    ]
  }
);

// // Sync the model with the database (Auto table creation)
// sequelize.sync({force: false }).then(() => {
//   console.log("✅ UserTransactions table is synchronized.");
// });

export default UserTransactions;
