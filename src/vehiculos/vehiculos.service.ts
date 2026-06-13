import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Vehiculo } from './entities/vehiculo.entity';
import { FactoryVehiculos } from './factory/factory.vehiculo';

@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly repositoryVehiculo: Repository<Vehiculo>,
  ) {}

  async create(createVehiculoDto: CreateVehiculoDto): Promise<Vehiculo> {
    const placa = createVehiculoDto.datos?.placa;
    if (!placa) {
      throw new BadRequestException('La placa es requerida en datos');
    }

    const existe = await this.repositoryVehiculo.findOne({
      where: { placa },
    });
    if (existe) {
      throw new ConflictException('Vehiculo already exists');
    }

    const vehiculo = FactoryVehiculos.crear(createVehiculoDto);
    return this.repositoryVehiculo.save(vehiculo);
  }

  async findAll(): Promise<Vehiculo[]> {
    return this.repositoryVehiculo.find();
  }

  async findOne(id: string): Promise<Vehiculo> {
    const existe = await this.repositoryVehiculo.findOne({
      where: {
        id,
      },
    });
    if (!existe) {
      throw new NotFoundException('Vehiculo not found');
    }
    return existe;
  }

  async update(id: string, updateVehiculoDto: UpdateVehiculoDto): Promise<Vehiculo> {
    const existe = await this.repositoryVehiculo.findOne({ where: { id } });
    if (!existe) {
      throw new NotFoundException('Vehiculo not found');
    }

    const partialDatos =
      ((updateVehiculoDto as { datos?: DeepPartial<Vehiculo> }).datos as
        | DeepPartial<Vehiculo>
        | undefined) ?? {};

    const updated = this.repositoryVehiculo.merge(existe, partialDatos);
    return this.repositoryVehiculo.save(updated);
  }

  async remove(id: string): Promise<void> {
    const existe = await this.repositoryVehiculo.findOne({ where: { id } });
    if (!existe) {
      throw new NotFoundException('Vehiculo not found');
    }
    await this.repositoryVehiculo.remove(existe);
  }
}
