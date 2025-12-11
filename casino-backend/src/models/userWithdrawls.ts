import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel"; // <-- Import User model

class UserWithdrawls extends Model {
  public id!: number;
  public userId!: number;
  public amount!: number;
  public status!: "PENDING" | "APPROVED" | "DECLINED";
  public transactionId!: string;
  public iban?: string;
  public expirationMonth?: string;
  public expirationYear?: string;
  public ipAddress?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserWithdrawls.init(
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
          key: "id", // foreign key relation to User.id
        },
        onDelete: "CASCADE", // Optional: delete withdrawals if user is deleted
      },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("PENDING", "APPROVED", "DECLINED"),
      allowNull: false,
      defaultValue: "PENDING",
    },
    
    // expirationMonth: {
    //   type: DataTypes.STRING,
    //   allowNull: true,
    // },
    // expirationYear: {
    //   type: DataTypes.STRING,
    //   allowNull: true,
    // },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "userWithdrawls",
    tableName: "user_withdrawls",
    timestamps: true,
  }
);

// Relationship setup
User.hasMany(UserWithdrawls, {
    foreignKey: "userId",
    as: "withdrawls",
});

UserWithdrawls.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

// Sync the table with the DB
// sequelize.sync({ alter: false }).then(() => {
//   console.log("✅ UserWithdrawls table is synchronized.");
// });

export default UserWithdrawls;
