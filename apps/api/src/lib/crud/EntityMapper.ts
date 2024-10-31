export interface EntityMapper<TEntity extends object, TDto extends object = object> {
  fromDto(dto: TDto): TEntity;
  toDto(entity: TEntity): TDto;
  patch(entity: TEntity, dto: TDto): void;
}

export class DefaultEntityMapper<TEntity extends object = object, TDto extends object = object>
  implements EntityMapper<TEntity, TDto>
{
  fromDto(dto: TDto): TEntity {
    return dto as unknown as TEntity;
  }

  toDto(entity: TEntity): TDto {
    return entity as unknown as TDto;
  }

  patch(entity: TEntity, dto: TDto): void {
    Object.assign(entity, dto);
  }
}
