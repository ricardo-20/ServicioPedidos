import OrderId from 'src/domain/value-objects/OrderId.js';

import { z } from 'zod';

export const createOrderSchema = z.object({
  orderId: z.string().optional(),
});

export type CreateOrderDto = z.infer<typeof createOrderSchema>;

export const addItemToOrderSchema = z.object({
  orderId: z.string(),
  productId: z.string(),
  quantity: z.number().int().positive(),
});

export type AddItemToOrderDto = z.infer<typeof addItemToOrderSchema>;

export default {
  createOrderSchema,
  addItemToOrderSchema,
};