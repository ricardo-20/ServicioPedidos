import CreateOrder  from '../use-cases/CreateOrderUseCase.js'
import AddItemToOrder  from '../use-cases/AddItemToOrderUseCase.js'

export interface ServerDependencies {
  createOrderUseCase: CreateOrder
  addItemToOrderUseCase: AddItemToOrder
}