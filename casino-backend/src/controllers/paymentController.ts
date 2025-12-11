import { Request, Response } from "express";
import { CustomRequest } from "../types";
import { config } from "../config/config";
import UserTransactions from "../models/userTransactions";
import UserBalance from "../models/userBalance";
import * as xmlbuilder from "xmlbuilder";
import { parseStringPromise } from 'xml2js';
import axios from "axios";
import User from "../models/userModel";
import UserWithdrawls from "../models/userWithdrawls";
import UserBankDetails from "../models/userBankDetails";

export const createWithdrawRequest = async (req: CustomRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id; // assuming auth middleware sets req.user
    const { amount, iban, ip_address } = req.body;
    // const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    // console.log("IP Address:", req.connection.remoteAddress);
    // return
    const userBankDetails = await UserBankDetails.findOne({ where: { userId } });
    if (!userBankDetails) {
      await UserBankDetails.create({ userId, iban });
    }else{
      await UserBankDetails.update({ iban }, { where: { userId } });
    }
    if (!amount) res.status(400).json({ error: "Amount is required." });
    const userBalance = await UserBalance.findOne({ where: { userId } });
    if (!userBalance) {
      res.status(404).json({ message: "Balance not found" });
      return;
    }
    const currentBalance = parseFloat(userBalance.balance.toString());
    userBalance.balance = currentBalance - parseFloat(amount);
    await userBalance.save();
    // if (amount <= 2000 && (!expirationMonth || !expirationYear)) {
    //   return res.status(400).json({ error: "Card expiry month and year are required for card withdrawals." });
    // }

    // if (amount > 2000 && !iban) {
    //   return res.status(400).json({ error: "IBAN is required for bank transfers above €2000." });
    // }

    const withdrawal = await UserWithdrawls.create({
      userId,
      amount,
      // iban: iban,
      ipAddress: ip_address,
    });

    res.status(201).json({ success: true, withdrawal });
    return;
  } catch (error) {
    console.error("Withdrawal Error:", error);
    res.status(500).json({ error: "Failed to create withdrawal request." });
  }
};

export const getAllWithdrawals = async (req: CustomRequest, res: Response): Promise<void> => {
  try {
    const withdrawals = await UserWithdrawls.findAll({
      include: [{ association: "user" }],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json({ success: true, withdrawals });
    return;
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch withdrawals." });
  }
};

export const updateWithdrawalStatus = async (req: CustomRequest, res: Response): Promise<void> => {
  const { id, status } = req.body;
  if (!["APPROVED", "DECLINED"].includes(status)) {
    res.status(400).json({ success: false, message: "Invalid status" });
    return
  }

  try {
    const withdrawal = await UserWithdrawls.findByPk(id);
    if (!withdrawal) {
      res.status(404).json({ success: false, message: "Withdrawal not found" });
      return;
    }
    const userBalance = await UserBalance.findOne({ where: { userId: withdrawal.userId } });
    if (!userBalance) {
      res.status(404).json({ success: false, message: "User balance not found" });
      return;
    }
    const currentBalance = parseFloat(userBalance.balance.toString());
    if (status === "DECLINED") {
      userBalance.balance = currentBalance + parseFloat(withdrawal.amount.toString());
    }
    await userBalance.save();
    // Update the withdrawal status
    withdrawal.status = status;
    await withdrawal.save();

    res.json({ success: true });
    return;
  } catch (err) {
    console.error("Status update error:", err);
    res.status(500).json({ success: false });
    return;
  }
};

export const getUserBankDetails = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  try {
    const bankDetails = await UserBankDetails.findOne({ where: { userId } });
    if (!bankDetails) {
      res.status(404).json({ message: "Bank details not found" });
      return;
    }
    res.status(200).json({ success: true, bankDetails });
  } catch (error) {
    console.error("Error fetching bank details:", error);
    res.status(500).json({ message: "Error fetching bank details" });
  }
}

export const getAllUserBankDetails = async (req: CustomRequest, res: Response): Promise<void> => {
  try {
    const bankDetails = await UserBankDetails.findAll({
      include: [{ association: "user" }],
      order: [["createdAt", "DESC"]],
    });;
    if (!bankDetails) {
      res.status(404).json({ message: "Bank details not found" });
      return;
    }
    res.status(200).json({ success: true, bankDetails });
  } catch (error) {
    console.error("Error fetching bank details:", error);
    res.status(500).json({ message: "Error fetching bank details" });
  }
}

export const initiatePayment = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const getClientUrl = (req: Request) => {
    const origin = req.headers.origin;
    console.log('Origin:', origin);
    console.log('Client:', req.body?.client);
    // const client = req.body?.client;
    // console.log('Client:', client);
    const clientFromBody = (req.body?.client || "").toLowerCase();
  
    if (origin) {
      if (origin.includes('betstream.casino')) return 'https://betstream.casino';
      if (origin.includes('betstream.ie')) return 'https://betstream.ie';
    }
  
    if (clientFromBody) {
      if (clientFromBody === 'betstream_casino') return 'https://betstream.casino';
      if (clientFromBody === 'betstream_ie') return 'https://betstream.ie';
    }
  
    return config.clientUrl; // default fallback
  };
  
  // Usage inside your route
  const clientUrl = getClientUrl(req);
  // Select API credentials based on the origin or client
  let apiLogin = process.env.API_LOGIN_DEFAULT || "";
  let apiPassword = process.env.API_PASSWORD_DEFAULT || "";
  let apiUrl = process.env.STAGING_GENESIS_BASE_URL || "";
  let terminalToken = process.env.DEFAULT_TERMINAL_TOKEN || "";
  if (clientUrl.includes("betstream.casino")) {
    apiLogin = process.env.API_LOGIN_CASINO || "";
    apiPassword = process.env.API_PASSWORD_CASINO || "";
    apiUrl = process.env.GENESIS_BASE_URL || "";
    terminalToken = process.env.TERMINAL_TOKEN || "";
  } else if (clientUrl.includes("betstream.ie")) {
    apiLogin = process.env.API_LOGIN_IE || "";
    apiPassword = process.env.API_PASSWORD_IE || "";
    apiUrl = process.env.GENESIS_BASE_URL || "";
    terminalToken = process.env.TERMINAL_TOKEN || "";
  }

  console.log('User ID:', userId);
  const { amount, user, currency, country } = req.body;
  // console.log(amount);
  const formattedAmount = Math.round(parseFloat(amount) * 100);
  try {
    // Fetch existing user
    const existingUser = await User.findOne({ where: { id: userId } });

    if (!existingUser) {
      res.status(400).json({ error: "User not found" });
      return;
    }

    // Check and update missing user details
    const updatedUserDetails = {
      firstname: existingUser.firstname && existingUser.firstname.trim() !== "" ? existingUser.firstname : user.firstname,
      lastname: existingUser.lastname && existingUser.lastname.trim() !== "" ? existingUser.lastname : user.lastname,
      email: existingUser.email && existingUser.email.trim() !== "" ? existingUser.email : user.email,
      phone: existingUser.phone && existingUser.phone.trim() !== "" ? existingUser.phone : user.phone,
      address: existingUser.address && existingUser.address.trim() !== "" ? existingUser.address : user.address,
      postal_code: existingUser.postal_code && existingUser.postal_code.trim() !== "" ? existingUser.postal_code : user.postal_code,
      city: existingUser.city && existingUser.city.trim() !== "" ? existingUser.city : user.city,
      country: existingUser.country && existingUser.country.trim() !== "" ? existingUser.country : user.country,
    };

    // Ensure required fields are provided
    if (!updatedUserDetails.firstname || !updatedUserDetails.lastname ) {
      res.status(400).json({ error: "All user details (first name, last name) are required." });
      return;
    }

    // Update user details only if any of them were missing
    if (
      !existingUser.firstname || existingUser.firstname.trim() === "" ||
      !existingUser.lastname || existingUser.lastname.trim() === "" ||
      !existingUser.email || existingUser.email.trim() === "" ||
      !existingUser.phone || existingUser.phone.trim() === "" ||
      !existingUser.address || existingUser.address.trim() === "" ||
      !existingUser.postal_code || existingUser.postal_code.trim() === "" ||
      !existingUser.city || existingUser.city.trim() === "" ||
      !existingUser.country || existingUser.country.trim() === ""
    ) {
      await existingUser.update({
        firstname: updatedUserDetails.firstname,
        lastname: updatedUserDetails.lastname,
        // email: updatedUserDetails.email,
        phone: updatedUserDetails.phone,
        address: updatedUserDetails.address,
        postal_code: updatedUserDetails.postal_code,
        city: updatedUserDetails.city,
        country: updatedUserDetails.country,
      });

      console.log("User details updated:", updatedUserDetails);
    }
    const txid = `txn_${Date.now()}`
    const xmlObj = {
      wpf_payment: {
        transaction_id: txid,
        usage: 'Deposit',
        description: 'Betstream',
        notification_url: `${config.serverUrl}/api/payment/notification`,
        return_success_url: `${clientUrl}/payment/status?status=APPROVED&txid=${txid}&amount=${amount}`,
        return_failure_url: `${clientUrl}/payment/status?status=FAILED&txid=${txid}&amount=${amount}`,
        return_cancel_url: `${clientUrl}/payment/status?status=CANCELLED&txid=${txid}&amount=${amount}`,
        // return_pending_url: `${config.clientUrl}/payment/status?status=PENDING&txid=${txid}&amount=${amount}`,
        amount: formattedAmount,
        token: terminalToken,
        currency: "EUR",
        customer_email: updatedUserDetails.email,
        customer_phone: updatedUserDetails.phone,
        remember_card: 'true',
        lifetime: '60',
        mode: "iframe",
        
        billing_address: {
          first_name: updatedUserDetails.firstname,
          last_name: updatedUserDetails.lastname,
          address1: updatedUserDetails.address,
          zip_code: updatedUserDetails.postal_code,
          city: updatedUserDetails.city,
          country: updatedUserDetails.country,
        },
    
        transaction_types: {
          transaction_type: [
            {
              '@name': 'sale3d',
              '@gaming': 'true'
            }
          ]
        }
      }
    };
    
  
    const xmlPayload = xmlbuilder.create(xmlObj).end({ pretty: true });
    console.log("XML Payload:", xmlPayload);
    // return
    // Send API request
    const response = await axios.post(
      `${apiUrl}/wpf`,
      xmlPayload,
      {
        auth: {
          username: apiLogin || "",
          password: apiPassword || "",
        },
        headers: {
          'Content-Type': 'text/xml'
        }
      }
    );

     // Parse the XML response
    const result = await parseStringPromise(response.data, {
      explicitArray: false,
      trim: true,
    });

    const paymentResponse = result.wpf_payment;

    const redirect_url = paymentResponse.redirect_url;
    console.log("Payment API Response:", paymentResponse);

    if (redirect_url) {
      // Store transaction details
      await UserTransactions.create({
        userId: userId,
        amount: amount,
        status: "PENDING",
        transactionId: paymentResponse.transaction_id,
        merchantRefNo: paymentResponse.unique_id,
      });
      res.json({ success: true, redirect_url: redirect_url});
    } else {
      res.status(400).json({ error: "Payment initiation failed", details: response.data });
    }
  } catch (error) {
    console.error("Error initiating payment:", error);
    res.status(500).json({ message: "Error initiating payment" });
  }
};

export const paymentNotification = async (req: CustomRequest, res: Response): Promise<void> => {
  console.log('📩 Emerchantpay Webhook received');

  try {
    const { wpf_transaction_id, wpf_status, payment_transaction_amount } = req.body;
    console.log('Received Payment Notification:', req.body);

    const existingTransaction = await UserTransactions.findOne({ where: { transactionId: wpf_transaction_id } });

    if (!existingTransaction) {
      console.log('Transaction not found, sending OK');
      res.status(200).send('Transaction not found, but OK');
      return;
    }

    if (existingTransaction.status !== 'PENDING') {
      console.log('Transaction already processed, sending OK');
      res.status(200).send('Transaction already processed, OK');
      return;
    }

    const userId = existingTransaction.userId;
    const userBalance = await UserBalance.findOne({ where: { userId } });

    if (!userBalance) {
      console.log('User balance missing, sending OK');
      res.status(200).send('User balance missing, but OK');
      return;
    }

    if (wpf_status === 'approved') {
      await existingTransaction.update({
        status: 'APPROVED',
        transactionId: wpf_transaction_id,
      });

      const updated_balance = parseFloat(userBalance.balance.toString() || "0") + parseFloat(payment_transaction_amount.toString()) / 100;
      await userBalance.update({ balance: updated_balance });

      console.log("Payment successful, balance updated:", updated_balance);
    } else {
      await existingTransaction.update({
        status: 'DECLINED',
        transactionId: wpf_transaction_id,
      });
      console.log("Payment declined and status updated.");
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error("Error handling payment notification:", error);

    if (!res.headersSent) {
      res.status(200).send('OK (Error during processing)');
    }
  }
};
