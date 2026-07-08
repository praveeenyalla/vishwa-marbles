import { Request, Response } from 'express';
import Book from '../models/Book';
import Page from '../models/Page';

// --- BOOK CONTROLLERS ---

export const createBook = async (req: Request, res: Response) => {
  const { title, description, coverImage, order } = req.body;
  try {
    const bookCount = await Book.countDocuments();
    const newBook = new Book({
      title,
      description,
      coverImage,
      order: order !== undefined ? order : bookCount,
    });
    await newBook.save();
    return res.status(201).json(newBook);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getBooks = async (req: Request, res: Response) => {
  try {
    const books = await Book.find().sort({ order: 1 });
    return res.status(200).json(books);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getBookById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    const pages = await Page.find({ bookId: id }).sort({ order: 1 });
    return res.status(200).json({ book, pages });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateBook = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, coverImage, order, isActive } = req.body;
  try {
    const book = await Book.findByIdAndUpdate(
      id,
      { title, description, coverImage, order, isActive },
      { new: true }
    );
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    return res.status(200).json(book);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteBook = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    // Delete all associated pages
    await Page.deleteMany({ bookId: id });
    return res.status(200).json({ message: 'Book and all its pages deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// --- PAGE CONTROLLERS ---

export const addPage = async (req: Request, res: Response) => {
  const { bookId } = req.params;
  const { front, back } = req.body;
  try {
    const pageCount = await Page.countDocuments({ bookId });
    const newPage = new Page({
      bookId,
      order: pageCount + 1, // 1-indexed pages
      front: front || { images: [], tags: [] },
      back: back || { images: [], tags: [] }
    });
    await newPage.save();
    return res.status(201).json(newPage);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updatePage = async (req: Request, res: Response) => {
  const { pageId } = req.params;
  const { front, back, order } = req.body;
  try {
    const page = await Page.findByIdAndUpdate(
      pageId,
      { front, back, order },
      { new: true }
    );
    if (!page) {
      return res.status(404).json({ message: 'Page not found' });
    }
    return res.status(200).json(page);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deletePage = async (req: Request, res: Response) => {
  const { pageId } = req.params;
  try {
    const page = await Page.findById(pageId);
    if (!page) {
      return res.status(404).json({ message: 'Page not found' });
    }
    const bookId = page.bookId;
    const order = page.order;

    await Page.findByIdAndDelete(pageId);

    // Adjust order for subsequent pages
    await Page.updateMany(
      { bookId, order: { $gt: order } },
      { $inc: { order: -1 } }
    );

    return res.status(200).json({ message: 'Page deleted and order adjusted' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const reorderPages = async (req: Request, res: Response) => {
  const { bookId } = req.params;
  const { pageOrders } = req.body; // Array of { id: string, order: number }
  try {
    if (!Array.isArray(pageOrders)) {
      return res.status(400).json({ message: 'pageOrders must be an array of { id, order }' });
    }

    const promises = pageOrders.map((po) =>
      Page.findByIdAndUpdate(po.id, { order: po.order })
    );
    await Promise.all(promises);

    const updatedPages = await Page.find({ bookId }).sort({ order: 1 });
    return res.status(200).json(updatedPages);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const duplicatePage = async (req: Request, res: Response) => {
  const { pageId } = req.params;
  try {
    const sourcePage = await Page.findById(pageId);
    if (!sourcePage) {
      return res.status(404).json({ message: 'Source page not found' });
    }

    const bookId = sourcePage.bookId;
    const targetOrder = sourcePage.order + 1;

    // Shift all pages at or above targetOrder up by 1
    await Page.updateMany(
      { bookId, order: { $gte: targetOrder } },
      { $inc: { order: 1 } }
    );

    // Create duplicated page
    const duplicatedPage = new Page({
      bookId,
      order: targetOrder,
      front: sourcePage.front,
      back: sourcePage.back
    });
    await duplicatedPage.save();

    return res.status(201).json(duplicatedPage);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
