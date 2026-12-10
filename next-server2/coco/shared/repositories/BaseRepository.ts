import type { IBaseRepository, IPaginatedOptions, IPaginatedResults } from '../interfaces/base.interface.js'
import type { Model, ModelStatic, WhereOptions, Order, CreationAttributes } from 'sequelize'
import { throwError, ERROR_CODE } from '../../configs/errors.js'

export class BaseRepository<
  TDTO,
  TCreate extends object = Record<string, unknown>,
  TUpdate = Partial<TCreate>,
  TModel extends Model = Model
> implements IBaseRepository<TDTO, TCreate, TUpdate> {
  constructor(
    private readonly Model: ModelStatic<TModel>,
    private readonly parserFn: (model: TModel) => TDTO,
    private readonly modelName: string = Model.name ?? 'Model',
    private readonly whereField: keyof TDTO & string = 'id' as keyof TDTO & string
  ) {}

  async getAll(
    field?: unknown,
    whereField?: keyof TDTO | string
  ): Promise<TDTO[]> {
    const whereClause = whereField != null && field != null
      ? ({ [whereField]: field } as WhereOptions)
      : ({} as WhereOptions)
    const models = await this.Model.findAll({ where: whereClause })
    return models.map(this.parserFn)
  }

  async getWithPages(
    options?: IPaginatedOptions<TDTO>
  ): Promise<IPaginatedResults<TDTO>> {
    const page = options?.page ?? 1
    const limit = options?.limit ?? 10
    const offset = (page - 1) * limit
    const whereClause = (options?.query ?? {}) as WhereOptions
    const orderClause = options?.order
      ? (Object.entries(options.order).map(([field, direction]) => [field, direction]) as Order)
      : undefined

    const { rows: data, count: total } = await this.Model.findAndCountAll({
      limit,
      offset,
      where: whereClause,
      distinct: true,
      order: orderClause
    })

    return {
      info: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: data.map(this.parserFn)
    }
  }

  async getById(id: string | number): Promise<TDTO> {
    const model = await this.Model.findByPk(id)
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    return this.parserFn(model)
  }

  async findByField(
    field: unknown,
    whereField: keyof TDTO | string = this.whereField
  ): Promise<TDTO | null> {
    if (field == null) throwError(ERROR_CODE.REQUIRED_FIELD_MISSING, `No value provided for ${(whereField as string)}`)
    const model = await this.Model.findOne({
      where: { [whereField]: field } as WhereOptions
    })
    return model ? this.parserFn(model) : null
  }

  async create(data: TCreate): Promise<TDTO> {
    const model = await this.Model.create(data as unknown as CreationAttributes<TModel>)
    return this.parserFn(model)
  }

  async update(
    id: string | number,
    data: TUpdate
  ): Promise<TDTO> {
    const model = await this.Model.findByPk(id)
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    const updated = await model.update(data as unknown as Parameters<TModel['update']>[0])
    return this.parserFn(updated)
  }

  async delete(id: string | number): Promise<string> {
    const model = await this.Model.findByPk(id)
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    const value = model.get(this.whereField) ?? id
    await model.destroy()
    return `${String(value)} deleted successfully`
  }
}