import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel"; // <-- Import User model

class UserBankDetails extends Model {
  public id!: number;
  public userId!: number;
  public iban?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserBankDetails.init(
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
        iban: {
            type: DataTypes.STRING,
            allowNull: true,
            },
    },
    {
        sequelize,
        modelName: "UserBankDetails",
        tableName: "user_bank_details",
        timestamps: true,
    }
);

// Relationship setup
User.hasMany(UserBankDetails, {
    foreignKey: "userId",
    as: "user_bank_details",
});

UserBankDetails.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

// // Sync the table with the DB
// sequelize.sync({ force: false }).then(() => {
//   console.log("✅ UserBankDetails table is synchronized.");
// });

export default UserBankDetails;