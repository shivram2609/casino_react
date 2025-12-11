import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

class Subscriber extends Model {
    public id!: number;
    public email!: string;
    public createdAt!: Date;
    public updatedAt!: Date;
}

Subscriber.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            // unique: true,
            validate: {
                isEmail: true, // Validates email format
            },
        },
    },
    {
        sequelize,
        modelName: "subscriber",
        tableName: "subscribers",
        timestamps: true,
    }
);

// Sync the model with the database (Auto table creation)
// sequelize.sync({ force: false }).then(() => {
//     console.log("✅ Subscribe table is synchronized.");
//   });

export default Subscriber;
