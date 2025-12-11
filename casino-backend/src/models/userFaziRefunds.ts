import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserFaziRefunds extends Model {
    public id!: number;
    public userId!: number;
    public amount!: number;
    public transactionId!: string;
    public hash!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserFaziRefunds.init(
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
        modelName: "userFaziRefunds",
        tableName: "fazi_refunds",
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['transactionId']
            },
        ]
    }
);

UserFaziRefunds.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

export default UserFaziRefunds; 