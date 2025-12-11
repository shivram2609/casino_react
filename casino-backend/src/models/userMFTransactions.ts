import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel"; // <-- Import User model

class UserMFTransactions extends Model {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public type!: string;
  public kind!: string;
  public hash!: string;
  public gameSessionId!: string;
  public transactionId!: string;
  public roundId!: string;
  public gameId!: string;
  public isRoundFinished!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserMFTransactions.init(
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
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    kind: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    hash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    gameSessionId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    roundId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    gameId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    isRoundFinished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "userMFTransactions",
    tableName: "mf_transactions",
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
UserMFTransactions.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});
// // Sync the model with the database (Auto table creation)
// sequelize.sync({force: false }).then(() => {
//   console.log("✅ UserMFTransactions table is synchronized.");
// });

export default UserMFTransactions;
