import { Request, Response } from 'express';
import User from '../models/userModel';

// GET /api/admin/users
export const getUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'email', 'firstname', 'lastname', 'phone'],
            order: [['email', 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
}; 