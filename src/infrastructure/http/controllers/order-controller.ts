import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import CreateOrder from '../../../application/use-cases/CreateOrderUseCase.js'
import  AddItemToOrder  from '../../../application/use-cases/AddItemToOrderUseCase.js'
import  {CreateOrderDto}  from '../../../application/dto/create-order-dto.js'
import  { AddItemToOrderDto } from '../../../application/dto/add-item-to-order-dto.js'
import { AppError } from '../../../application/errors.js'

interface CreateOrderRequest {
  orderId: string
}

interface AddItemRequest {
  productId: string
  quantity: number
}

interface AddItemParams {
  orderId: string
}

export class OrderController {
  constructor(
    private readonly CreateOrderUseCase: CreateOrder,
    private readonly AddItemToOrderUseCase: AddItemToOrder
  ) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    fastify.post('/orders', this.createOrder.bind(this))
    fastify.post('/orders/:orderId/items', this.addItem.bind(this))
  }

  private async createOrder(
    request: FastifyRequest<{ Body: CreateOrderRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    const dto: CreateOrderDto = {
        orderId: request.body.orderId
    }

    const result = await this.CreateOrderUseCase.execute(dto)

    if (!result.success) {
      const statusCode = this.mapErrorToStatusCode(result.error)
      reply.code(statusCode).send({
        error: result.error.name ?? 'UNKNOWN_ERROR',
        message: result.error.message
      })
      return
    }

    reply.code(201).send({ message: 'Order created successfully' })
  }

  private async addItem(
    request: FastifyRequest<{ 
      Params: AddItemParams
      Body: AddItemRequest 
    }>,
    reply: FastifyReply
  ): Promise<void> {
    const dto: AddItemToOrderDto = {
      orderId: request.params.orderId,
      productId: request.body.productId,
      quantity: request.body.quantity
    }

    const result = await this.AddItemToOrderUseCase.execute(dto)

    if (!result.success) {
      const statusCode = this.mapErrorToStatusCode(result.error)
      reply.code(statusCode).send({
        error: result.error.name,
        message: result.error.message
      })
      return
    }

    reply.code(200).send({ message: 'Item added successfully' })
  }

  private mapErrorToStatusCode(error: AppError): number {
    switch (error.name) {
      case 'VALIDATION_ERROR':
        return 400
      case 'NOT_FOUND_ERROR':
        return 404
      case 'CONFLICT_ERROR':
        return 409
      case 'INFRA_ERROR':
        return 503
      default:
        return 500
    }
  }
}