import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserMascotTransactions extends Model {
    public id!: number;
    public userId!: number;
    public amount!: number;
    public type!: string;
    public transactionRef!: string;
    public gameRoundRef?: string;
    public gameId?: string;
    public sessionId?: string;
    public sessionAlternativeId?: string;
    public reason?: string;
    public chargeFreerounds?: number;
    public bonusId?: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserMascotTransactions.init(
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
        transactionRef: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        gameRoundRef: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        gameId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        sessionId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        sessionAlternativeId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reason: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        chargeFreerounds: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        bonusId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize,
        modelName: "userMascotTransactions",
        tableName: "mascot_transactions",
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['transactionRef', 'type']
            },
        ]
    }
);

UserMascotTransactions.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

export default UserMascotTransactions; 