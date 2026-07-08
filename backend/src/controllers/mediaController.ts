import { Request, Response } from 'express';
import Media from '../models/Media';
import { handleUpload } from '../middlewares/upload';
import fs from 'fs';
import path from 'path';

export const uploadMedia = async (req: Request, res: Response) => {
  try {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: 'No files uploaded.' });
    }

    const files = req.files as Express.Multer.File[];
    const folder = (req.body.folder as string) || '/';

    const uploadPromises = files.map(async (file) => {
      const fileUrl = await handleUpload(file);
      
      // Determine file type
      let fileType = 'image';
      if (file.mimetype.startsWith('video/')) {
        fileType = 'video';
      } else if (file.mimetype === 'application/pdf') {
        fileType = 'pdf';
      } else if (file.originalname.endsWith('.glb') || file.originalname.endsWith('.gltf')) {
        fileType = '3d';
      }

      const media = new Media({
        url: fileUrl,
        filename: file.originalname,
        fileType,
        folder,
        size: file.size,
      });

      await media.save();
      return media;
    });

    const savedMediaList = await Promise.all(uploadPromises);
    return res.status(201).json(savedMediaList);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMedia = async (req: Request, res: Response) => {
  const { folder, search, type } = req.query;
  try {
    const query: any = {};

    if (folder) {
      query.folder = folder;
    }
    if (type) {
      query.fileType = type;
    }
    if (search) {
      query.filename = { $regex: search, $options: 'i' };
    }

    const mediaList = await Media.find(query).sort({ createdAt: -1 });
    return res.status(200).json(mediaList);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getFolders = async (req: Request, res: Response) => {
  try {
    const folders = await Media.distinct('folder');
    // Ensure root folder '/' is included, and remove empty ones
    const folderList = Array.from(new Set(['/', ...folders.filter(Boolean)]));
    return res.status(200).json(folderList);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteMedia = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const media = await Media.findById(id);
    if (!media) {
      return res.status(404).json({ message: 'Media not found.' });
    }

    // If local storage, delete local file
    if (media.url.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '../../', media.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Media.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Media file deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
