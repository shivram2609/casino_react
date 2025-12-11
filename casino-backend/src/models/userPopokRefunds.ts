import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserPopokRefunds extends Model {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public transactionId!: string;
  public hash!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserPopokRefunds.init(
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
    modelName: "userPopokRefunds",
    tableName: "popok_refunds",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['transactionId']
      },
    ]
  }
);

UserPopokRefunds.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

export default UserPopokRefunds; 