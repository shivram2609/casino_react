import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserActivity extends Model {
  public id!: number;
  public userId!: number;
  public gameName!: string;
  public result!: string; // 'win' or 'lose'
  public amount!: number;
  public timestamp!: Date;
}

UserActivity.init(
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
    },
    gameName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    result: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    winAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false, // Amount won/lost
    },
    betAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false, // Bet amount
    },

    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "user_activity",
    tableName: "user_activities",
    timestamps: true,
  }
);

UserActivity.belongsTo(User, { foreignKey: "userId" });

// // Sync the model with the database (Auto table creation)
// sequelize.sync({ force: false }).then(() => {
//   console.log("✅ Activity table is synchronized.");
// });


export default UserActivity;
