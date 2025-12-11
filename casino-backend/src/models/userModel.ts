import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import UserBalance from "./userBalance";

class User extends Model {
  public id!: number;
  public firstname!: string;
  public lastname!: string;
  public email!: string;
  public password!: string;
  public address!: string;
  public country!: string;
  public city!: string;
  public postal_code!: string;
  public verificationToken!: string | null;
  public isVerified!: boolean; // Add isVerified property
  public user_balance!: UserBalance;
  public phone!: string;
  public is_superuser!:boolean;
  is_reffered_by: any;

}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    firstname: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lastname: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // Add virtual field
    fullname: {
      type: DataTypes.VIRTUAL,
      get() {
        return `${this.firstname ?? ""} ${this.lastname ?? ""}`.trim();
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
      // unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,

    },
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    postal_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false, // User is not verified initially
    },
    verificationToken: {
      type: DataTypes.STRING,
      allowNull: true, // Stores token for verification
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true, // Stores token for verification
      // unique: true,
    },
    is_superuser:{
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_accountant:{
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_reffered_by:{
      type: DataTypes.STRING,
      allowNull:true,
    }
  },
  {
    sequelize,
    modelName: "user",
    tableName: "users",
    timestamps: true, // Enable createdAt, updatedAt columns
    indexes: [
      // {
      //   unique: true,
      //   fields: ['email']
      // },
      {
        unique: true,
        fields: ['phone']
      }
    ]
  }
);

// // Sync the model with the database (Auto table creation)
// sequelize.sync({alter: false }).then(() => {
//   console.log("✅ Users table is synchronized.");
// });

export default User;
