import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel"; // <-- Import User model

class UserMFRefunds extends Model {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public transactionId!: string;
  public hash!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserMFRefunds.init(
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
    hash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "userMFRefunds",
    tableName: "mf_refunds",
    timestamps: true, // Enable createdAt, updatedAt columns
    indexes: [
      {
        unique: true,
        fields: ['transactionId']
      },
    ]
  }
);

// Relationship setup
UserMFRefunds.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});
// // Sync the model with the database (Auto table creation)
// sequelize.sync({force: false }).then(() => {
//   console.log("✅ UserMFRefunds table is synchronized.");
// });

export default UserMFRefunds;
