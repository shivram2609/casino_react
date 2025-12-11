import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import User from "./userModel";

class UserFaziPromotions extends Model {
    public id!: number;
    public faziPromotionId!: number;
    public name!: string;
    public integrationType!: number;
    public casinoId!: string;
    public currency!: string;
    public validFrom!: Date;
    public validTo!: Date;
    public freeRoundsCount!: number;
    public games!: string[];
    public externalPlayerIds!: string[];
    public betSelection!: string;
    public betLevel?: number;
    public betValue?: number;
    public status!: string; // 'active', 'cancelled', 'expired'
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserFaziPromotions.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        faziPromotionId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        integrationType: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        casinoId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        currency: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        validFrom: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        validTo: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        freeRoundsCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        games: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        externalPlayerIds: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        betSelection: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        betLevel: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        betValue: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'active',
        },
    },
    {
        sequelize,
        modelName: "userFaziPromotions",
        tableName: "fazi_promotions",
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['faziPromotionId']
            },
        ]
    }
);

export default UserFaziPromotions; 