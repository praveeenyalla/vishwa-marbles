import { Request, Response } from 'express';
import Settings from '../models/Settings';

export const getSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      // Create default settings if none exists
      settings = new Settings();
      await settings.save();
    }
    return res.status(200).json(settings);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings(req.body);
    } else {
      // Update fields
      Object.assign(settings, req.body);
    }
    await settings.save();
    return res.status(200).json(settings);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
