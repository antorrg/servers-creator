import type { IBaseRepository, IPaginatedOptions, IPaginatedResults } from '../interfaces/base.interface.js'
import { throwError, ERROR_CODE } from '../../configs/errors.js'

/**
 * Contrato base para los delegates generados por Prisma
 */
export interface IPrismaDelegate<TRecord = unknown> {
  findMany(args?: {
    where?: Record<string, unknown>
    orderBy?: Record<string, 'asc' | 'desc'> | Record<string, 'asc' | 'desc'>[]
    skip?: number
    take?: number
  }): Promise<TRecord[]>
  findUnique(args: { where: Record<string, unknown> }): Promise<TRecord | null>
  findFirst(args?: { where?: Record<string, unknown> }): Promise<TRecord | null>
  create(args: { data: unknown }): Promise<TRecord>
  update(args: { where: Record<string, unknown>; data: unknown }): Promise<TRecord>
  delete(args: { where: Record<string, unknown> }): Promise<TRecord>
  count(args?: { where?: Record<string, unknown> }): Promise<number>
  name?: string
}

/**
 * Infiere el modelo de datos propio de Prisma (TRecord) a partir del Delegate proporcionado
 */
export type PrismaModelRecord<TModel> =
  TModel extends { findFirst(...args: any[]): Promise<infer R | null> } // eslint-disable-line @typescript-eslint/no-explicit-any -- Exception 001: see docs/explanation/typescript-eslint-exceptions.md
    ? NonNullable<R>
    : TModel extends { findMany(...args: any[]): Promise<Array<infer R>> } // eslint-disable-line @typescript-eslint/no-explicit-any -- Exception 001: see docs/explanation/typescript-eslint-exceptions.md
    ? R
    : Record<string, unknown>

export class BaseRepository<
  TDTO,
  TCreate extends Record<string, any> = any, // eslint-disable-line @typescript-eslint/no-explicit-any -- Exception 001: see docs/explanation/typescript-eslint-exceptions.md
  TUpdate = Partial<TCreate>,
  TModel extends IPrismaDelegate<any> = any, // eslint-disable-line @typescript-eslint/no-explicit-any -- Exception 001: see docs/explanation/typescript-eslint-exceptions.md
  TRecord extends Record<string, any> = PrismaModelRecord<TModel> // eslint-disable-line @typescript-eslint/no-explicit-any -- Exception 001: see docs/explanation/typescript-eslint-exceptions.md
> implements IBaseRepository<TDTO, TCreate, TUpdate> {
  constructor(
    private readonly Model: TModel,
    private readonly parserFn: (model: TRecord) => TDTO,
    private readonly modelName: string = Model.name ?? 'Model',
    private readonly whereField: (keyof TRecord | keyof TDTO) & string,
    private readonly idField: keyof TRecord & string = ('id' as unknown) as keyof TRecord & string
  ) {}

  async getAll(
    field?: unknown,
    whereField?: keyof TDTO | string
  ): Promise<TDTO[]> {
    const key = (whereField ?? this.whereField) as string
    const whereClause = field != null ? { [key]: field } : {}
    const models: TRecord[] = await this.Model.findMany({ where: whereClause })
    return models.map(this.parserFn)
  }

  async getWithPages(
    options?: IPaginatedOptions<TDTO>
  ): Promise<IPaginatedResults<TDTO>> {
    const page = options?.page ?? 1
    const limit = options?.limit ?? 10
    const whereClause = (options?.query ?? {}) as Record<string, unknown>
    const skip = (page - 1) * limit

    const orderClause = options?.order
      ? Object.entries(options.order).map(([field, dir]) => ({
        [field]: (String(dir).toLowerCase() === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc'
      }))
      : [{ [this.whereField]: 'asc' as const }]

    const data: TRecord[] = await this.Model.findMany({
      where: whereClause,
      orderBy: orderClause,
      skip,
      take: limit
    })
    const total = await this.Model.count({ where: whereClause })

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
    const model: TRecord | null = await this.Model.findUnique({
      where: { [this.idField]: id }
    })
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    return this.parserFn(model)
  }

  async findByField(
    field: unknown,
    whereField: keyof TDTO | string = this.whereField
  ): Promise<TDTO | null> {
    if (field == null) {
      throwError(ERROR_CODE.REQUIRED_FIELD_MISSING, `No value provided for ${String(whereField)}`)
    }
    const model: TRecord | null = await this.Model.findFirst({
      where: { [whereField as string]: field }
    })
    return model ? this.parserFn(model) : null
  }

  async create(data: TCreate): Promise<TDTO> {
    const model: TRecord = await this.Model.create({ data })
    return this.parserFn(model)
  }

  async update(
    id: string | number,
    data: TUpdate
  ): Promise<TDTO> {
    const model = await this.Model.findUnique({ where: { [this.idField]: id } })
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    const updated: TRecord = await this.Model.update({
      where: { [this.idField]: id },
      data
    })
    return this.parserFn(updated)
  }

  async delete(id: string | number): Promise<string> {
    const model: TRecord | null = await this.Model.findUnique({ where: { [this.idField]: id } })
    if (!model) throwError(ERROR_CODE.NOT_FOUND, `${this.modelName} not found`)
    const value = (model as Record<string, unknown>)[this.whereField]
    await this.Model.delete({ where: { [this.idField]: id } })
    return `${String(value)} deleted successfully`
  }
}