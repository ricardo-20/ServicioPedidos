import { InMemoryOrderRepository } from '../infrastructure/persistence/InMemoryOrderRepository.js'
import { StaticPricingService } from '../infrastructure/http/StaticPricingService.js'
import { NoopEventBus } from '../infrastructure/messaging/NoopEventBus.js'
import CreateOrder  from '../application/use-cases/CreateOrderUseCase.js'
import AddItemToOrder  from '../application/use-cases/AddItemToOrderUseCase.js'
import { OrderRepository } from '../application/ports/OrderRepository.js'
import { PricingService } from '../application/ports/PricingService.js'
import { EventBus } from '../application/ports/EventBus.js'
import { ServerDependencies } from '../application/ports/server-dependencies.js'

export interface Dependencies extends ServerDependencies {
  // Ports
  orderRepository: OrderRepository
  pricingService: PricingService
  eventBus: EventBus
}

export function buildContainer(): Dependencies {
  // Infrastructure layer - Adapters
  const orderRepository = new InMemoryOrderRepository()
 // const pricingService = new StaticPricingService()
 const pricingService = new StaticPricingService(false) // sin errores simulados
  const eventBus = new NoopEventBus()

  // Application layer - Use Cases
  const createOrderUseCase = new CreateOrder(orderRepository, eventBus)
  const addItemToOrderUseCase = new AddItemToOrder(orderRepository, pricingService, eventBus)

  return {
    // Ports
    orderRepository,
    pricingService,
    eventBus,
    
    // Use Cases
    createOrderUseCase,
    addItemToOrderUseCase
  }
}