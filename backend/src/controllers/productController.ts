import { Request, Response } from 'express';
import Product from '../models/Product';

export const createProduct = async (req: Request, res: Response) => {
  const { name, category, description, images, price, stock, featured, tags } = req.body;
  try {
    const newProduct = new Product({
      name,
      category,
      description,
      images,
      price,
      stock,
      featured: featured || false,
      tags,
    });
    await newProduct.save();
    return res.status(201).json(newProduct);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getProducts = async (req: Request, res: Response) => {
  const { category, search, featured, limit } = req.query;
  try {
    const query: any = {};

    if (category) {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }
    if (featured === 'true') {
      query.featured = true;
    }

    let productsQuery = Product.find(query).sort({ createdAt: -1 });

    if (limit) {
      productsQuery = productsQuery.limit(parseInt(limit as string));
    }

    const products = await productsQuery;
    return res.status(200).json(products);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(200).json(product);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, category, description, images, price, stock, featured, tags } = req.body;
  try {
    const product = await Product.findByIdAndUpdate(
      id,
      { name, category, description, images, price, stock, featured, tags },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(200).json(product);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
