import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserMascotRollbacks extends Model {
    public id!: number;
    public userId!: number;
    public transactionRef!: string;
    public gameRoundRef?: string;
    public gameId?: string;
    public sessionId?: string;
    public sessionAlternativeId?: string;
    public bonusId?: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserMascotRollbacks.init(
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
        bonusId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize,
        modelName: "userMascotRollbacks",
        tableName: "mascot_rollbacks",
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['transactionRef']
            },
        ]
    }
);

UserMascotRollbacks.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

export default UserMascotRollbacks; 