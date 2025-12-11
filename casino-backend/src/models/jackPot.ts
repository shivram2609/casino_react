import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

class Jackpot extends Model {
  public id!: number;
  public mega_jackpot!: number;
  public major_jackpot!: number;
  public minor_jackpot!: number;
}

Jackpot.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    mega_jackpot: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
    major_jackpot: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
    minor_jackpot: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
  },
  {
    sequelize,
    modelName: "jackpot",
    tableName: "jackpot",
    timestamps: true,
  }
);


export default Jackpot;
