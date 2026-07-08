import { Request, Response } from 'express';
import Enquiry from '../models/Enquiry';
import { createObjectCsvStringifier } from 'csv-writer';

export const createEnquiry = async (req: Request, res: Response) => {
  const { name, phone, email, projectType, budget, message } = req.body;
  try {
    const newEnquiry = new Enquiry({
      name,
      phone,
      email,
      projectType,
      budget,
      message,
    });
    await newEnquiry.save();
    return res.status(201).json(newEnquiry);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getEnquiries = async (req: Request, res: Response) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    return res.status(200).json(enquiries);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateEnquiryStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, replied, replyMessage } = req.body;
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status, replied, replyMessage },
      { new: true }
    );
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.status(200).json(enquiry);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const exportEnquiriesCSV = async (req: Request, res: Response) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'name', title: 'NAME' },
        { id: 'phone', title: 'PHONE' },
        { id: 'email', title: 'EMAIL' },
        { id: 'projectType', title: 'PROJECT TYPE' },
        { id: 'budget', title: 'BUDGET' },
        { id: 'message', title: 'MESSAGE' },
        { id: 'status', title: 'STATUS' },
        { id: 'replied', title: 'REPLIED' },
        { id: 'replyMessage', title: 'REPLY MESSAGE' },
        { id: 'createdAt', title: 'DATE CREATED' },
      ]
    });

    const csvHeader = csvStringifier.getHeaderString();
    const csvRecords = csvStringifier.stringifyRecords(
      enquiries.map((enq) => ({
        name: enq.name,
        phone: enq.phone,
        email: enq.email,
        projectType: enq.projectType,
        budget: enq.budget,
        message: enq.message,
        status: enq.status,
        replied: enq.replied ? 'Yes' : 'No',
        replyMessage: enq.replyMessage || '',
        createdAt: enq.createdAt.toISOString(),
      }))
    );

    const csvContent = csvHeader + csvRecords;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=enquiries.csv');
    return res.status(200).send(csvContent);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
