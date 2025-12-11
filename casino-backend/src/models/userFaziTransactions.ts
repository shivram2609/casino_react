import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserFaziTransactions extends Model {
    public id!: number;
    public userId!: number;
    public amount!: number;
    public type!: string;
    public hash!: string;
    public gameSessionId!: string;
    public transactionId!: string;
    public roundId!: string;
    public gameId!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserFaziTransactions.init(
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
        hash: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        gameSessionId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        roundId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        transactionId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        gameId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "userFaziTransactions",
        tableName: "fazi_transactions",
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['transactionId', 'type']
            },
        ]
    }
);

UserFaziTransactions.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

export default UserFaziTransactions; 