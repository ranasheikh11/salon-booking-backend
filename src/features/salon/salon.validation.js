import { z } from 'zod';

const scheduleItem = z.object({
  day: z.enum(['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
  isOpen: z.boolean(),
  openTime: z.string().trim().min(1, 'openTime is required'),
  closeTime: z.string().trim().min(1, 'closeTime is required'),
});

const whyChooseUsInput = z.object({
  badge: z.string().trim().max(40).optional(),
  title: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional(),
  highlights: z.array(z.string().trim().min(1)).max(6).optional(),
  imageUrl: z.string().trim().url('imageUrl must be a valid URL').or(z.literal('')).optional(),
  imagePublicId: z.string().trim().optional(),
  quoteTitle: z.string().trim().max(80).optional(),
  quoteHighlight: z.string().trim().max(80).optional(),
});

const styleShowcaseInput = z.object({
  title: z.string().trim().min(2).max(80).optional(),
  subtitle: z.string().trim().max(200).optional(),
});

const optionalUrl = z.string().trim().url('Provide a valid URL (https://...)').or(z.literal('')).optional();

const footerInput = z.object({
  aboutText: z.string().trim().max(300).optional(),
  openingSummary: z.string().trim().max(160).optional(),
  email: z.string().trim().email('Provide a valid email address').or(z.literal('')).optional(),
  whatsapp: z.string().trim().max(20).optional(),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  copyrightText: z.string().trim().max(120).optional(),
  developerNote: z.string().trim().max(120).optional(),
});

export const updateSalonSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Salon name must be at least 2 characters').optional(),
      tagline: z.string().trim().max(150).optional(),
      phone: z.string().trim().min(6, 'Phone number is too short').optional(),
      address: z.string().trim().min(3, 'Address must be at least 3 characters').optional(),
      mapUrl: optionalUrl,
      logoUrl: optionalUrl,
      logoPublicId: z.string().trim().optional(),
      coverUrl: optionalUrl,
      coverPublicId: z.string().trim().optional(),
      facilities: z.array(z.string().trim().min(1)).optional(),
      schedule: z.array(scheduleItem).optional(),
      whyChooseUs: whyChooseUsInput.optional(),
      styleShowcase: styleShowcaseInput.optional(),
      footer: footerInput.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update salon settings',
    }),
};

export const updateSalonStatusSchema = {
  body: z.object({
    status: z.enum(['open', 'break', 'closed'], {
      required_error: 'status is required',
      invalid_type_error: 'status must be open, break, or closed',
    }),
    breakNote: z.string().trim().max(120, 'breakNote must be 120 characters or fewer').optional().default(''),
  }),
};

export const addGallerySchema = {
  body: z.object({
    url: z.string({ required_error: 'Image url is required' }).trim().url('url must be a valid URL'),
    publicId: z.string({ required_error: 'publicId is required' }).trim().min(1, 'publicId cannot be empty'),
    caption: z.string().trim().max(80).optional().default(''),
  }),
};

export const removeGallerySchema = {
  params: z.object({
    publicId: z.string({ required_error: 'publicId is required' }).trim().min(1, 'publicId cannot be empty'),
  }),
};
