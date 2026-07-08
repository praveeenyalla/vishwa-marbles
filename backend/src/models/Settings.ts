import { Schema, model } from 'mongoose';

const SettingsSchema = new Schema(
  {
    logo: { type: String, default: '' },
    theme: {
      primaryColor: { type: String, default: '#090909' },
      secondaryColor: { type: String, default: '#C9A54D' },
      isDark: { type: Boolean, default: true }
    },
    colors: {
      jetBlack: { type: String, default: '#090909' },
      marbleWhite: { type: String, default: '#F6F6F6' },
      gold: { type: String, default: '#C9A54D' },
      darkGrey: { type: String, default: '#1E1E1E' },
      accentWhite: { type: String, default: '#FFFFFF' }
    },
    fonts: {
      headingFont: { type: String, default: 'Outfit' },
      bodyFont: { type: String, default: 'Inter' }
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' }
    },
    seo: {
      title: { type: String, default: 'Vishwa Marbles - Premium Granite, Marble & Sanitary Ware' },
      description: { type: String, default: 'High-end marble, granite, tiles, sanitary ware, and custom interior solutions.' },
      keywords: { type: String, default: 'marble, granite, tiles, sanitary ware, luxury interiors' },
      googleAnalyticsId: { type: String, default: '' },
      metaTags: [{
        name: { type: String },
        content: { type: String }
      }]
    },
    contact: {
      phone: { type: String, default: '+91 79955 11388' },
      email: { type: String, default: 'info@vishwamarbles.com' },
      address: { type: String, default: 'Luxury Showroom, Architectural Ring Road, City Center, India' },
      workingHours: { type: String, default: 'Mon - Sat: 9:00 AM - 8:00 PM | Sunday: Closed' },
      mapIframeUrl: { type: String, default: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3557.877073289098!2d75.78672051502476!3d26.9073428831307!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db406a48a9f6b%3A0xe104fc61266e7465!2sVishwa%20Marbles!5e0!3m2!1sen!2sin!4v1625684930129!5m2!1sen!2sin' }
    }
  },
  { timestamps: true }
);

export default model('Settings', SettingsSchema);
